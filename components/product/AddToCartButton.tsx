"use client";
import { formatPrice } from "@/lib/utils";
import { Product } from "@/sanity.types";
import { useCartStore } from "@/stores/cart-store";
import { Loader2 } from "lucide-react";
import React, { useState } from "react";
import { useShallow } from "zustand/shallow";

type AddToCartButtonProps = {
  product: Product;
};
const AddToCartButton = ({ product }: AddToCartButtonProps) => {
  const { addItem, open } = useCartStore(
    useShallow((state) => ({
      addItem: state.addItem,
      open: state.open,
    }))
  );

  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAddToCart = async () => {
    setLoading(true);
    setError("");
    try {
      await addItem(product._id);
      open();
    } catch (error) {
      console.error("Error adding item to cart:", error);
      setError("Could not add this item. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!product.price) {
    return null;
  }

  return (
    <>
    <button
      onClick={handleAddToCart}
      disabled={isLoading}
      className={`
            w-full mt-6 bg-gradient-to-r from-red-700 to-red-600
            text-white py-4 rounded-full font-bold text-xl
            hover:from-red-800 hover:to-red-700
            transition-all transform
            hover:scale-[1.02] active:scale-[1.02]
            shadow-lg shadow-red-900/20 flex items-center justify-center gap-3
            disabled:opacity-80 disabled:cursor-not-allowed
            disabled:hover:scale-100 disabled:active:scale-100
            disabled:hover:from-red-700 disabled:hover:to-red-600
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2
        `}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Adding to Cart...</span>
        </>
      ) : (
        <>
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          Add to Cart - {formatPrice(product.price)}
        </>
      )}
    </button>
    {error && (
      <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">
        {error}
      </p>
    )}
    </>
  );
};

export default AddToCartButton;
