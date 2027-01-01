export const FREE_SHIPPING_THRESHOLD = 15;
export const SHIPPING_FEE = 5;
export const MAX_QUANTITY = 10;
export const PRIZE_PREFIX = "🎁 ";

type Line = { price: number; quantity: number };

// All money maths is done in whole cents to avoid floating point errors
export const toCents = (amount: number) => Math.round(amount * 100);

export function getTotals(items: Line[]) {
  const subtotal = items.reduce((sum, item) => sum + toCents(item.price) * item.quantity, 0);
  const threshold = toCents(FREE_SHIPPING_THRESHOLD);
  const shipping = items.length === 0 || subtotal >= threshold ? 0 : toCents(SHIPPING_FEE);

  return {
    subtotal: subtotal / 100,
    shipping: shipping / 100,
    total: (subtotal + shipping) / 100,
    remainingForFreeShipping: Math.max(0, threshold - subtotal) / 100,
  };
}

export const isPrize = (item: { price: number; title: string }) =>
  item.price === 0 && item.title.startsWith(PRIZE_PREFIX);
