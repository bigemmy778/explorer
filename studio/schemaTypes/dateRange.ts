import {defineType, defineField} from 'sanity'

export const dateRange = defineType({
  name: 'dateRange',
  title: 'Date range',
  type: 'object',
  fields: [
    defineField({name: 'from', type: 'date', validation: (r) => r.required()}),
    defineField({name: 'to', type: 'date', validation: (r) => r.required()}),
    defineField({
      name: 'reason',
      type: 'string',
      options: {list: ['booked', 'blocked'], layout: 'radio'},
      initialValue: 'booked',
    }),
  ],
  preview: {select: {title: 'from', subtitle: 'to'}},
})
