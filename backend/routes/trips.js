import { Router } from 'express';
import Trip from '../models/Trip.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Create (admin)
router.post('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const payload = { ...req.body, createdBy: req.user.id };
    if (payload.availableSeats == null) payload.availableSeats = payload.totalSeats;
    const trip = await Trip.create(payload);
    res.status(201).json({ trip });
  } catch (e) { next(e); }
});

// Read all with filters
router.get('/', async (req, res, next) => {
  try {
    const { source, destination, date } = req.query;
    const q = {};
    if (source) q.source = new RegExp(`^${source}$`, 'i');
    if (destination) q.destination = new RegExp(`^${destination}$`, 'i');
    if (date) {
      const d = new Date(date);
      const next = new Date(d); next.setDate(d.getDate() + 1);
      q.date = { $gte: d, $lt: next };
    }
    const trips = await Trip.find(q).sort({ date: 1, time: 1 });
    res.json({ trips });
  } catch (e) { next(e); }
});

// Read one
router.get('/:id', async (req, res, next) => {
  try { const trip = await Trip.findById(req.params.id); if (!trip) return res.status(404).json({ message: 'Not found' }); res.json({ trip }); }
  catch (e) { next(e); }
});

// Update (admin)
router.put('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const trip = await Trip.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!trip) return res.status(404).json({ message: 'Not found' });
    res.json({ trip });
  } catch (e) { next(e); }
});

// Delete (admin)
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const trip = await Trip.findByIdAndDelete(req.params.id);
    if (!trip) return res.status(404).json({ message: 'Not found' });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default router;


