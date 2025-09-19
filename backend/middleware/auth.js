import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return next({ status: 401, message: 'No token provided' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    const user = await User.findById(decoded.sub);
    if (!user) return next({ status: 401, message: 'Invalid token' });
    req.user = { id: user.id, role: user.role };
    next();
  } catch (e) {
    next({ status: 401, message: 'Unauthorized' });
  }
};

export const requireAdmin = (req, _res, next) => {
  if (req.user?.role !== 'admin') return next({ status: 403, message: 'Admin only' });
  next();
};


