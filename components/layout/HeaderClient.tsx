// components/header/HeaderClient.tsx
"use client";

import React from "react";
import { useCartStore } from "@/stores/cart-store";
import { useShallow } from "zustand/react/shallow";
import UserMenu from "../auth/UserMenu";
import ThemeToggle from "../toggle-theme";
import Link from "next/link";
import HeaderSearchBar from "./search-bar";
import MobileMenu from "./mobile-menu"; // Import the new component
import { Menu } from "lucide-react"; // Import menu icon

type HeaderClientProps = {
  categorySelector: React.ReactNode;
};

const HeaderClient = ({ categorySelector }: HeaderClientProps) => {
  const { open, count } = useCartStore(
    useShallow((state) => ({ open: state.open, count: state.cart.count }))
  );

  const [isOpen, setIsOpen] = React.useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const lastScrollY = React.useRef(0);

  // One passive listener for the component's lifetime.
  React.useEffect(() => {
    lastScrollY.current = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      if (y < lastScrollY.current) setIsOpen(true);
      else if (y > 100) setIsOpen(false);
      lastScrollY.current = y;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="w-full sticky top-0 z-50 dark:bg-gray-950/80">
      <MobileMenu 
        isOpen={mobileMenuOpen} 
        onClose={() => setMobileMenuOpen(false)}
        categorySelector={categorySelector}
      />
      
      <div
        className={`w-full transform transition-all duration-300 ease-in-out ${isOpen ? "translate-y-0" : "-translate-y-full"}`}
      >
        <AnnouncementBar />

        <div className="w-full flex justify-between items-center py-3 sm:py-4 bg-white/80 dark:bg-gray-950/80 shadow-sm border-b border-gray-100 dark:border-gray-800 backdrop-blur-sm">
          <div className="flex justify-between items-center w-full px-3 sm:px-4 md:px-6 max-w-7xl mx-auto">
            {/* Left section - Menu and Logo */}
            <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
              {/* Mobile Menu Button */}
              <button
                className="cursor-pointer text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white md:hidden"
                aria-label="Menu"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </button>

              {/* Mobile Logo */}
              <Link
                href="/"
                className="md:hidden text-xl font-bold text-gray-900 dark:text-white whitespace-nowrap"
              >
                ByteDeal
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium">
                {categorySelector}
              </nav>
            </div>

            {/* Center section - Search bar on mobile, Logo on desktop */}
            <div className="flex-1 md:flex-none md:absolute md:left-1/2 md:transform md:-translate-x-1/2">
              {/* Search bar - Mobile only */}
              <div className="md:hidden mx-2 w-full max-w-[320px] mx-auto">
                <HeaderSearchBar />
              </div>
              
              {/* Logo - Desktop only */}
              <div className="hidden md:block">
                <Link
                  href="/"
                  className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white"
                >
                  ByteDeal
                </Link>
              </div>
            </div>

            {/* Right section - Icons and Actions */}
            <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
              {/* Desktop Search */}
              <div className="hidden md:block">
                <HeaderSearchBar />
              </div>

              <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
                <UserMenu />

                <button
                  onClick={open}
                  className="cursor-pointer relative text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors duration-200"
                  aria-label="Cart"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  {count > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-4 flex items-center justify-center">
                      {count}
                    </span>
                  )}
                </button>
                
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

const AnnouncementBar = () => {
  return (
    <div className="w-full bg-black py-2 dark:bg-gray-900 border-b border-gray-800">
      <div className="container mx-auto flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <span className="text-center text-xs sm:text-sm font-medium tracking-wide text-white/90">
          FREE SHIPPING ON ORDERS OVER $15.00 • FREE RETURNS
        </span>
      </div>
    </div>
  );
};

export default HeaderClient;