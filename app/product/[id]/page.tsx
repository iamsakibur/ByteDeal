import SalesCampaignBanner from '@/components/layout/sales-campaign-banner';
import AddToCartButton from '@/components/product/AddToCartButton';
import { formatPrice } from '@/lib/utils';
import { getProductById } from '@/sanity/lib/query';
import { urlFor } from '@/sanity/lib/image';
import { Home, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import React from 'react'

// Demo marketing numbers: these are random, not real stock or sales data
const randomBetween = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

const ProductPage = async ({ params }: { params: Promise<{ id: string }> } ) => {
    const { id } = await params;
    const product = await getProductById(id);

    if (!product?.price) notFound();

    const originalPrice = product.price * 5;

  return (
    <div className='min-h-screen bg-background text-foreground'>
        <SalesCampaignBanner />

        {/* Breadcrumb Navigation */}
        <div className='border-b border-border bg-card'>
            <div className='container mx-auto py-3 px-4'>
                <div className='flex items-center gap-2 text-sm'>
                    <Link
                        href='/'
                        className='flex items-center gap-1 text-muted-foreground transition-colors hover:text-primary'
                    >
                        <Home className='w-4 h-4' />
                        <span>Home</span>
                    </Link>
                    <ChevronRight className='h-4 w-4 text-muted-foreground/60' />
                    <span className='truncate text-muted-foreground'>
                        {product.title}
                    </span>
                </div>
            </div>
        </div>

        {/* Product Sale Banner */}
        <div className='border-b border-red-200/50 bg-red-50/80 px-4 py-6 dark:border-red-900/40 dark:bg-red-950/20'>
            <div className='container mx-auto'>
                <h1 className='mb-3 text-center text-2xl font-bold text-red-700 md:text-4xl dark:text-red-300'>
                🔥 FLASH SALE - 80% OFF 🔥
                </h1>
                <div className='flex flex-col items-center gap-2'>
                    <p className='animate-pulse text-center text-sm font-semibold text-red-700 md:text-base dark:text-red-300'>
                        ⚡️ Only {randomBetween(1, 10)} items left at this price!
                    </p>
                    <div className='rounded-full bg-red-100 px-3 py-1 text-sm text-red-800 dark:bg-red-950/60 dark:text-red-200'>
                        ⏰ Offer ends soon!
                    </div>
                </div>
            </div>
        </div>

        {/* Guarantee Items */}
        <div className='border-b border-border bg-secondary/60 py-4'>
            <div className='container mx-auto'>
                <div className='flex flex-wrap items-center justify-center gap-6 text-sm'>
                    <div className='flex items-center gap-2'>
                        <span className='text-primary text-xl'>🚚</span>
                        <span className='font-medium'>Free Express Shipping</span>
                    </div>
                    <div className='flex items-center gap-2'>
                        <span className='text-primary text-xl'>✨</span>
                        <span className='font-medium'>Satisfaction Guaranteed</span>
                    </div>
                    <div className='flex items-center gap-2'>
                        <span className='text-primary text-xl'>🔒</span>
                        <span className='font-medium'>Secure Checkout</span>
                    </div>
                </div>
            </div>
        </div>

        {/* Product Details */}
        <div className='container mx-auto py-8'>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                {/* Product image */}
                {product.image && (
                    <div className='aspect-square overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-lg'>
                        <div className='relative aspect-square'>
                            <Image
                                fill
                                priority
                                className='object-cover hover:scale-105 transition-transform duration-300'
                                alt={product.title ?? 'Product Image'}
                                src={urlFor(product.image).url()}
                            />
                        </div>
                    </div>
                )}

                {/* Product information */}
                <div className='flex flex-col gap-4'>
                    <h1 className='text-2xl font-bold tracking-tight text-foreground md:text-3xl'>
                        {product.title}
                    </h1>
                    <p className='text-muted-foreground'>
                        {product.description}
                    </p>

                    {/* Price section */}
                    <div className='flex flex-col gap-2 mt-4'>
                        <div className='flex items-center gap-3'>
                            <div className='flex items-baseline gap-1'>
                                <span className='text-xs font-bold text-primary'>US</span>
                                <span className='text-5xl font-black tracking-tight text-primary'>
                                    {formatPrice(product.price).replace('$', '')}
                                </span>
                            </div>
                            <div className='flex flex-col'>
                                <span className='text-lg text-muted-foreground/70 line-through decoration-red-500/50 decoration-2'>
                                    {formatPrice(originalPrice)}
                                </span>
                                <div className='flex items-center gap-2'>
                                    <span className='rounded bg-red-700 px-2 py-0.5 text-sm font-bold text-white dark:bg-red-600'>
                                        -80%
                                    </span>
                                    <span className='text-sm font-bold text-primary'>
                                        MEGA SAVINGS
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className='flex items-center gap-2 rounded-lg border border-red-200/60 bg-red-50 px-3 py-2 dark:border-red-900/50 dark:bg-red-950/25'>
                            <span className='font-bold text-primary'>💰</span>
                            <span className='text-sm font-medium text-red-800 dark:text-red-200'>
                                You save {formatPrice(originalPrice - product.price)}!
                            </span>
                        </div>

                        <div className='flex items-center gap-2 text-xs text-muted-foreground'>
                            <span className='inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500'></span>
                            <span>{randomBetween(20, 69)} people bought in the last hour</span>
                        </div>
                    </div>

                    <div className='mt-4 rounded-xl border border-amber-300/50 bg-amber-50 p-4 dark:border-amber-800/50 dark:bg-amber-950/25'>
                        <div className='flex items-center gap-2 text-amber-900 dark:text-amber-200'>
                            <span className='text-xl'>⚡️</span>
                            <span className='font-bold'>Limited Time Offer!</span>
                        </div>
                        <div className='mt-1 text-sm font-medium text-amber-800 dark:text-amber-300'>
                            Order now before price changes!
                        </div>
                    </div>

                    <AddToCartButton product={product} />

                    <div className='mt-6 flex flex-col gap-3 rounded-xl border border-border bg-card p-4 text-sm shadow-sm'>
                        <div className='flex items-center gap-3 text-foreground/80'>
                            <span className='rounded-full bg-emerald-100 p-2 dark:bg-emerald-950/50'>✅</span>
                            <span className='font-medium'>In stock - Ships within 24 hours</span>
                        </div>
                        <div className='flex items-center gap-3 text-foreground/80'>
                            <span className='rounded-full bg-emerald-100 p-2 dark:bg-emerald-950/50'>🔄</span>
                            <span className='font-medium'>30-day money-back guarantee</span>
                        </div>
                        <div className='flex items-center gap-3 text-foreground/80'>
                            <span className='rounded-full bg-emerald-100 p-2 dark:bg-emerald-950/50'>🛡️</span>
                            <span className='font-medium'>Secure payment processing</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  )
}

export default ProductPage