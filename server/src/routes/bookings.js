import { Router } from 'express';
import Booking from '../models/Booking.js';
import BookingHistory from '../models/BookingHistory.js';
import Service from '../models/Service.js';
import User from '../models/User.js';
import Payment from '../models/Payment.js';
import Counter from '../models/Counter.js';
import { protect, allow, canAccessBooking } from '../middleware/auth.js';
import { notify } from '../utils/notify.js';
import { emitTo } from '../utils/socket.js';

const router = Router();
router.use(protect);

// Allowed status transitions
const NEXT = {
  Requested: ['Accepted', 'Cancelled'],
  Accepted: ['On the way', 'Cancelled'],
  'On the way': ['In Progress'],
  'In Progress': ['Completed'],
};

async function nextTrackingNo() {
  const year = new Date().getFullYear();
  const c = await Counter.findOneAndUpdate({ _id: `booking-${year}` }, { $inc: { seq: 1 } }, { upsert: true, new: true });
  return `SH-${year}-${String(c.seq).padStart(4, '0')}`;
}

const populate = (q) => q.populate('customer', 'name').populate('provider', 'name provider.status provider.area');

// Customer creates a booking
router.post('/', allow('customer'), async (req, res) => {
  const { serviceId, providerId, area, address, scheduledAt, notes } = req.body;
  if (!serviceId || !providerId || !area || !address || !scheduledAt)
    return res.status(400).json({ message: 'Service, provider, area, address and time are required' });
  if (new Date(scheduledAt) < new Date()) return res.status(400).json({ message: 'Choose a time in the future' });

  const [service, provider] = await Promise.all([
    Service.findById(serviceId),
    User.findOne({ _id: providerId, role: 'provider', 'provider.status': 'verified' }),
  ]);
  if (!service || !provider) return res.status(404).json({ message: 'Service or verified provider not found' });
  if (provider.provider.category !== service.category)
    return res.status(400).json({ message: 'This provider does not offer that service' });

  const booking = await Booking.create({
    trackingNo: await nextTrackingNo(),
    customer: req.user._id,
    provider: provider._id,
    service: service._id,
    serviceName: service.name,
    category: service.category,
    price: service.price,
    area,
    address,
    scheduledAt,
    notes,
  });
  await BookingHistory.create({ booking: booking._id, status: 'Requested', changedBy: req.user._id });

  await notify(provider._id, {
    title: 'New job request',
    message: `${service.name} in ${area} (${booking.trackingNo})`,
    booking: booking._id,
  });
  emitTo(provider._id, 'job:new', { bookingId: booking._id, trackingNo: booking.trackingNo });
  res.status(201).json(booking);
});

// List: always scoped to the logged-in user
router.get('/', async (req, res) => {
  const filter = req.user.role === 'customer' ? { customer: req.user._id } : req.user.role === 'provider' ? { provider: req.user._id } : {};
  res.json(await populate(Booking.find(filter).sort('-createdAt')));
});

// Detail + history + payment
router.get('/:id', async (req, res) => {
  const booking = await populate(Booking.findById(req.params.id));
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (!canAccessBooking(booking, req.user)) return res.status(403).json({ message: 'This booking is not yours' });
  const [history, payment] = await Promise.all([
    BookingHistory.find({ booking: booking._id }).sort('createdAt').populate('changedBy', 'name role'),
    Payment.findOne({ booking: booking._id, status: { $in: ['success', 'refunded'] } }),
  ]);
  res.json({ booking, history, payment });
});

// Status change (provider moves it forward, customer can cancel early)
router.patch('/:id/status', async (req, res) => {
  const { status, note } = req.body;
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (!canAccessBooking(booking, req.user)) return res.status(403).json({ message: 'This booking is not yours' });

  const role = req.user.role;
  if (role === 'admin') return res.status(403).json({ message: 'Admins view bookings but do not change them' });
  if (role === 'customer' && status !== 'Cancelled') return res.status(403).json({ message: 'Customers can only cancel' });
  if (!NEXT[booking.status]?.includes(status))
    return res.status(400).json({ message: `Cannot move from "${booking.status}" to "${status}"` });

  // Guard against two requests racing on the same booking
  const updated = await Booking.findOneAndUpdate({ _id: booking._id, status: booking.status }, { status }, { new: true });
  if (!updated) return res.status(409).json({ message: 'Booking changed just now. Refresh and try again.' });

  await BookingHistory.create({ booking: booking._id, status, changedBy: req.user._id, note });

  // Refund if a paid booking is cancelled
  if (status === 'Cancelled' && updated.paid) {
    const p = await Payment.findOneAndUpdate({ booking: booking._id, status: 'success' }, { status: 'refunded' });
    if (p) await User.updateOne({ _id: booking.customer }, { $inc: { walletBalance: p.amount } });
  }

  const payload = { bookingId: booking._id, trackingNo: booking.trackingNo, status };
  emitTo(booking.customer, 'booking:status', payload);
  emitTo(booking.provider, 'booking:status', payload);

  const target = role === 'provider' ? booking.customer : booking.provider;
  await notify(target, {
    title: `Booking ${status.toLowerCase()}`,
    message: `${booking.serviceName} (${booking.trackingNo}) is now "${status}"`,
    booking: booking._id,
  });
  res.json(updated);
});

export default router;
