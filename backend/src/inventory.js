import { Ingredient, Product } from './db.js';

export async function deductInventoryForOrder(order) {
  for (const it of order.items) {
    const prod = await Product.findById(it.productId);
    const sizeFactor = it.variant === 'Large' ? 1.5 : it.variant === 'Medium' ? 1.2 : 1.0;
    const recipe = prod.defaultRecipe || [];
    for (const r of recipe) {
      const qty = (r.qty || 0) * sizeFactor * (it.qty || 1);
      if (qty) {
        await Ingredient.updateOne({ sku: r.ingredientSku }, { $inc: { stockQty: -qty } });
      }
    }
    // Example: extra shot modifier affects beans
    for (const m of it.modifiers || []) {
      if (m.code === 'SHOT+') {
        await Ingredient.updateOne({ sku: 'BEAN-ESP' }, { $inc: { stockQty: -1 * (it.qty || 1) } });
      }
    }
  }
}
