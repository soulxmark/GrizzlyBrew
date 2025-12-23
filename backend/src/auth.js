import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User } from './db.js';

export function requireAuth(role) {
  return (req, res, next) => {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'No token' });
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (role && payload.role !== role && payload.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden' });
      }
      req.user = payload;
      next();
    } catch {
      res.status(401).json({ error: 'Invalid token' });
    }
  };
}

export async function seedAdmin() {
  const existing = await User.findOne({ email: 'admin@local' });
  if (!existing) {
    const hash = await bcrypt.hash('admin123', 10);
    await User.create({ name: 'Admin', email: 'admin@local', role: 'admin', passwordHash: hash });
    console.log('Seeded admin: admin@local / admin123');
  }
}
