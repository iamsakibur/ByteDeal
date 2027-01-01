// components/header/HeaderClient.tsx
"use client";

import React from "react";
import { selectTotalItems, useCartStore } from "@/stores/cart-store";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@/components/auth";
import { useShallow } from "zustand/shallow";
import ThemeToggle from "../toggle-theme";
import Link from "next/link";
import HeaderSearchBar from "./search-bar";
import MobileMenu from "./mobile-menu"; // Import the new component
import { Menu } from "lucide-react"; // Import menu icon

type HeaderClientProps = {
  categorySelector: React.ReactNode;
};

const HeaderClient = ({ categorySelector }: HeaderClientProps) => {
  const totalItems = useCartStore(selectTotalItems);
  const { open } = useCartStore(
    useShallow((state) => ({
      open: state.open,
    }))
  );

  const [isOpen, setIsOpen] = React.useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState<boolean>(false);
  const prevScrollY = React.useRef(0);

  React.useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < prevScrollY.current) setIsOpen(true);
      else if (currentScrollY > 100) setIsOpen(false);
      prevScrollY.current = currentScrollY;
    };

    prevScrollY.current = window.scrollY;
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full">
      <MobileMenu 
        isOpen={mobileMenuOpen} 
        onClose={() => setMobileMenuOpen(false)}
        categorySelector={categorySelector}
      />
      
      <div
        className={`w-full transform transition-all duration-300 ease-in-out ${isOpen ? "translate-y-0" : "-translate-y-full"}`}
      >
        <AnnouncementBar />

        <div className="flex w-full items-center justify-between border-b border-border bg-background/90 py-3 shadow-sm backdrop-blur-xl sm:py-4">
          <div className="flex justify-between items-center w-full px-3 sm:px-4 md:px-6 max-w-7xl mx-auto">
            {/* Left section - Menu and Logo */}
            <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
              {/* Mobile Menu Button */}
              <button
                className="cursor-pointer text-foreground/80 transition-colors hover:text-primary md:hidden"
                aria-label="Menu"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </button>

              {/* Mobile Logo */}
              <Link
                href="/"
                className="whitespace-nowrap text-xl font-bold tracking-tight text-foreground md:hidden"
              >
                ByteDeal
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium">
                {categorySelector}
                <Link
                  href="/sale"
                  className="whitespace-nowrap text-foreground/75 transition-colors duration-200 hover:text-primary"
                >
                  Sale
                </Link>
                <Link
                  href="/new-arrivals"
                  className="whitespace-nowrap text-foreground/75 transition-colors duration-200 hover:text-primary"
                >
                  New Arrivals
                </Link>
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
                  className="text-xl font-bold tracking-tight text-foreground md:text-2xl"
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
                <SignedIn>
                  <UserButton />
                </SignedIn>
                <SignedOut>
                  <SignInButton className="cursor-pointer whitespace-nowrap rounded-full bg-gradient-to-r from-red-700 to-red-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm shadow-red-900/20 transition hover:from-red-800 hover:to-red-700 sm:px-4 sm:py-2 sm:text-base">
                      Sign In
                  </SignInButton>
                </SignedOut>
                
                <button
                  onClick={open}
                  className="relative cursor-pointer text-foreground/75 transition-colors duration-200 hover:text-primary"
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
                  {totalItems > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[18px] items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      {totalItems}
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

// ... (AnnouncementBar remains the same)
const AnnouncementBar = () => {
  return (
    <div className="w-full border-b border-white/10 bg-stone-950 py-2 text-white dark:bg-stone-900">
      <div className="container mx-auto flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <span className="text-center text-xs sm:text-sm font-medium tracking-wide text-white/90">
          FREE SHIPPING ON ORDERS OVER $15.00 • FREE RETURNS
        </span>
      </div>
    </div>
  );
};

export default HeaderClient;