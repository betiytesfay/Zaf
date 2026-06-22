
import { Category } from '../../types'

export const CATEGORIES: { label: Category; icon: string }[] = [
  { label: 'Mechanic', icon: 'construct-outline' },
  { label: 'Hair Braider', icon: 'cut-outline' },
  { label: 'Plumber', icon: 'water-outline' },
  { label: 'Electrician', icon: 'flash-outline' },
  { label: 'Cleaner', icon: 'sparkles-outline' },
  { label: 'Tutor', icon: 'book-outline' },
  { label: 'Other', icon: 'ellipsis-horizontal-outline' },
]

export const PRICE_UNITS = ['per job', 'per day', 'per hour']

export const MAX_DISTANCE_KM = 50

export const DEFAULT_FILTER = {
  category: null,
  maxDistance: 20,
  maxPrice: null,
}