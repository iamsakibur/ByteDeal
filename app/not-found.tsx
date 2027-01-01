"use client";
import { Rocket, Search, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();
  
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-3xl overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-2xl shadow-black/10 transition-shadow hover:shadow-black/15 dark:shadow-black/30">
        <div className="p-8 md:p-12">
          <div className="flex justify-center mb-8">
            <div className="rounded-full bg-accent p-6">
              <Rocket className="h-16 w-16 text-primary" strokeWidth={1.5} />
            </div>
          </div>
          
          <div className="text-center mb-10">
            <h1 className="mb-4 text-8xl font-bold tracking-tighter text-primary md:text-9xl">404</h1>
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              Page Not Found
            </h2>
            <p className="mx-auto max-w-md text-muted-foreground">
              The page you are looking for might have been moved, deleted, or never existed.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-red-700 to-red-600 px-5 py-3 font-semibold text-white shadow-md shadow-red-900/20 transition hover:from-red-800 hover:to-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Get Back
            </button>
            
            <button 
              onClick={() => window.location.reload()} 
              className="inline-flex items-center justify-center rounded-xl border border-border bg-secondary px-5 py-3 font-semibold text-secondary-foreground transition hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Try Again
            </button>
          </div>
          
          <div className="mt-10 max-w-md mx-auto">
            <form action="/search" className="relative">
              <input
                type="search"
                name="query"
                aria-label="Search our site"
                required
                placeholder="Search our site..."
                className="w-full rounded-xl border border-input bg-background px-4 py-3 pl-12 text-foreground shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            </form>
          </div>
        </div>
        
        <div className="border-t border-border bg-secondary/60 p-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Sakibur Rahman • All Rights Reserved
        </div>
      </div>
    </div>
  );
}