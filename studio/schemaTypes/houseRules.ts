import {defineType, defineField} from 'sanity'

export const houseRules = defineType({
  name: 'houseRules',
  title: 'House rules',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'checkInFrom', type: 'string', description: 'e.g. 14:00'}),
    defineField({name: 'checkOutBy', type: 'string', description: 'e.g. 11:00'}),
    defineField({name: 'quietHours', type: 'string', description: 'e.g. 22:00 to 07:00'}),
    defineField({name: 'smokingAllowed', type: 'boolean', initialValue: false}),
    defineField({name: 'partiesAllowed', type: 'boolean', initialValue: false}),
    defineField({name: 'rules', type: 'array', of: [{type: 'string'}]}),
  ],
  preview: {select: {title: 'name'}},
})
