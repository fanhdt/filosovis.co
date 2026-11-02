import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'client',
  title: 'Client',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'logo',
      title: 'Logo',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
          description: 'Dipakai untuk aksesibilitas dan SEO.',
        }),
      ],
    }),

    defineField({
      name: 'lightLogo',
      title: 'Logo berwarna putih/terang',
      type: 'boolean',
      description:
        'Aktifkan kalau logo tidak terlihat di latar putih. Logo akan ditaruh di kartu biru.',
      initialValue: false,
    }),

    defineField({
      name: 'website',
      title: 'Website',
      type: 'url',
    }),
    defineField({
      name: 'order',
      title: 'Order',
      type: 'number',
      description: 'Angka kecil tampil lebih dulu.',
      validation: (rule) => rule.integer().min(0),
    }),
  ],
  orderings: [
    {
      title: 'Order',
      name: 'orderAsc',
      by: [{field: 'order', direction: 'asc'}],
    },
  ],
  preview: {
    select: {title: 'name', subtitle: 'website', media: 'logo'},
  },
})
