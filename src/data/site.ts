import type { Content } from './content'

export const site = {
  name: 'Luciano Painting Services',
  legalName: 'Luciano Painting Services LLC',
}

export const phoneLink = (phone: string) => `tel:+1${phone.replace(/\D/g, '')}`

export const placeOf = ({ city, state }: Content['business']['contacts']) => [city, state].filter(Boolean).join(', ')
