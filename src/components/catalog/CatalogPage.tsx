import Image, { getImageProps } from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { getListing } from '@/lib/storefront/catalog'
import type { MediaInfo } from '@/lib/storefront/content'
import { getPromoBanners, type PromoTarget } from '@/lib/storefront/promo-banners'
import { PromoBanner } from '@/components/sections/PromoBanner'
import { cn } from '@/lib/utils'
import {
  DEFAULT_PER_PAGE,
  parseListingParams,
  withParam,
  type RawParams,
  type SortKey,
} from '@/lib/storefront/listing-params'

import styles from './CategoryBanner.module.css'
import { Breadcrumbs, type Crumb } from './Breadcrumbs'
import { CatalogFilters, type CategoryFilter } from './CatalogFilters'
import { CatalogProductCard } from './CatalogProductCard'
import { Pagination } from './Pagination'
import { PerPageMenu } from './PerPageMenu'
import { SortMenu } from './SortMenu'

type Props = {
  basePath: string
  title: string
  banner: MediaInfo | null
  /** Category artwork for screens below the md breakpoint. */
  mobileBanner?: MediaInfo | null
  breadcrumbs: Crumb[]
  /** Categories in scope before `?sub=` narrows them; null lists everything. */
  scopeIds: number[] | null
  /** Resolves `?sub=` slugs to category ids (with descendants), or null if the page ignores `sub`. */
  resolveSub: ((slugs: string[]) => number[]) | null
  categoryFilter: CategoryFilter | null
  raw: RawParams
  /** Search passes its ranked matches; an empty array means "nothing matched". */
  productIds?: number[] | null
  defaultSort?: SortKey
  sortOptions?: SortKey[]
  /** Replaces the "no products match these filters" copy when the page has its own. */
  empty?: { heading: string; hint: string } | null
  /** Rendered above the grid — search uses it for the "showing results for" note. */
  notice?: ReactNode
  /** Which promo banners (Storefront → Promo banners) belong here; none when left out. */
  promo?: PromoTarget | null
}

/** The product column's widest, beside the filters: for picking banner image sizes. */
const PROMO_WIDTH = 1250

const categoryImageProps = (image: MediaInfo, width: number, height: number) =>
  getImageProps({
    src: image.url,
    alt: '',
    width: image.width || width,
    height: image.height || height,
    sizes: '(max-width: 1652px) 100vw, 1620px',
    loading: 'eager',
    fetchPriority: 'high',
  }).props

export const CatalogPage = async ({
  basePath,
  title,
  banner,
  mobileBanner = null,
  breadcrumbs,
  scopeIds,
  resolveSub,
  categoryFilter,
  raw,
  productIds = null,
  defaultSort = 'popularity',
  sortOptions,
  empty = null,
  notice = null,
  promo = null,
}: Props) => {
  const params = parseListingParams(raw, defaultSort)
  const narrowed = resolveSub && params.sub.length ? resolveSub(params.sub) : null
  const [listing, promos] = await Promise.all([
    getListing({
      categoryIds: narrowed?.length ? narrowed : scopeIds,
      params,
      productIds,
    }),
    promo ? getPromoBanners(promo) : Promise.resolve([]),
  ])
  const topPromos = promos.filter((banner) => banner.position === 'top')
  // Between products only: one placed after the last card on the page would just trail the grid.
  const promosAfter = (count: number) =>
    promos.filter(
      (banner) => banner.position === 'inline' && banner.afterProducts === count && count < listing.cards.length,
    )
  const filtersActive =
    params.sub.length > 0 ||
    params.brands.length > 0 ||
    params.minRupees !== undefined ||
    params.maxRupees !== undefined ||
    params.inStock ||
    Object.keys(params.specs).length > 0

  const desktopImage = promo?.kind === 'category' && banner ? categoryImageProps(banner, 1620, 300) : null
  const phoneImage = desktopImage && mobileBanner ? categoryImageProps(mobileBanner, 780, 262) : null

  return (
    <main className="bg-light-400 pb-6">
      <div className="container-page flex flex-col gap-[1.3125rem] pt-[0.875rem] md:gap-6 md:pt-6">
        <div className={cn(
          'relative flex items-center justify-center overflow-hidden rounded-2xl bg-brand-blue-500',
          desktopImage ? styles.banner : 'h-[8.1875rem] md:h-[18.75rem]',
        )}>
          {desktopImage ? (
            <picture className="block w-full">
              {phoneImage && (
                <source media="(width < 48rem)" srcSet={phoneImage.srcSet ?? phoneImage.src} sizes={phoneImage.sizes}
                  width={phoneImage.width} height={phoneImage.height} />
              )}
              <img {...desktopImage} data-scene={banner?.url} alt="" className="block h-auto w-full" />
            </picture>
          ) : banner && (
            <Image src={banner.url} alt="" fill priority sizes="(max-width: 1652px) 100vw, 1620px" className="object-cover object-bottom" />
          )}
          <h1 className={desktopImage ? 'sr-only' : 'relative px-4 text-center text-h6 font-semibold text-light-100 md:text-h3'}>{title}</h1>
        </div>

        <div className="hidden lg:block"><Breadcrumbs items={breadcrumbs} /></div>

        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-start lg:gap-7">
          {/* Desktop: stays beside the products while they scroll, below the sticky header.
              Taller than the screen (More Filters open), it scrolls on its own. */}
          <aside className="w-full shrink-0 lg:sticky lg:top-[calc(var(--header-h,0px)+1.5rem)] lg:max-h-[calc(100dvh-var(--header-h,0px)-3rem)] lg:w-[21.625rem] lg:overflow-y-auto lg:overscroll-contain lg:rounded-xl lg:[scrollbar-width:thin]">
            <CatalogFilters
              categories={categoryFilter}
              brands={listing.facets.brands}
              specs={listing.facets.specs}
              price={listing.facets.price}
              current={{
                minRupees: params.minRupees,
                maxRupees: params.maxRupees,
                inStock: params.inStock,
                brands: params.brands,
                specs: params.specs,
              }}
            />
          </aside>

          <section aria-label="Products" className="flex min-w-0 flex-1 flex-col gap-2.5 md:gap-4">
            <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-1 gap-y-2">
              <p className="p-1 text-[0.75rem] leading-6 font-medium text-dark-300 md:text-h6">
                Results for <span className="font-semibold text-dark-500">{title}</span>
                <span className="sr-only md:not-sr-only md:ml-2 md:text-body3 md:font-normal md:text-dark-300"> ({listing.total})</span>
              </p>
              <div className="flex items-center gap-3 md:gap-5">
                {/* Only worth offering once there is more than one default page. */}
                {listing.total > DEFAULT_PER_PAGE && <PerPageMenu value={params.perPage} />}
                <SortMenu value={params.sort} options={sortOptions} defaultSort={defaultSort} />
              </div>
            </div>

            {notice}

            {topPromos.map((banner) => (
              <PromoBanner key={banner.id} banner={banner} width={PROMO_WIDTH} />
            ))}

            {listing.cards.length > 0 ? (
              <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {listing.cards.flatMap((card, index) => [
                  <li key={card.href} className="flex min-w-0">
                    <CatalogProductCard {...card} />
                  </li>,
                  ...promosAfter(index + 1).map((banner) => (
                    <li key={`promo-${banner.id}`} className="col-span-full">
                      <PromoBanner banner={banner} width={PROMO_WIDTH} />
                    </li>
                  )),
                ])}
              </ul>
            ) : (
              <div className="flex flex-col items-center gap-4 rounded-xl bg-light-100 px-6 py-20 text-center">
                <p className="text-h6 font-medium text-dark-500">
                  {empty?.heading ?? 'No products match these filters'}
                </p>
                <p className="text-body2 text-dark-300">
                  {empty?.hint ?? 'Try removing a filter or widening the price range.'}
                </p>
                {filtersActive && (
                  <Link
                    href={basePath}
                    className="rounded-xl bg-brand-blue-500 px-6 py-2 text-body2 font-medium text-light-100 hover:bg-brand-blue-600"
                  >
                    Clear all filters
                  </Link>
                )}
              </div>
            )}

            <Pagination
              page={listing.page}
              pageCount={listing.pageCount}
              hrefFor={(page) => `${basePath}${withParam(raw, 'page', page > 1 ? String(page) : null)}`}
            />
          </section>
        </div>
      </div>
    </main>
  )
}
