import dotenv from 'dotenv';
import { connectDB, Ingredient } from '../src/db.js';
dotenv.config();

await connectDB(process.env.MONGO_URI);
await Ingredient.deleteMany({});

await Ingredient.insertMany([
  { name: 'Espresso Beans', sku: 'BEAN-ESP', unit: 'shot', stockQty: 500, reorderLevel: 100 },
  { name: 'Whole Milk', sku: 'MILK-WHOLE', unit: 'ml', stockQty: 10000, reorderLevel: 2000 },
  { name: 'Water', sku: 'WATER', unit: 'ml', stockQty: 20000, reorderLevel: 3000 },
  { name: 'Bread', sku: 'BREAD', unit: 'slice', stockQty: 100, reorderLevel: 20 },
  { name: 'Ham', sku: 'HAM', unit: 'pc', stockQty: 50, reorderLevel: 10 },
  { name: 'Cheese', sku: 'CHEESE', unit: 'pc', stockQty: 50, reorderLevel: 10 }
]);

console.log('Seeded ingredients');
process.exit(0);
