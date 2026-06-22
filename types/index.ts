// types/index.ts
// Central type definitions for the entire Zaf app

export type UserRole = 'provider' | 'needer'

export type Category =
  | 'Mechanic'
  | 'Hair Braider'
  | 'Plumber'
  | 'Electrician'
  | 'Cleaner'
  | 'Tutor'
  | 'Other'

export interface Profile {
  id: string
  role: UserRole
  full_name: string
  phone: string
  avatar_url: string | null
  created_at: string
}

export interface Listing {
  id: string
  provider_id: string
  category: Category
  title: string
  description: string
  price: number
  price_unit: string   // e.g. "per day", "per job"
  phone: string
  lat: number
  lng: number
  is_active: boolean
  created_at: string
  // joined from profiles table
  provider?: Profile
  distance_km?: number
}

export interface FilterState {
  category: Category | null
  maxDistance: number   // km
  maxPrice: number | null
}
