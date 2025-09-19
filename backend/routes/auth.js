import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

const sign = (user) =>
  jwt.sign(
    { sub: user.id, role: user.role },
    process.env.JWT_SECRET || 'dev_secret',
    { expiresIn: '7d', issuer: 'trip-booking-app' }
  );

// Register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password });
    const token = sign(user);
    res.status(201).json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    });
  } catch (e) {
    next(e);
  }
});

// Login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = sign(user);
    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    });
  } catch (e) {
    next(e);
  }
});

// Assign role (admin only)
router.put('/role/:userId', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { role } = req.body; // 'user' | 'admin'
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { role },
      { new: true }
    );
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e) {
    next(e);
  }
});

// Create admin user (temporary endpoint for development)
router.post('/create-admin', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      // Update existing user to admin
      existingUser.role = 'admin';
      await existingUser.save();
      return res.json({ 
        message: 'Existing user updated to admin',
        user: { id: existingUser.id, name: existingUser.name, email: existingUser.email, role: existingUser.role }
      });
    }
    
    // Create new admin user
    const adminUser = await User.create({ name, email, password, role: 'admin' });
    const token = sign(adminUser);
    
    res.status(201).json({
      message: 'Admin user created successfully',
      user: { id: adminUser.id, name: adminUser.name, email: adminUser.email, role: adminUser.role },
      token
    });
  } catch (e) {
    next(e);
  }
});

// Example protected endpoints
router.get('/me', authenticate, async (req, res) => {
  const me = await User.findById(req.user.id);
  res.json({ user: { id: me.id, name: me.name, email: me.email, role: me.role } });
});

// Update profile
router.put('/profile', authenticate, async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true, runValidators: true }
    );
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (e) {
    next(e);
  }
});

router.get('/admin-only', authenticate, requireAdmin, (req, res) => {
  res.json({ ok: true });
});

export default router;


