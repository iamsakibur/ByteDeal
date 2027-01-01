import SalesCampaignBanner from '@/components/layout/sales-campaign-banner';
import ProductGrid from '@/components/product/product-grid';
import { searchProducts } from '@/sanity/lib/query';
import React from 'react';

type SearchPageProps = {
    searchParams: Promise<{ query?: string | string[] }>;
};
const SearchPage = async ({ searchParams }: SearchPageProps) => {
    const params = await searchParams;
    const query = (typeof params.query === 'string' ? params.query : '').trim().slice(0, 100);

    const products = query ? await searchProducts(query) : [];

    return (
        <div>
            <SalesCampaignBanner />

            <div className='border-b border-red-200/70 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/25'>
                <div className='container mx-auto'>
                    <h1 className='mb-2 text-center text-2xl font-bold text-red-700 dark:text-red-300 md:text-3xl'>
                        Search Results for &quot;{query}&quot; - UP TO 90% OFF! 🔥
                    </h1>
                    <p className='animate-pulse text-center text-sm text-red-700 dark:text-red-300 md:text-base'>
                        ⚡️ Flash Sale Ending Soon! ⏰ Limited Time Only
                    </p>
                    <p className='mt-2 text-center text-sm text-muted-foreground'>
                        Discover amazing deals matching your search
                    </p>
                </div>
            </div>

            <div className='border-b border-border bg-secondary/60 py-3'>
                <div className='container mx-auto'>
                    <div className='flex items-center justify-center gap-4 text-sm'>
                        <div className='flex items-center gap-2'>
                            <span className='text-primary'>🚚</span>
                            <span>Free Shipping</span>
                        </div>
                        <div className='flex items-center gap-2'>
                            <span className='text-primary'>⭐️</span>
                            <span>Top Rated</span>
                        </div>
                        <div className='flex items-center gap-2'>
                            <span className='text-primary'>💰</span>
                            <span>Best Prices</span>
                        </div>
                    </div>
                </div>
            </div>

            <section className='container mx-auto py-8'>
                <div className='text-center mb-8'>
                    <p className='text-sm text-muted-foreground'>🎉 {products.length} Amazing Deals Available Now!</p>
                </div>

                <ProductGrid products={products} />
            </section>
        </div>
    );
};

export default SearchPage;