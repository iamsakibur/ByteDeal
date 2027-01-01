"use client";

import { useCartStore } from "@/stores/cart-store";
import { useEffect } from "react";

export default function RefreshCart() {
  const load = useCartStore((s) => s.load);
  useEffect(() => void load(), [load]);
  return null;
}
