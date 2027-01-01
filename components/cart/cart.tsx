"use client";

import { createCheckoutSession } from "@/actions/stripe-actons";
import { formatPrice } from "@/lib/utils";
import { selectTotalItems, useCartStore } from "@/stores/cart-store";
import { ShoppingCart, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useShallow } from "zustand/shallow";
import {
  FREE_SHIPPING_THRESHOLD,
  getTotals,
  isPrize,
  MAX_QUANTITY,
} from "@/lib/pricing";

const Cart = () => {
  const totalItems = useCartStore(selectTotalItems);
  const { cartId, syncWithUser, isOpen, close, items, updateQuantity, removeItem } =
    useCartStore(
      useShallow((state) => ({
        cartId: state.cartId,
        removeItem: state.removeItem,
        updateQuantity: state.updateQuantity,
        close: state.close,
        isOpen: state.isOpen,
        syncWithUser: state.syncWithUser,
          items: state.items,
      })),
    );

  const [loadingProceed, setLoadingProceed] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    syncWithUser().catch((err) => console.error("Could not load cart:", err));
  }, [syncWithUser]);

  // Derived on every render, so totals always match the items shown
  const { subtotal, shipping, total, remainingForFreeShipping } = getTotals(items);

  const handleCheckout = async () => {
    if (!cartId || loadingProceed) return;
    setLoadingProceed(true);
    setError("");
    try {
      const result = await createCheckoutSession(cartId);
      if ("url" in result) {
        window.location.assign(result.url);
        return; // keep the button disabled while the browser leaves
      }
      setError(result.error);
      await syncWithUser();
    } catch (err) {
      console.error("Error during checkout:", err);
      setError("Could not start checkout. Please try again.");
    }
    setLoadingProceed(false);
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-40 transition-all duration-300 ${isOpen ? "visible bg-black/30 backdrop-blur-sm" : "invisible bg-transparent"}`}
        onClick={close}
      />

      <div
        className={`fixed right-0 top-0 h-full w-full bg-background text-foreground shadow-2xl sm:w-[420px]
                    transform transition-all duration-300 ease-in-out z-50
                    ${isOpen ? "translate-x-0" : "translate-x-full"}
                    border-l border-border
                `}
      >
        <div className="flex flex-col h-full">
          {/* Cart Header */}
          <div className="flex items-center justify-between border-b border-border bg-card px-6 py-4 transition-colors duration-200">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-secondary p-2 transition-colors duration-200">
                <ShoppingCart className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">
                Your Cart
              </h2>
              <span className="rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground transition-colors duration-200">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </span>
            </div>
            <button
              onClick={close}
              className="rounded-full p-2 text-muted-foreground transition-all duration-200 hover:bg-secondary hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full p-6 text-center">
                <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-secondary transition-colors duration-200">
                  <ShoppingCart className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="mb-3 text-xl font-semibold text-foreground">
                  Your cart is empty
                </h3>
                <p className="mb-6 max-w-md text-muted-foreground">
                  Looks like you haven&apos;t added any items to your cart yet!
                </p>
                <Link
                  href="/"
                  onClick={close}
                  className="rounded-xl bg-gradient-to-r from-red-700 to-red-600 px-8 py-3 font-semibold text-white shadow-md shadow-red-900/15 transition-all duration-200 hover:scale-[1.02] hover:from-red-800 hover:to-red-700 active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                >
                  Continue Shopping
                </Link>
              </div>
            ) : (
              <div className="divide-y">
                {items.map((item) => (
                  <div
                    key={"cart-item-" + item.id}
                    className="flex gap-4 rounded-xl p-4 transition-all duration-200 hover:bg-secondary/70 hover:shadow-sm"
                  >
                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-border">
                      <Image
                        src={item.image || "/placeholder-product.svg"}
                        alt={item.title}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="truncate font-medium text-foreground">
                        {item.title}
                      </h3>
                      <div className="mt-1 text-sm font-medium text-foreground">
                        {formatPrice(item.price)}
                      </div>
                      <div className="flex items-center gap-3 mt-3">
                        {isPrize(item) ? (
                          <span className="text-sm text-muted-foreground">Qty: 1</span>
                        ) : (
                        <select
                          value={item.quantity}
                          onChange={(e) =>
                            updateQuantity(item.id, Number(e.target.value))
                          }
                          className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground transition-shadow focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                          aria-label={`Quantity for ${item.title}`}
                        >
                          {Array.from({ length: MAX_QUANTITY }, (_, i) => i + 1).map((num) => (
                            <option
                              key={`cart-qty-select-${item.id}-${num}`}
                              value={num}
                              className="bg-background text-foreground"
                            >
                              Qty: {num}
                            </option>
                          ))}
                        </select>
                        )}
                        <button
                          onClick={() => removeItem(item.id)}
                          className="rounded-md px-2 py-1 text-sm font-medium text-primary transition-colors hover:bg-accent hover:text-accent-foreground"
                          aria-label={`Remove ${item.title} from cart`}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cart Footer */}
          {items.length > 0 && (
            <div className="border-t border-border bg-card">
              {/* Shipping progress */}
              {remainingForFreeShipping > 0 ? (
                <div className="border-b border-red-200/70 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/25">
                  <div className="mb-2 flex items-center gap-2 text-red-800 dark:text-red-200">
                    <span className="text-lg">🚚</span>
                    <span className="font-medium">
                      Add {formatPrice(remainingForFreeShipping)} more for FREE
                      shipping
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-red-200 dark:bg-red-900/50 transition-colors duration-200">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-red-700 to-red-500 transition-all duration-700 ease-out"
                      style={{
                        width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                        transitionProperty: "width, background-color",
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-green-50 dark:bg-green-900/20 border-b border-green-100 dark:border-green-800/50">
                  <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
                    <span className="text-lg">✨</span>
                    <span className="font-medium">
                      You&apos;ve unlocked FREE shipping!
                    </span>
                  </div>
                </div>
              )}

              {/* Order summary & checkout */}
              <div className="space-y-6 p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Subtotal
                    </span>
                    <span className="font-medium text-foreground">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Shipping
                    </span>
                    <span className="font-medium text-foreground">
                      {shipping > 0 ? formatPrice(shipping) : "FREE"}
                    </span>
                  </div>
                </div>

                <div className="space-y-6 border-t border-border pt-6">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-foreground">
                      Total
                    </span>
                    <span className="text-lg font-bold text-foreground">
                      {formatPrice(total)}
                    </span>
                  </div>

                  {error && (
                    <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                      {error}
                    </p>
                  )}

                  <button
                    className="w-full rounded-xl bg-gradient-to-r from-red-700 to-red-600 py-4 font-semibold text-white shadow-lg shadow-red-900/20 transition-all duration-200 hover:scale-[1.02] hover:from-red-800 hover:to-red-700 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-card disabled:transform-none disabled:cursor-not-allowed disabled:opacity-70"
                    onClick={handleCheckout}
                    disabled={loadingProceed || items.length === 0}
                    aria-busy={loadingProceed}
                  >
                    {loadingProceed ? "Processing..." : "Proceed to Checkout"}
                  </button>

                  <div className="space-y-3 pt-2">
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <div className="rounded-md bg-secondary p-1.5">
                        <span className="text-base">🔒</span>
                      </div>
                      <span>Secure checkout</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <div className="rounded-md bg-secondary p-1.5">
                        <span className="text-base">🔄</span>
                      </div>
                      <span>30-day returns</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <div className="rounded-md bg-secondary p-1.5">
                        <span className="text-base">💳</span>
                      </div>
                      <span>All major payment methods</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Cart;
