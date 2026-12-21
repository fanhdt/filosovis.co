import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'client',
      title: 'Client',
      type: 'reference',
      to: [{type: 'client'}],
    }),
    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
      validation: (rule) => rule.integer().min(1990).max(2100),
    }),
    defineField({
      name: 'projectCategory',
      title: 'Category',
      type: 'reference',
      to: [{type: 'projectCategory'}],
      description:
        'Menentukan kelompok project di halaman Works. Kategori baru dibuat di menu Project Categories.',
    }),
    defineField({
      name: 'category',
      title: 'Category (lama)',
      type: 'string',
      description: 'Field lama. Pilih Category di atas, lalu kosongkan field ini.',
      hidden: ({document}) => !document?.category,
    }),
    defineField({
      name: 'excerpt',
      title: 'Excerpt',
      type: 'text',
      rows: 3,
      description: 'Ringkasan singkat, tampil di kartu project.',
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'array',
      of: [{type: 'block'}],
    }),
    defineField({
      name: 'featured',
      title: 'Featured',
      type: 'boolean',
      description: 'Aktifkan agar project tampil di Home.',
      initialValue: false,
    }),
    defineField({
      name: 'thumbnail',  
      title: 'Thumbnail',
      type: 'image',
      options: {hotspot: true},
      description:
        'Foto untuk kartu project di halaman Works dan Home. Rasio 4:5 (portrait) paling pas. Wajib diisi.',
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
          description: 'Dipakai untuk aksesibilitas dan SEO.',
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'heroImage',
      title: 'Hero Image',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
          description: 'Foto besar di halaman detail project.',
        }),
      ],
    }),
    defineField({
      name: 'gallery',
      title: 'Gallery',
      type: 'array',
      of: [
        {
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({
              name: 'alt',
              title: 'Alternative text',
              type: 'string',
            }),
            defineField({
              name: 'aspectRatio',
              title: 'Ukuran tampilan',
              type: 'string',
              description: 'Pilih rasio untuk foto ini. Gambar akan di-crop mengikuti hotspot.',
              options: {
                list: [
                  {title: '4:5 (Portrait foto)', value: '4:5'},
                  {title: '16:9 (Landscape)', value: '16:9'},
                  {title: '9:16 (Portrait Reels)', value: '9:16'},
                ],
                layout: 'radio',
                direction: 'horizontal',
              },
              initialValue: '4:5',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'isVideo',
              title: 'Ini Reels / Video?',
              type: 'boolean',
              description: 'Aktifkan jika item ini adalah Reels/video, lalu isi link-nya.',
              initialValue: false,
            }),
            defineField({
              name: 'videoUrl',
              title: 'Link Reels / Video',
              type: 'url',
              description: 'Contoh: https://www.instagram.com/reel/xxxx/',
              hidden: ({parent}) => !parent?.isVideo,
              validation: (rule) =>
                rule.uri({scheme: ['http', 'https']}).custom((value, context) => {
                  if (context.parent?.isVideo && !value) {
                    return 'Link wajib diisi jika item ini Reels/video.'
                  }
                  return true
                }),
            }),
          ],
        },
      ],
      options: {layout: 'grid'},
    }),
    defineField({
      name: 'services',
      title: 'Services',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'service'}]}],
    }),
    defineField({
      name: 'challenge',
      title: 'Challenge',
      type: 'array',
      of: [{type: 'block'}],
    }),
    defineField({
      name: 'approach',
      title: 'Approach',
      type: 'array',
      of: [{type: 'block'}],
    }),
    defineField({
      name: 'result',
      title: 'Result',
      type: 'array',
      of: [{type: 'block'}],
    }),
  ],
  orderings: [
    {
      title: 'Year, newest first',
      name: 'yearDesc',
      by: [{field: 'year', direction: 'desc'}],
    },
  ],
  preview: {
    select: {
      title: 'title',
      client: 'client.name',
      year: 'year',
      media: 'thumbnail',
    },
    prepare({title, client, year, media}) {
      const subtitle = [client, year].filter(Boolean).join(' · ')
      return {title, subtitle, media}
    },
  },
})
