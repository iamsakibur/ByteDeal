import { Product } from '@/sanity.types';
import { urlFor } from '@/sanity/lib/image';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react'

type ProductItemProps = {
    product: Product;
}
const ProductItem = ({ product }: ProductItemProps) => {
  return (
    <article className='group relative overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:shadow-black/20'>
        <div className='absolute top-2 right-2 z-10'>
            <span className='bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-bounce dark:bg-red-600'>HOT!</span>
        </div>

        <div className='relative h-48 w-full bg-secondary/60'>
            {product.image && (
                <Image
                    src={urlFor(product.image).width(256).url()}
                    alt={product.title || 'Product Image'}
                    fill
                    className='object-contain p-2 transition-opacity duration-200 hover:opacity-90'
                    loading='lazy'
                />
            )}
        </div>

        <div className='p-4'>
            <h3 className='mb-2 line-clamp-2 h-10 text-sm font-semibold text-card-foreground'>{product.title}</h3>
            <div className='flex flex-col'>
                <div className='flex items-center gap-2'>
                    <span className='text-lg font-bold text-primary'>${(product.price || 0).toFixed(2)}</span>
                    <span className='text-sm text-muted-foreground line-through'>${((product.price || 0) * 5).toFixed(2)}</span>
                </div>
                <div className='mb-3 text-xs font-medium text-emerald-700 dark:text-emerald-300'>
                    🔥 {100 + Math.abs(product._id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) % 500)}+ sold in last 24h
                </div>
                <Link 
                    href={`/product/${product._id}`}
                    className='w-full rounded-xl bg-gradient-to-r from-red-700 to-red-600 py-2.5 text-center text-sm font-bold text-white shadow-md shadow-red-900/15 transition-all duration-200 hover:brightness-110 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card'
                >
                    GRAB IT NOW!
                </Link>
                <div className='mt-2 text-center text-xs font-medium text-primary'>⚡ Limited time offer!</div>
            </div>
        </div>
    </article>
  )
}

export default ProductItem