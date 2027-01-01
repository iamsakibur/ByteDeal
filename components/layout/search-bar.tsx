"use client";

import { useRouter } from 'next/navigation';
import { useRef, useState, useEffect } from 'react';

const HeaderSearchBar = () => {
    const router = useRouter();
    const [query, setQuery] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            router.push(`/search?query=${encodeURIComponent(query)}`);
        }
    };

    // Focus effect for better mobile UX
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                inputRef.current?.focus();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <form onSubmit={handleSubmit} className="relative m-2">
            <div className="relative">
                <div className='absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none'>
                    <svg 
                        className='h-4 w-4 text-muted-foreground'
                        fill='none' 
                        viewBox='0 0 24 24' 
                        stroke='currentColor'
                        aria-hidden='true'
                    >
                        <path 
                            strokeLinecap='round' 
                            strokeLinejoin='round' 
                            strokeWidth={2} 
                            d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' 
                        />
                    </svg>
                </div>
                <input
                    ref={inputRef}
                    type='text'
                    name='query'
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}

                    placeholder='Search...'
                    className='w-28 rounded-lg border border-input bg-card py-1 pl-8 pr-2 text-sm text-card-foreground placeholder:text-muted-foreground
                             transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30'
                    aria-label='Search products'
                />
            </div>
        </form>
    );
};

export default HeaderSearchBar;