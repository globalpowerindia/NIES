'use client'

import Image from 'next/image'
import { useState } from 'react'

import { cn } from '@/lib/utils'

const SIZES = '(max-width: 768px) 50vw, 250px'

/**
 * A product card's picture. On hover (inside a `group` card) it swaps to the
 * product's second photo, or zooms in a touch when there is none. The second
 * photo is only fetched once a mouse first moves over it, so a page of cards
 * costs no extra images, and it shows only after it has loaded.
 */
export const CardImage = ({
  src,
  alt,
  hoverSrc,
  dimmed = false,
}: {
  src: string
  alt: string
  hoverSrc?: string
  /** Sold out: faded, and kept still. */
  dimmed?: boolean
}) => {
  const swaps = Boolean(hoverSrc) && !dimmed
  const [wanted, setWanted] = useState(false)
  const [ready, setReady] = useState(false)

  return (
    <span
      className="absolute inset-0"
      onPointerEnter={swaps ? (event) => event.pointerType === 'mouse' && setWanted(true) : undefined}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={SIZES}
        className={cn(
          'object-contain transition-[opacity,scale] duration-500 ease-out',
          dimmed && 'opacity-40',
          !swaps && !dimmed && 'group-hover:scale-105 motion-reduce:group-hover:scale-100',
          ready && 'group-hover:opacity-0',
        )}
      />
      {swaps && wanted && (
        <Image
          src={hoverSrc!}
          alt=""
          fill
          sizes={SIZES}
          onLoad={() => setReady(true)}
          className={cn('object-contain opacity-0 transition-opacity duration-500 ease-out', ready && 'group-hover:opacity-100')}
        />
      )}
    </span>
  )
}
