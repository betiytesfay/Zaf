// components/ProviderCard.tsx
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Listing } from '../../types'
import { CATEGORIES } from '../constants'

interface Props {
  listing: Listing
  onPress: () => void
}

export default function ProviderCard({ listing, onPress }: Props) {
  const iconName = CATEGORIES.find((c) => c.label === listing.category)?.icon ?? 'construct-outline'

  return (
    <TouchableOpacity style={s.card} onPress={onPress} activeOpacity={0.85}>
      <View style={s.top}>
        <View style={s.iconBox}>
          <Ionicons name={iconName as any} size={20} color="#4F46E5" />
        </View>
        <View style={s.mid}>
          <Text style={s.title} numberOfLines={1}>{listing.title}</Text>
          <Text style={s.category}>{listing.category}</Text>
        </View>
        <View style={s.priceBox}>
          <Text style={s.price}>{listing.price} ETB</Text>
          <Text style={s.priceUnit}>{listing.price_unit}</Text>
        </View>
      </View>

      <View style={s.bottom}>
        {listing.distance_km !== undefined && (
          <View style={s.distRow}>
            <Ionicons name="location-outline" size={12} color="#6B7280" style={{ marginRight: 3 }} />
            <Text style={s.distance}>{listing.distance_km.toFixed(1)} km away</Text>
          </View>
        )}
        <View style={s.tapRow}>
          <Text style={s.callHint}>View details</Text>
          <Ionicons name="chevron-forward" size={13} color="#4F46E5" />
        </View>
      </View>
    </TouchableOpacity>
  )
}

const s = StyleSheet.create({
  card: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  top: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mid: { flex: 1 },
  title: { fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
  category: { fontSize: 12, color: '#6B7280', marginTop: 1 },
  priceBox: { alignItems: 'flex-end' },
  price: { fontSize: 14, fontWeight: '700', color: '#1A1A1A' },
  priceUnit: { fontSize: 11, color: '#6B7280' },
  bottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  distRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distance: { fontSize: 12, color: '#6B7280' },
  tapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  callHint: { fontSize: 12, fontWeight: '600', color: '#4F46E5' },
})