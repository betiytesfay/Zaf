import {
  View, Text, TextInput, StyleSheet, SafeAreaView,
  FlatList, ActivityIndicator, TouchableOpacity,
  RefreshControl, Platform, KeyboardAvoidingView, StatusBar
} from 'react-native'
import { useState, useEffect } from 'react'
import { useRouter } from 'expo-router'
import { useProviders } from '../../hooks/useProviders'
import { getCurrentLocation, Coords } from '../../lib/location'
import { useAuthStore } from '../../store/authStore'
import ProviderCard from '../components/ProviderCard'
import CategoryFilter from '../components/CategoryFilter'
import { DEFAULT_FILTER } from '../constants'
import { Category, FilterState } from '../../types'

export default function BrowseScreen() {
  const router = useRouter()
  const { profile, signOut } = useAuthStore()
  const [coords, setCoords] = useState<Coords | null>(null)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER)

  const { data, isLoading, refetch, isRefetching } = useProviders(coords, filters)

  useEffect(() => {
    getCurrentLocation().then(setCoords)
  }, [])

  const displayed = (data ?? []).filter((l) =>
    search === '' ||
    l.title.toLowerCase().includes(search.toLowerCase()) ||
    l.description.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <SafeAreaView style={s.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={s.container}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 10}
      >
        {/* Header */}
        <View style={s.header}>
          <View>
            <View style={s.logoContainer}>
              <Text style={s.logo}>Zaf</Text>
              <View style={s.logoAccent} />
            </View>
            <Text style={s.locationText}>
              {coords ? '📍 Location active' : '📍 Getting location…'}
            </Text>
          </View>
          <TouchableOpacity onPress={signOut} style={s.logoutBtn} activeOpacity={0.7}>
            <Text style={s.logoutText}>Log out</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={s.searchRow}>
          <TextInput
            style={s.searchInput}
            placeholder="Search services…"
            placeholderTextColor="#A0A0A0"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Category chips */}
        <CategoryFilter
          selected={filters.category}
          onSelect={(cat: Category | null) => setFilters((f) => ({ ...f, category: cat }))}
        />

        {/* Distance filter */}
        <View style={s.distanceRow}>
          <Text style={s.distanceLabel}>Within</Text>
          {[5, 10, 20, 50].map((km) => (
            <TouchableOpacity
              key={km}
              style={[s.distChip, filters.maxDistance === km && s.distChipActive]}
              onPress={() => setFilters((f) => ({ ...f, maxDistance: km }))}
              activeOpacity={0.8}
            >
              <Text style={[s.distChipText, filters.maxDistance === km && s.distChipTextActive]}>
                {km} km
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Results */}
        {isLoading ? (
          <ActivityIndicator style={{ marginTop: 60 }} size="large" color="#4F46E5" />
        ) : (
          <FlatList
            data={displayed}
            keyExtractor={(l) => l.id}
            contentContainerStyle={s.list}
            refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#4F46E5" />}
            ListEmptyComponent={
              <View style={s.empty}>
                <Text style={s.emptyEmoji}>🔍</Text>
                <Text style={s.emptyTitle}>No providers found</Text>
                <Text style={s.emptySub}>Try a different category or increase the distance.</Text>
              </View>
            }
            renderItem={({ item }) => (
              <ProviderCard
                listing={item}
                onPress={() => router.push(`/(needer)/provider-detail?id=${item.id}`)}
              />
            )}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',

  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 20,
    paddingBottom: 12,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1A1A1A',
    letterSpacing: -1,
  },
  logoAccent: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4F46E5',
    marginLeft: 2,
    marginBottom: 8,
  },
  locationText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  logoutBtn: {
    padding: 8,
  },
  logoutText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  searchRow: {
    paddingHorizontal: 28,
    marginBottom: 12,
  },
  searchInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#1A1A1A',
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 28,
    marginBottom: 14,
  },
  distanceLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  distChip: {
    borderRadius: 16,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  distChipActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  distChipText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  distChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: 28,
    gap: 12,
    paddingBottom: 40,
  },
  empty: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  emptySub: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },
})