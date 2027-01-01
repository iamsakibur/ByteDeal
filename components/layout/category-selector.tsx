import { getAllCategories } from '@/sanity/lib/query';
import Link from 'next/link';
import React from 'react'

const HeaderCategorySelector = async () => {

    const categories = await getAllCategories();

  return (
    <div className='relative inline-block'>
        <button className='peer group text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white text-sm font-medium flex items-center gap-1'>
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
                className="transition-transform duration-200 peer-hover:rotate-180"
            >
                <path d="m6 9 6 6 6-6"/>
            </svg>
        </button>

        <div className='absolute top-full left-0 z-50 pt-2 opacity-0 invisible peer-hover:opacity-100 peer-hover:visible peer-focus:opacity-100 peer-focus:visible focus-within:opacity-100 focus-within:visible hover:opacity-100 hover:visible transition-all duration-200'>
            <div className='w-64 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden'>
                <div className='py-2'>
                    {categories.map((category) => (
                        <Link
                            key={category._id}
                            href={`/category/${category.slug?.current}`}
                            className='block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white transition-colors duration-100'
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