import { Router } from 'express';
import path from 'path';
import User from '../models/User.js';
import { protect, allow } from '../middleware/auth.js';
import { upload, UPLOAD_DIR } from '../middleware/upload.js';
import { notify } from '../utils/notify.js';

const router = Router();
router.use(protect);

// Provider applies with documents
router.post('/apply', allow('provider'), upload.array('documents', 3), async (req, res) => {
  const { category, area, bio } = req.body;
  if (!category || !area) return res.status(400).json({ message: 'Category and area are required' });
  if (!req.files?.length) return res.status(400).json({ message: 'Upload at least one document' });
  if (['pending', 'verified'].includes(req.user.provider.status))
    return res.status(409).json({ message: `Your application is already ${req.user.provider.status}` });

  req.user.set('provider', {
    status: 'pending',
    category,
    area,
    bio,
    documents: req.files.map((f) => ({ originalName: f.originalname, filename: f.filename })),
  });
  await req.user.save();

  const admins = await User.find({ role: 'admin' }).select('_id');
  await Promise.all(admins.map((a) => notify(a._id, { title: 'New provider application', message: `${req.user.name} applied as ${category}` })));
  res.json({ user: req.user });
});

// Customers see verified providers only (badge shown in UI)
router.get('/verified', allow('customer'), async (req, res) => {
  const filter = { role: 'provider', 'provider.status': 'verified' };
  if (req.query.category) filter['provider.category'] = req.query.category;
  res.json(await User.find(filter).select('name provider.category provider.area provider.bio provider.status'));
});

// Admin: list applications
router.get('/', allow('admin'), async (req, res) => {
  const status = req.query.status;
  const filter = { role: 'provider', 'provider.status': status || { $ne: 'none' } };
  res.json(await User.find(filter).sort('-updatedAt'));
});

// Admin: verify or reject
router.patch('/:id/review', allow('admin'), async (req, res) => {
  const { action, reason } = req.body;
  if (!['verify', 'reject'].includes(action)) return res.status(400).json({ message: 'Action must be verify or reject' });
  if (action === 'reject' && !reason?.trim()) return res.status(400).json({ message: 'Please give a reason for rejecting' });

  const provider = await User.findOne({ _id: req.params.id, role: 'provider', 'provider.status': 'pending' });
  if (!provider) return res.status(404).json({ message: 'No pending application found' });

  provider.provider.status = action === 'verify' ? 'verified' : 'rejected';
  provider.provider.rejectionReason = action === 'reject' ? reason : undefined;
  provider.provider.reviewedAt = new Date();
  await provider.save();

  await notify(provider._id, {
    title: action === 'verify' ? 'You are verified' : 'Application not approved',
    message: action === 'verify' ? 'Customers can now book you.' : reason,
  });
  res.json(provider);
});

// Documents are private: only the owner provider or an admin can open them
router.get('/:id/documents/:filename', async (req, res) => {
  const isOwner = String(req.user._id) === req.params.id;
  if (!isOwner && req.user.role !== 'admin') return res.status(403).json({ message: 'Not allowed' });
  const owner = await User.findById(req.params.id);
  const doc = owner?.provider.documents.find((d) => d.filename === req.params.filename);
  if (!doc) return res.status(404).json({ message: 'File not found' });
  res.sendFile(path.join(UPLOAD_DIR, doc.filename));
});

export default router;
