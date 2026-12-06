import { Router } from 'express';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { protect, signToken } from '../middleware/auth.js';

const router = Router();

router.post('/register', async (req, res) => {
  const { name, email, password, phone, inviteCode } = req.body;
  const role = req.body.role || 'customer';
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
  if (!['customer', 'provider', 'admin'].includes(role)) return res.status(400).json({ message: 'Invalid role' });

  // Admin sign-up only with the invite code
  if (role === 'admin' && (!process.env.ADMIN_INVITE_CODE || inviteCode !== process.env.ADMIN_INVITE_CODE))
    return res.status(403).json({ message: 'Invalid admin invite code' });

  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(409).json({ message: 'This email is already registered' });

  const user = await User.create({ name, email, phone, role, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: signToken(user), user });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
  const ok = user && (await bcrypt.compare(String(password || ''), user.password));
  if (!ok) return res.status(401).json({ message: 'Incorrect email or password' });
  res.json({ token: signToken(user), user });
});

router.get('/me', protect, (req, res) => res.json({ user: req.user }));

export default router;
