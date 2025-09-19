import { Router } from 'express';
import Trip from '../models/Trip.js';
import Booking from '../models/Booking.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

// Create booking: decrements availableSeats, prevents duplicate
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { tripId, seats = [], totalAmount } = req.body;
    const trip = await Trip.findById(tripId);
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    if (trip.availableSeats < seats.length) return res.status(400).json({ message: 'Not enough seats' });

    // Ensure user hasn't already booked this trip (unique index)
    const booking = await Booking.create({ 
      user: req.user.id, 
      trip: tripId, 
      seats,
      totalAmount,
      status: 'confirmed',
      bookingId: `SLI${Date.now()}`
    });
    trip.availableSeats -= seats.length;
    await trip.save();
    res.status(201).json({ booking });
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ message: 'Already booked this trip' });
    next(e);
  }
});

// List my bookings (upcoming & past by query)
router.get('/', authenticate, async (req, res, next) => {
  try {
    const now = new Date();
    const { when } = req.query; // 'upcoming' | 'past' | undefined
    const match = { user: req.user.id };
    if (when === 'upcoming') match.status = { $ne: 'cancelled' };
    const bookings = await Booking.find(match).populate('trip').populate('user');
    const filtered = when === 'upcoming' ? bookings.filter(b => b.trip?.date >= now) : when === 'past' ? bookings.filter(b => b.trip?.date < now) : bookings;
    res.json({ bookings: filtered });
  } catch (e) { next(e); }
});

// List all bookings (admin only)
router.get('/all', authenticate, async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin only' });
    }
    const bookings = await Booking.find().populate('trip').populate('user');
    res.json({ bookings });
  } catch (e) { next(e); }
});

// Cancel booking (if not past)
router.put('/:id/cancel', authenticate, async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id }).populate('trip');
    if (!booking) return res.status(404).json({ message: 'Not found' });
    if (booking.status === 'cancelled') return res.status(400).json({ message: 'Already cancelled' });
    if (booking.trip.date < new Date()) return res.status(400).json({ message: 'Trip already departed' });
    booking.status = 'cancelled';
    await booking.save();
    // Return seats
    const trip = await Trip.findById(booking.trip.id);
    trip.availableSeats += booking.seats;
    await trip.save();
    res.json({ booking });
  } catch (e) { next(e); }
});

export default router;


