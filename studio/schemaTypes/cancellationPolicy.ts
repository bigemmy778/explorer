import {defineType, defineField} from 'sanity'

export const cancellationPolicy = defineType({
  name: 'cancellationPolicy',
  title: 'Cancellation policy',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'freeCancellationDays', type: 'number', validation: (r) => r.min(0)}),
    defineField({
      name: 'partialRefundPercent',
      type: 'number',
      validation: (r) => r.min(0).max(100),
    }),
    defineField({name: 'description', type: 'text', rows: 3}),
  ],
  preview: {select: {title: 'name'}},
})
