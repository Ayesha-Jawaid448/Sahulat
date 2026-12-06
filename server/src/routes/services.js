import { Router } from 'express';
import Service from '../models/Service.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.get('/', protect, async (req, res) => res.json(await Service.find().sort('category name')));
export default router;
