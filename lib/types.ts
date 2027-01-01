export type CartLine = {
  productId: string;
  isPrize: boolean;
  title: string;
  unitCents: number;
  quantity: number;
  image: string | null;
  available: boolean;
};

export type CartView = {
  items: CartLine[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  count: number;
};

export type SessionUser = { id: string; name: string; email: string };
