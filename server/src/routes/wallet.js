import { Router } from 'express';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import User from '../models/User.js';
import { protect, allow, canAccessBooking } from '../middleware/auth.js';
import { notify } from '../utils/notify.js';

const router = Router();
router.use(protect);

router.get('/', allow('customer'), async (req, res) => {
  const payments = await Payment.find({ user: req.user._id }).sort('-createdAt').limit(20).populate('booking', 'trackingNo serviceName');
  res.json({ balance: req.user.walletBalance, payments });
});

// Simulated top-up (no real money involved)
router.post('/topup', allow('customer'), async (req, res) => {
  const amount = Number(req.body.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 50000) return res.status(400).json({ message: 'Enter an amount between 1 and 50,000' });
  const user = await User.findByIdAndUpdate(req.user._id, { $inc: { walletBalance: amount } }, { new: true });
  res.json({ balance: user.walletBalance });
});

// Pay for a booking. Needs an Idempotency-Key header: same key = same result, never charged twice.
router.post('/pay', allow('customer'), async (req, res) => {
  const key = req.get('Idempotency-Key');
  if (!key) return res.status(400).json({ message: 'Idempotency-Key header is required' });

  const replay = async () => {
    const p = await Payment.findOne({ user: req.user._id, idempotencyKey: key });
    return res.status(p.status === 'success' ? 200 : 402).json({ payment: p, replayed: true });
  };
  if (await Payment.exists({ user: req.user._id, idempotencyKey: key })) return replay();

  const booking = await Booking.findOne({ _id: req.body.bookingId, customer: req.user._id });
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (booking.status === 'Cancelled') return res.status(400).json({ message: 'This booking was cancelled' });
  if (booking.paid) return res.status(409).json({ message: 'This booking is already paid' });

  let payment;
  try {
    payment = await Payment.create({
      user: req.user._id,
      booking: booking._id,
      amount: booking.price,
      idempotencyKey: key,
      receiptNo: `RC-${Date.now().toString(36).toUpperCase()}`,
    });
  } catch (e) {
    if (e.code === 11000) return replay(); // two identical requests arrived together
    throw e;
  }

  // Atomic debit: only succeeds if balance is enough
  const debited = await User.findOneAndUpdate(
    { _id: req.user._id, walletBalance: { $gte: booking.price } },
    { $inc: { walletBalance: -booking.price } },
    { new: true }
  );
  if (!debited) {
    payment.status = 'failed';
    await payment.save();
    return res.status(402).json({ message: 'Not enough balance in your wallet', payment });
  }

  // Atomic "mark as paid": only one request can flip paid false -> true
  const marked = await Booking.findOneAndUpdate({ _id: booking._id, paid: false }, { paid: true });
  if (!marked) {
    await User.updateOne({ _id: req.user._id }, { $inc: { walletBalance: booking.price } });
    payment.status = 'failed';
    await payment.save();
    return res.status(409).json({ message: 'This booking is already paid' });
  }

  payment.status = 'success';
  await payment.save();
  await notify(booking.provider, { title: 'Payment received', message: `${booking.trackingNo} has been paid`, booking: booking._id });
  res.status(201).json({ payment, balance: debited.walletBalance });
});

// Receipt per booking
router.get('/receipt/:bookingId', async (req, res) => {
  const booking = await Booking.findById(req.params.bookingId).populate('customer', 'name').populate('provider', 'name');
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (!canAccessBooking(booking, req.user)) return res.status(403).json({ message: 'This booking is not yours' });
  const payment = await Payment.findOne({ booking: booking._id, status: { $in: ['success', 'refunded'] } });
  if (!payment) return res.status(404).json({ message: 'No payment found for this booking' });
  res.json({ booking, payment });
});

export default router;
