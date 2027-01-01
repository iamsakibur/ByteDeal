export const MAX_QUANTITY = 10;
export const MAX_LINES = 50;
export const FREE_SHIPPING_THRESHOLD_CENTS = 15_00;
export const SHIPPING_CENTS = 5_00;

export const toCents = (price: number) => Math.round(price * 100);

export function calculateTotals(
  lines: { unitCents: number; quantity: number }[],
) {
  const subtotalCents = lines.reduce((sum, l) => sum + l.unitCents * l.quantity, 0);
  const count = lines.reduce((sum, l) => sum + l.quantity, 0);
  const shippingCents =
    count === 0 || subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_CENTS;

  return { subtotalCents, shippingCents, totalCents: subtotalCents + shippingCents, count };
}
