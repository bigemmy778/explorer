import {defineType, defineField} from 'sanity'

export const host = defineType({
  name: 'host',
  title: 'Host',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'slug', type: 'slug', options: {source: 'name'}}),
    defineField({name: 'photo', type: 'image', options: {hotspot: true}}),
    defineField({name: 'photoUrl', title: 'Photo URL (fallback)', type: 'url'}),
    defineField({
      name: 'verificationStatus',
      type: 'string',
      options: {list: ['unverified', 'verified'], layout: 'radio'},
      initialValue: 'unverified',
    }),
    defineField({name: 'responseTimeMinutes', type: 'number', validation: (r) => r.min(0)}),
    defineField({name: 'languages', type: 'array', of: [{type: 'string'}]}),
    defineField({name: 'joinedYear', type: 'number'}),
    defineField({name: 'bio', type: 'text', rows: 3}),
  ],
  preview: {select: {title: 'name', subtitle: 'verificationStatus', media: 'photo'}},
})
