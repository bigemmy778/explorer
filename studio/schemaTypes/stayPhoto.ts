import {defineType, defineField} from 'sanity'

export const stayPhoto = defineType({
  name: 'stayPhoto',
  title: 'Stay photo',
  type: 'object',
  fields: [
    defineField({name: 'image', type: 'image', options: {hotspot: true}}),
    defineField({name: 'url', title: 'External URL (fallback)', type: 'url'}),
    defineField({name: 'alt', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'caption', type: 'string'}),
  ],
  preview: {select: {title: 'alt', media: 'image'}},
})
