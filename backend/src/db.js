import mongoose from 'mongoose';

export async function connectDB(uri) {
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

/* Modifiers, variants, recipes */
const modifierSchema = new mongoose.Schema({
  name: String,
  priceDelta: Number,
  code: String
}, { _id: false });

const variantSchema = new mongoose.Schema({
  name: String, // Small / Medium / Large
  price: Number
}, { _id: false });

const recipeItemSchema = new mongoose.Schema({
  ingredientSku: String,
  qty: Number,
  unit: String // ml, g, shot
}, { _id: false });

/* Collections */
const productSchema = new mongoose.Schema({
  name: { type: String, required: true }, // Latte
  sku: { type: String, required: true, unique: true },
  category: { type: String, enum: ['Drink', 'Food', 'Addon'], required: true },
  active: { type: Boolean, default: true },
  variants: [variantSchema],
  modifiers: [modifierSchema],
  defaultRecipe: [recipeItemSchema]
}, { timestamps: true });

const orderItemSchema = new mongoose.Schema({
  productId: String,
  name: String,
  sku: String,
  variant: String,
  basePrice: Number,
  qty: Number,
  modifiers: [modifierSchema],
  itemNotes: String,
  lineTotal: Number,
  station: { type: String, enum: ['BARISTA', 'KITCHEN'] }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  items: [orderItemSchema],
  orderType: { type: String, enum: ['DINE_IN', 'TAKEAWAY', 'PICKUP'], default: 'TAKEAWAY' },
  tableNumber: String,
  customerName: String,
  subtotal: Number,
  vat: Number,
  total: Number,
  currency: { type: String, default: 'PHP' },
  status: { type: String, enum: ['created', 'queued', 'in_progress', 'ready', 'paid', 'failed', 'cancelled'], default: 'created' },
  paymentId: String,
  notes: String,
  cashierId: String
}, { timestamps: true });

const ingredientSchema = new mongoose.Schema({
  name: String,
  sku: { type: String, unique: true },
  unit: String,
  stockQty: Number,
  reorderLevel: Number
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  role: { type: String, enum: ['admin', 'cashier'], default: 'cashier' },
  passwordHash: String
}, { timestamps: true });

export const Product = mongoose.model('Product', productSchema);
export const Order = mongoose.model('Order', orderSchema);
export const Ingredient = mongoose.model('Ingredient', ingredientSchema);
export const User = mongoose.model('User', userSchema);
