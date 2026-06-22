// hooks/useProviders.ts
// Fetches listings from Supabase filtered by category + distance

import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { distanceKm } from '../lib/location'
import { FilterState, Listing } from '../types'
import { Coords } from '../lib/location'

export function useProviders(coords: Coords | null, filters: FilterState) {
  return useQuery({
    queryKey: ['providers', coords, filters],
    queryFn: async () => {
      let query = supabase
        .from('listings')
        .select('*, provider:profiles(*)')
        .eq('is_active', true)

      if (filters.category) {
        query = query.eq('category', filters.category)
      }

      if (filters.maxPrice !== null) {
        query = query.lte('price', filters.maxPrice)
      }

      const { data, error } = await query.order('created_at', { ascending: false })
      if (error) throw error

      // Client-side distance filter (upgrade to PostGIS later)
      let listings = (data as Listing[])
      if (coords) {
        listings = listings
          .map((l) => ({
            ...l,
            distance_km: distanceKm(coords.lat, coords.lng, l.lat, l.lng),
          }))
          .filter((l) => l.distance_km! <= filters.maxDistance)
          .sort((a, b) => a.distance_km! - b.distance_km!)
      }

      return listings
    },
    enabled: true,
    staleTime: 1000 * 60 * 2, // 2 min cache
  })
}
