import {defineType, defineField} from 'sanity'

const AMENITIES = [
  'wifi', 'pool', 'ac', 'generator', 'security', 'parking', 'kitchen',
  'gym', 'breakfast', 'oceanView', 'mountainView', 'bbq', 'workspace', 'beachAccess',
]

export const stay = defineType({
  name: 'stay',
  title: 'Stay',
  type: 'document',
  groups: [
    {name: 'basics', title: 'Basics', default: true},
    {name: 'pricing', title: 'Pricing'},
    {name: 'capacity', title: 'Capacity & filters'},
    {name: 'content', title: 'Descriptive text'},
    {name: 'media', title: 'Photos'},
    {name: 'links', title: 'Host & policies'},
  ],
  fields: [
    defineField({name: 'title', type: 'string', group: 'basics', validation: (r) => r.required()}),
    defineField({name: 'slug', type: 'slug', group: 'basics', options: {source: 'title'}}),
    defineField({
      name: 'type',
      type: 'string',
      group: 'basics',
      options: {list: ['cabin', 'beach', 'city', 'villa']},
      validation: (r) => r.required(),
    }),
    defineField({name: 'featured', type: 'boolean', group: 'basics', initialValue: false}),
    defineField({name: 'city', type: 'string', group: 'basics'}),
    defineField({name: 'state', type: 'string', group: 'basics'}),
    defineField({name: 'location', type: 'geopoint', group: 'basics'}),

    defineField({
      name: 'pricePerNight',
      type: 'number',
      group: 'pricing',
      validation: (r) => r.required().min(0),
    }),
    defineField({
      name: 'currency',
      type: 'string',
      group: 'pricing',
      options: {list: ['NGN']},
      initialValue: 'NGN',
    }),
    defineField({name: 'cleaningFee', type: 'number', group: 'pricing'}),
    defineField({name: 'securityDeposit', type: 'number', group: 'pricing'}),
    defineField({name: 'minNights', type: 'number', group: 'pricing', initialValue: 1}),

    defineField({name: 'maxGuests', type: 'number', group: 'capacity'}),
    defineField({name: 'bedrooms', type: 'number', group: 'capacity'}),
    defineField({name: 'beds', type: 'number', group: 'capacity'}),
    defineField({name: 'bathrooms', type: 'number', group: 'capacity'}),
    defineField({name: 'petsAllowed', type: 'boolean', group: 'capacity', initialValue: false}),
    defineField({name: 'instantBook', type: 'boolean', group: 'capacity', initialValue: false}),
    defineField({
      name: 'amenities',
      type: 'array',
      group: 'capacity',
      of: [{type: 'string'}],
      options: {list: AMENITIES},
    }),
    defineField({
      name: 'blockedDates',
      type: 'array',
      group: 'capacity',
      of: [{type: 'dateRange'}],
    }),
    defineField({
      name: 'rating',
      type: 'number',
      group: 'capacity',
      description: 'Denormalised average. Update when reviews change.',
    }),
    defineField({name: 'reviewCount', type: 'number', group: 'capacity'}),

    defineField({
      name: 'summary',
      type: 'text',
      group: 'content',
      rows: 3,
      validation: (r) => r.max(220),
    }),
    defineField({name: 'description', type: 'text', group: 'content', rows: 8}),
    defineField({name: 'neighbourhood', type: 'text', group: 'content', rows: 4}),
    defineField({name: 'vibes', type: 'array', group: 'content', of: [{type: 'string'}]}),

    defineField({name: 'photos', type: 'array', group: 'media', of: [{type: 'stayPhoto'}]}),

    defineField({name: 'host', type: 'reference', group: 'links', to: [{type: 'host'}]}),
    defineField({
      name: 'cancellationPolicy',
      type: 'reference',
      group: 'links',
      to: [{type: 'cancellationPolicy'}],
    }),
    defineField({
      name: 'houseRules',
      type: 'reference',
      group: 'links',
      to: [{type: 'houseRules'}],
    }),
  ],
  preview: {select: {title: 'title', subtitle: 'city'}},
})
