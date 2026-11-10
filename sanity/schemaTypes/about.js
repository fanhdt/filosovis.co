import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'about',
  title: 'About',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Judul (di tengah cincin foto)',
      type: 'text',
      rows: 2,
      description: 'Gunakan enter untuk pindah baris. Contoh: "Beyond" lalu "work".',
    }),
    defineField({
      name: 'introText',
      title: 'Teks singkat di bawah judul',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'introItems',
      title: 'Foto melingkar',
      type: 'array',
      description: 'Foto yang berputar mengelilingi judul. Disarankan 8–14 foto.',
      of: [
        {
          type: 'object',
          name: 'introItem',
          fields: [
            defineField({
              name: 'photo',
              title: 'Photo',
              type: 'image',
              options: {hotspot: true},
              validation: (rule) => rule.required(),
              fields: [
                defineField({
                  name: 'alt',
                  title: 'Alternative text',
                  type: 'string',
                }),
              ],
            }),
          ],
          preview: {
            select: {title: 'photo.alt', media: 'photo'},
            prepare: ({title, media}) => ({title: title || 'Foto', media}),
          },
        },
      ],
    }),
    defineField({
      name: 'identity',
      title: 'Kenalan Dulu Yuk',
      type: 'object',
      fields: [
        defineField({
          name: 'title',
          title: 'Judul',
          type: 'text',
          rows: 2,
          description:
            'Baris pertama tebal, baris berikutnya tipis. Contoh: "Kenalan" lalu "Dulu Yuk!".',
        }),
        defineField({
          name: 'photo',
          title: 'Foto',
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({
              name: 'alt',
              title: 'Alternative text',
              type: 'string',
            }),
          ],
        }),
        defineField({
          name: 'doodle',
          title: 'Ilustrasi latar (opsional)',
          type: 'image',
          description:
            'Gambar doodle/ilustrasi transparan yang tampil di belakang judul (desktop saja).',
          fields: [
            defineField({
              name: 'alt',
              title: 'Alternative text',
              type: 'string',
            }),
          ],
        }),
        defineField({
          name: 'intro',
          title: 'Teks pengantar',
          type: 'text',
          rows: 4,
          description:
            'Apit bagian yang mau ditebalkan dengan **dua bintang**. Contoh: Kisah dimulai dari **Tahun 2022**.',
        }),
        defineField({
          name: 'introHighlight',
          title: 'Frasa yang ditebalkan di teks pengantar',
          type: 'string',
          description: 'Harus sama persis dengan potongan kalimat di teks pengantar.',
        }),
        defineField({
          name: 'storyLabel',
          title: 'Label kecil di kiri cerita',
          type: 'string',
          description: 'Contoh: "Why we do".',
        }),
        defineField({
          name: 'story',
          title: 'Cerita (teks besar)',
          type: 'text',
          rows: 4,
        }),
        defineField({
          name: 'hashtags',
          title: 'Hashtag',
          type: 'array',
          of: [{type: 'string'}],
          description:
            'Apit bagian yang mau ditebalkan dengan **dua bintang**. Contoh: #bantu**UMKM**naikkelas',
        }),
      ],
    }),
  ],
  preview: {
    prepare() {
      return {title: 'About'}
    },
  },
})
