import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'about',
  title: 'About',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'introduction',
      title: 'Introduction',
      type: 'array',
      of: [{type: 'block'}],
    }),
    defineField({
      name: 'philosophy',
      title: 'Philosophy',
      type: 'array',
      of: [{type: 'block'}],
    }),
    defineField({
      name: 'vision',
      title: 'Vision',
      type: 'text',
      rows: 4,
    }),
    defineField({
      name: 'mission',
      title: 'Mission',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Satu poin misi per item.',
    }),
    defineField({
      name: 'workflow',
      title: 'Workflow',
      type: 'array',
      description: 'Tahapan kerja agensi, urutan item = urutan tampil.',
      of: [
        {
          type: 'object',
          name: 'workflowStep',
          fields: [
            defineField({
              name: 'title',
              title: 'Title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'description',
              title: 'Description',
              type: 'text',
              rows: 3,
            }),
          ],
          preview: {
            select: {title: 'title', subtitle: 'description'},
          },
        },
      ],
    }),
    defineField({
      name: 'team',
      title: 'Team',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'teamMember',
          fields: [
            defineField({
              name: 'name',
              title: 'Name',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'role',
              title: 'Role',
              type: 'string',
            }),
            defineField({
              name: 'photo',
              title: 'Photo',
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
          ],
          preview: {
            select: {title: 'name', subtitle: 'role', media: 'photo'},
          },
        },
      ],
    }),
  ],
  preview: {
    prepare() {
      return {title: 'About'}
    },
  },
})
