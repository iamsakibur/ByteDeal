// components/layout/mobile-menu.tsx
"use client";

import React from "react";
import Link from "next/link";
import UserMenu from "../auth/UserMenu";
import { X } from "lucide-react";
import ThemeToggle from "../toggle-theme";
import { useCartStore } from "@/stores/cart-store";
import { useShallow } from "zustand/react/shallow";

type MobileMenuProps = {
  isOpen: boolean;
  onClose: () => void;
  categorySelector: React.ReactNode;
};

const MobileMenu = ({ isOpen, onClose, categorySelector }: MobileMenuProps) => {
  const { count, openCart } = useCartStore(
    useShallow((state) => ({ count: state.cart.count, openCart: state.open }))
  );

  // Prevent background scrolling when menu is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    
    return () => {
      document.body.style.overflow = "";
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
        className={`fixed left-0 top-0 z-50 h-screen w-[85%] max-w-sm bg-white shadow-2xl transition-transform duration-300 ease-in-out dark:bg-gray-900 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-800">
            <Link
              href="/"
              className="text-xl font-bold text-gray-900 dark:text-white"
              onClick={onClose}
            >
              ByteDeal
            </Link>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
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
                <h3 className="px-4 pb-2 text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Categories
                </h3>
                {categorySelector}
              </div>
            </div>
          </nav>

          {/* Footer */}
          <div className="border-t border-gray-200 p-4 dark:border-gray-800">
            <div className="flex items-center justify-between">
              <UserMenu onNavigate={onClose} />

              <ThemeToggle />
            </div>
            
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                className="flex cursor-pointer items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
                onClick={() => {
                  onClose();
                  openCart();
                }}
              >
                <span>View Cart</span>
                {count > 0 && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-xs text-white">
                    {count}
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
    className="block rounded-lg px-4 py-3 text-base font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
  >
    {children}
  </Link>
);

export default MobileMenu;