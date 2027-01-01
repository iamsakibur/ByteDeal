// components/layout/mobile-menu.tsx
"use client";

import React from "react";
import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@/components/auth";
import { X } from "lucide-react";
import ThemeToggle from "../toggle-theme";
import { selectTotalItems, useCartStore } from "@/stores/cart-store";
import { useShallow } from "zustand/shallow";

type MobileMenuProps = {
  isOpen: boolean;
  onClose: () => void;
  categorySelector: React.ReactNode;
};

const MobileMenu = ({ isOpen, onClose, categorySelector }: MobileMenuProps) => {
  const totalItems = useCartStore(selectTotalItems);
  const { openCart } = useCartStore(
    useShallow((state) => ({
      openCart: state.open,
    }))
  );

  // Prevent background scrolling when menu is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ease-in-out ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Menu Panel */}
      <div
        className={`fixed left-0 top-0 z-50 h-screen w-[85%] max-w-sm border-r border-border bg-background text-foreground shadow-2xl transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border p-4">
            <Link
              href="/"
              className="text-xl font-bold tracking-tight text-foreground"
              onClick={onClose}
            >
              ByteDeal
            </Link>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              aria-label="Close menu"
            >
              <X size={24} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4">
            <div className="space-y-1 px-4">
              <MobileNavItem href="/" onClick={onClose}>
                Home
              </MobileNavItem>
              <div className="py-2">
                <h3 className="px-4 pb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Categories
                </h3>
                {categorySelector}
              </div>
              <MobileNavItem href="/sale" onClick={onClose}>
                Sale
              </MobileNavItem>
              <MobileNavItem href="/new-arrivals" onClick={onClose}>
                New Arrivals
              </MobileNavItem>
              <MobileNavItem href="/featured" onClick={onClose}>
                Featured Products
              </MobileNavItem>
              <MobileNavItem href="/deals" onClick={onClose}>
                Daily Deals
              </MobileNavItem>
            </div>

            <div className="mt-8 border-t border-border pt-4">
              <div className="space-y-1 px-4">
                <MobileNavItem href="/account" onClick={onClose}>
                  My Account
                </MobileNavItem>
                <MobileNavItem href="/orders" onClick={onClose}>
                  My Orders
                </MobileNavItem>
                <MobileNavItem href="/wishlist" onClick={onClose}>
                  Wishlist
                </MobileNavItem>
                <MobileNavItem href="/help" onClick={onClose}>
                  Help Center
                </MobileNavItem>
              </div>
            </div>
          </nav>

          {/* Footer */}
          <div className="border-t border-border p-4">
            <div className="flex items-center justify-between">
              <SignedIn>
                <div className="flex items-center gap-3">
                  <UserButton afterSignOutUrl="/" placement="top" />
                  <span className="text-sm font-medium text-foreground/80">
                    Your Account
                  </span>
                </div>
              </SignedIn>
              
              <SignedOut>
                <SignInButton
                  onClick={onClose}
                  className="rounded-full bg-gradient-to-r from-red-700 to-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-red-900/20 transition-all hover:from-red-800 hover:to-red-700"
                >
                  Sign In
                </SignInButton>
              </SignedOut>
              
              <ThemeToggle />
            </div>
            
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-primary hover:opacity-80"
                onClick={() => {
                  onClose();
                  openCart();
                }}
              >
                <span>View Cart</span>
                {totalItems > 0 && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// Mobile nav item component
const MobileNavItem = ({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <Link
    href={href}
    onClick={onClick}
    className="block rounded-lg px-4 py-3 text-base font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground"
  >
    {children}
  </Link>
);

export default MobileMenu;