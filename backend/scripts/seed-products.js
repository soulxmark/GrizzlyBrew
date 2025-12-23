import dotenv from 'dotenv';
import { connectDB, Product } from '../src/db.js';
dotenv.config();

await connectDB(process.env.MONGO_URI);
await Product.deleteMany({});

await Product.insertMany([
  {
    name: 'Latte',
    sku: 'LATTE',
    category: 'Drink',
    variants: [
      { name: 'Small', price: 140 },
      { name: 'Medium', price: 160 },
      { name: 'Large', price: 180 }
    ],
    modifiers: [
      { name: 'Oat Milk', priceDelta: 20, code: 'MILK_OAT' },
      { name: 'Almond Milk', priceDelta: 20, code: 'MILK_ALM' },
      { name: 'Extra Shot', priceDelta: 25, code: 'SHOT+' },
      { name: 'Vanilla Syrup', priceDelta: 15, code: 'SYR_VAN' }
    ],
    defaultRecipe: [
      { ingredientSku: 'BEAN-ESP', qty: 1, unit: 'shot' },
      { ingredientSku: 'MILK-WHOLE', qty: 200, unit: 'ml' }
    ]
  },
  {
    name: 'Americano',
    sku: 'AMER',
    category: 'Drink',
    variants: [
      { name: 'Small', price: 110 },
      { name: 'Medium', price: 130 },
      { name: 'Large', price: 150 }
    ],
    modifiers: [{ name: 'Extra Shot', priceDelta: 25, code: 'SHOT+' }],
    defaultRecipe: [
      { ingredientSku: 'BEAN-ESP', qty: 1, unit: 'shot' },
      { ingredientSku: 'WATER', qty: 200, unit: 'ml' }
    ]
  },
  {
    name: 'Ham & Cheese Sandwich',
    sku: 'SAND_HC',
    category: 'Food',
    variants: [{ name: 'Regular', price: 160 }],
    modifiers: [{ name: 'Extra Cheese', priceDelta: 20, code: 'EX_CHZ' }],
    defaultRecipe: [
      { ingredientSku: 'BREAD', qty: 2, unit: 'slice' },
      { ingredientSku: 'HAM', qty: 1, unit: 'pc' },
      { ingredientSku: 'CHEESE', qty: 1, unit: 'pc' }
    ]
  }
]);

console.log('Seeded products');
process.exit(0);
