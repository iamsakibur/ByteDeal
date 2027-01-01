import { getAllCategories } from '@/sanity/lib/query';
import Link from 'next/link';
import React from 'react'

const HeaderCategorySelector = async () => {

    const categories = await getAllCategories();

  return (
    <div className='relative inline-block'>
        <button className='peer group flex items-center gap-1 rounded-lg px-2 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground'>
            Categories
            <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="16" 
                height="16" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2"
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="transition-transform duration-200 group-hover:rotate-180"
            >
                <path d="m6 9 6 6 6-6"/>
            </svg>
        </button>

        <div className='absolute top-full left-0 pt-2 opacity-0 invisible peer-hover:opacity-100 peer-hover:visible hover:opacity-100 hover:visible transition-all duration'>
            <div className='w-64 overflow-hidden rounded-xl border border-border bg-popover shadow-xl'>
                <div className='py-2'>
                    {categories.map((category) => (
                        <Link
                            key={category._id}
                            href={`/category/${category.slug?.current}`}
                            className='block px-4 py-3 text-sm text-popover-foreground transition-colors duration-150 hover:bg-accent hover:text-accent-foreground'
                            prefetch
                        >
                            {category.title}
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    </div>
  )
}

export default HeaderCategorySelector