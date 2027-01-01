import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import Cart from "@/components/cart/cart";
import { SanityLive } from "@/sanity/lib/live";
import Header from "@/components/layout/Header";

const inter = Inter({ subsets: ["latin"] });

// Applies the saved theme before first paint to avoid a light/dark flash.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export const viewport: Viewport = {
  themeColor: '#4f46e5',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"),
  title: "ByteDeal - Best Deals on Electronics, Fashion & More",
  description: "Discover amazing deals on electronics, fashion, home goods, and more at ByteDeal. Free shipping on orders over $15!",
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png' },
    ],
  },
  manifest: '/site.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'ByteDeal',
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: 'website',
    siteName: 'ByteDeal',
    title: 'ByteDeal - Best Deals on Electronics, Fashion & More',
    description: 'Discover amazing deals on electronics, fashion, home goods, and more at ByteDeal. Free shipping on orders over $15!',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ByteDeal - Best Deals on Electronics, Fashion & More',
    description: 'Discover amazing deals on electronics, fashion, home goods, and more at ByteDeal. Free shipping on orders over $15!',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${inter.className} antialiased bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-200`}>
        <Header />
        <main className="min-h-[calc(100vh-200px)]">{children}</main>
        <Cart />
        <SanityLive />
      </body>
    </html>
  );
}
