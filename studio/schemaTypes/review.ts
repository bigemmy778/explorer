import {defineType, defineField} from 'sanity'

export const review = defineType({
  name: 'review',
  title: 'Review',
  type: 'document',
  fields: [
    defineField({
      name: 'stay',
      type: 'reference',
      to: [{type: 'stay'}],
      validation: (r) => r.required(),
    }),
    defineField({name: 'guestName', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'rating',
      type: 'number',
      validation: (r) => r.required().min(1).max(5),
    }),
    defineField({name: 'comment', type: 'text', rows: 4}),
    defineField({name: 'stayedOn', type: 'date'}),
    defineField({name: 'hostReply', type: 'text', rows: 3}),
  ],
  preview: {select: {title: 'guestName', subtitle: 'comment'}},
})
