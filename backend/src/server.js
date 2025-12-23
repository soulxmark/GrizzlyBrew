import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

import { connectDB, Product, Order, User } from './db.js';
import { requireAuth, seedAdmin } from './auth.js';
import { createQashierPayment } from './payments.js';
import { deductInventoryForOrder } from './inventory.js';

dotenv.config();
const app = express();
app.use(cors({ origin: ['http://localhost:5173'], credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

await connectDB(process.env.MONGO_URI);
await seedAdmin();

/* Auth */
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ userId: user._id, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: '12h' });
  res.json({ token, role: user.role, name: user.name });
});

/* Products */
app.get('/api/products', requireAuth(), async (req, res) => {
  const products = await Product.find({ active: true });
  res.json(products);
});
app.post('/api/products', requireAuth('admin'), async (req, res) => {
  const prod = await Product.create(req.body);
  res.json(prod);
});

/* Orders (create with variant/modifiers, totals, routing) */
app.post('/api/orders', requireAuth(), async (req, res) => {
  const { items, notes, orderType, tableNumber, customerName } = req.body;

  const detailedItems = await Promise.all(items.map(async (it) => {
    const prod = await Product.findById(it.productId);
    const variant = prod.variants.find(v => v.name === it.variant);
    const basePrice = variant ? variant.price : it.basePrice;
    const modsDelta = (it.modifiers || []).reduce((s, m) => s + (m.priceDelta || 0), 0);
    const station = prod.category === 'Food' ? 'KITCHEN' : 'BARISTA';
    return { ...it, basePrice, modifiers: it.modifiers || [], qty: it.qty || 1, itemNotes: it.itemNotes || '', station, lineTotal: (basePrice + modsDelta) * (it.qty || 1) };
  }));

  const subtotal = detailedItems.reduce((s, it) => s + it.lineTotal, 0);
  const vat = +(subtotal * 0.12).toFixed(2);
  const total = +(subtotal + vat).toFixed(2);

  const order = await Order.create({
    items: detailedItems,
    subtotal, vat, total,
    notes, orderType, tableNumber, customerName,
    status: 'queued',
    cashierId: req.user.userId
  });
  res.json(order);
});

app.get('/api/orders/:id', requireAuth(), async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Not found' });
  res.json(order);
});

/* Queues */
app.get('/api/queue/barista', requireAuth(), async (req, res) => {
  const orders = await Order.find({ status: { $in: ['queued', 'in_progress'] }, 'items.station': 'BARISTA' }).sort({ createdAt: 1 });
  res.json(orders);
});
app.get('/api/queue/kitchen', requireAuth(), async (req, res) => {
  const orders = await Order.find({ status: { $in: ['queued', 'in_progress'] }, 'items.station': 'KITCHEN' }).sort({ createdAt: 1 });
  res.json(orders);
});

app.post('/api/orders/:id/status', requireAuth(), async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Not found' });
  order.status = req.body.status;
  await order.save();
  if (order.status === 'in_progress') await deductInventoryForOrder(order);
  res.json(order);
});

/* Payments */
app.post('/api/payments/create', requireAuth(), async (req, res) => {
  const { orderId, method } = req.body;
  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  try {
    const pay = await createQashierPayment(order, method);
    order.paymentId = pay.paymentId;
    order.status = 'in_progress';
    await order.save();
    res.json(pay);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Payment creation failed' });
  }
});

/* Webhook (replace with signature verification per Qashier docs) */
app.post('/api/webhooks/qashier', async (req, res) => {
  try {
    const { reference, status } = req.body;
    const order = await Order.findById(reference);
    if (!order) return res.status(404).send('order not found');
    order.status = status === 'paid' ? 'paid' : status;
    await order.save();
    res.status(200).send('ok');
  } catch (e) {
    console.error(e);
    res.status(500).send('error');
  }
});

app.listen(process.env.PORT, () => console.log(`API running on :${process.env.PORT}`));
