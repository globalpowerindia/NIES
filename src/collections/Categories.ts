import type { CollectionConfig } from 'payload'

import { allow, anyone, hiddenUnless, pricesField } from '@/access/roles'
import { exportCategoriesCsv } from '@/admin/endpoints/listExport'
import { paiseField } from '@/fields/paise'
import { slugFrom } from '@/fields/slug'
import { revalidateStorefront, revalidateStorefrontOnDelete } from '@/lib/revalidate'
import { refreshOnCategoryChange } from '@/lib/search-refresh'

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    hidden: hiddenUnless('categories'),
    useAsTitle: 'name',
    group: 'Catalog',
    defaultColumns: ['name', 'slug', 'parent', 'isActive', 'sortOrder'],
    components: { views: { list: { Component: '/admin/views/CategoriesList#CategoriesList' } } },
  },
  access: {
    read: anyone,
    create: allow('categories', 'create'),
    update: allow('categories', 'update'),
    delete: allow('categories', 'delete'),
  },
  endpoints: [{ path: '/list-export', method: 'get', handler: exportCategoriesCsv }],
  hooks: { afterChange: [revalidateStorefront, refreshOnCategoryChange], afterDelete: [revalidateStorefrontOnDelete] },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugFrom('name'),
    { name: 'description', type: 'textarea' },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Square-ish tile image for category grids and filters.' },
    },
    {
      name: 'bannerImage',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Wide banner at the top of the category page (1620 × 300).' },
    },
    {
      name: 'mobileBannerImage',
      label: 'Phone banner image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'The banner on phones (1080 × 393). Keep the middle clear for the category name. Empty: phones show the wide banner, cropped to its middle.',
      },
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'categories',
      admin: {
        position: 'sidebar',
        description: 'Leave blank for a top-level category.',
      },
      filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
    },
    {
      type: 'collapsible',
      label: 'Delivery charge',
      admin: {
        description:
          'Per-item delivery charge for this product series, by where the order ships. Leave blank on parent categories.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            paiseField({
              name: 'deliveryKeralaPaise',
              label: 'In Kerala',
              admin: { width: '50%' },
              access: { create: pricesField, update: pricesField },
            }),
            paiseField({
              name: 'deliveryOutOfStatePaise',
              label: 'Outside Kerala',
              admin: { width: '50%' },
              access: { create: pricesField, update: pricesField },
            }),
          ],
        },
      ],
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
  ],
}
