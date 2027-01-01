import React, { Suspense } from 'react';
import HeaderClient from './HeaderClient';
import CategorySelector from './category-selector';

const Header = () => {
    return (
        <Suspense fallback={
            <header className='w-full sticky top-0 z-50 dark:bg-gray-950/80'>
                <div className='w-full transform transition-all duration-300 ease-in-out translate-y-0'>
                    <div className='w-full border-b border-white/10 bg-stone-950 py-2 dark:bg-stone-900'>
                        <div className='container mx-auto flex items-center justify-center px-4 sm:px-6 lg:px-8'>
                            <span className='text-center text-sm font-medium tracking-wide text-white/90'>FREE SHIPPING ON ORDERS OVER $15.00 • FREE RETURNS</span>
                        </div>
                    </div>
                    <div className='flex w-full items-center justify-between border-b border-border bg-background/90 py-3 shadow-sm backdrop-blur-xl sm:py-4'>
                        <div className='flex justify-between items-center w-full px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl'>
                            <div className='flex-1' />
                            <div className='text-2xl font-bold tracking-tight text-foreground'>ByteDeal</div>
                            <div className='flex-1' />
                        </div>
                    </div>
                </div>
            </header>
        }>
            <HeaderClient categorySelector={<CategorySelector />} />
        </Suspense>
    );
};

export default Header;
