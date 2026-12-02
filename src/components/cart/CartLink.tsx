'use client'

import { ShoppingCart } from 'lucide-react'
import Link from 'next/link'

import { useCart } from '@/components/cart/cart-store'
import { cn } from '@/lib/utils'

/** The header's cart icon, with the number of units in the cart once it is known. */
export const CartLink = () => {
  const { cart, added } = useCart()
  const count = cart?.itemCount ?? 0
  // A new key on each add replays the bounce; nothing moves on page load.
  const bounce = added > 0 ? 'animate-cart-bump' : undefined

  return (
    <Link href="/cart" className="relative text-dark-500 hover:text-brand-blue-500">
      <ShoppingCart key={`icon-${added}`} className={cn('size-7 md:size-8 lg:size-10', bounce)} strokeWidth={1.5} />
      {count > 0 && (
        <span
          key={`badge-${added}`}
          aria-hidden
          className={cn(
            'absolute -top-1 -right-1 grid h-[1.375rem] min-w-[1.375rem] place-items-center rounded-full bg-brand-red-500 px-1 text-caption1 font-medium text-light-100',
            bounce,
          )}
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
      <span className="sr-only">
        {count > 0 ? `Cart, ${count} item${count === 1 ? '' : 's'}` : 'Cart'}
      </span>
    </Link>
  )
}
