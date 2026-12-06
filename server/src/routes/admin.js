import { Router } from 'express';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();
router.use(protect, allow('admin'));

const group = (field) => Booking.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }, { $sort: { count: -1 } }]);

router.get('/stats', async (req, res) => {
  const [total, byStatus, byCategory, byArea, revenue] = await Promise.all([
    Booking.countDocuments(),
    group('status'),
    group('category'),
    group('area'),
    Payment.aggregate([{ $match: { status: 'success' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
  ]);
  res.json({ total, byStatus, byCategory, byArea, revenue: revenue[0]?.total || 0 });
});

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/bookings', async (req, res) => {
  const { status, category, area, q } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (area) filter.area = area;
  if (q) filter.$or = [{ trackingNo: new RegExp(escapeRe(q), 'i') }, { serviceName: new RegExp(escapeRe(q), 'i') }];
  const items = await Booking.find(filter).sort('-createdAt').limit(50).populate('customer', 'name').populate('provider', 'name');
  res.json(items);
});

export default router;
