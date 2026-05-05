import type { CollectionConfig } from 'payload'

export const ArticleTypes: CollectionConfig = {
  slug: 'article-types',
  admin: {
    useAsTitle: 'name',
  },
  access: {
    create: () => true,
    read: () => true,
    update: () => true,
    delete: () => true,
  },
  fields: [{ name: 'name', type: 'text', required: true }],
}
