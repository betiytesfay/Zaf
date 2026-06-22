// lib/location.ts
// Handles requesting location permission and getting current coords

import * as ExpoLocation from 'expo-location'

export interface Coords {
  lat: number
  lng: number
}

export async function getCurrentLocation(): Promise<Coords | null> {
  const { status } = await ExpoLocation.requestForegroundPermissionsAsync()
  if (status !== 'granted') return null

  const loc = await ExpoLocation.getCurrentPositionAsync({
    accuracy: ExpoLocation.Accuracy.Balanced,
  })

  return {
    lat: loc.coords.latitude,
    lng: loc.coords.longitude,
  }
}

// Rough distance in km between two coords (Haversine)
export function distanceKm(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
