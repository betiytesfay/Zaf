// app/(provider)/dashboard.tsx
// Provider home — shows their active listings with edit/toggle controls

import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, FlatList, Alert, ActivityIndicator,
} from 'react-native'
import { useEffect, useState } from 'react'
import { useRouter } from 'expo-router'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../store/authStore'
import { Listing } from '../../types'
import { CATEGORIES } from '../constants'

export default function ProviderDashboard() {
  const router = useRouter()
  const { profile, signOut } = useAuthStore()
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchListings() }, [])

  async function fetchListings() {
    setLoading(true)
    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .eq('provider_id', profile?.id)
      .order('created_at', { ascending: false })
    if (!error) setListings(data as Listing[])
    setLoading(false)
  }

  async function toggleListing(id: string, current: boolean) {
    await supabase.from('listings').update({ is_active: !current }).eq('id', id)
    setListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, is_active: !current } : l))
    )
  }

  async function deleteListing(id: string) {
    Alert.alert('Delete listing', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await supabase.from('listings').delete().eq('id', id)
          setListings((prev) => prev.filter((l) => l.id !== id))
        },
      },
    ])
  }

  const catEmoji = (cat: string) =>
    CATEGORIES.find((c) => c.label === cat)?.icon ?? '🛠️'

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <View>
          <Text style={s.greeting}>Hi, {profile?.full_name || 'Provider'} 👋</Text>
          <Text style={s.sub}>{listings.length} listing{listings.length !== 1 ? 's' : ''}</Text>
        </View>
        <TouchableOpacity onPress={signOut} style={s.logoutBtn}>
          <Text style={s.logoutText}>Log out</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={s.newBtn}
        onPress={() => router.push('/(provider)/create-listing')}
      >
        <Text style={s.newBtnText}>+ New listing</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} />
      ) : listings.length === 0 ? (
        <View style={s.empty}>
          <Text style={s.emptyEmoji}>📋</Text>
          <Text style={s.emptyTitle}>No listings yet</Text>
          <Text style={s.emptySub}>Create your first listing to get found by customers.</Text>
        </View>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(l) => l.id}
          contentContainerStyle={{ gap: 12, paddingBottom: 40 }}
          renderItem={({ item }) => (
            <View style={[s.card, !item.is_active && s.cardInactive]}>
              <View style={s.cardTop}>
                <Text style={s.cardEmoji}>{catEmoji(item.category)}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.cardTitle}>{item.title}</Text>
                  <Text style={s.cardCat}>{item.category}</Text>
                </View>
                <Text style={s.cardPrice}>
                  {item.price} ETB{'\n'}
                  <Text style={s.cardPriceUnit}>{item.price_unit}</Text>
                </Text>
              </View>
              <Text style={s.cardDesc} numberOfLines={2}>{item.description}</Text>
              <View style={s.cardActions}>
                <TouchableOpacity
                  style={s.actionBtn}
                  onPress={() => router.push(`/(provider)/edit-listing?id=${item.id}`)}
                >
                  <Text style={s.actionText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.actionBtn, item.is_active ? s.actionDeactivate : s.actionActivate]}
                  onPress={() => toggleListing(item.id, item.is_active)}
                >
                  <Text style={s.actionText}>{item.is_active ? 'Deactivate' : 'Activate'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.actionBtn, s.actionDelete]}
                  onPress={() => deleteListing(item.id)}
                >
                  <Text style={[s.actionText, { color: '#C0392B' }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8', paddingHorizontal: 20, paddingTop: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 22, fontWeight: '800', color: '#1A1A1A' },
  sub: { fontSize: 13, color: '#888', marginTop: 2 },
  logoutBtn: { padding: 8 },
  logoutText: { fontSize: 14, color: '#888' },
  newBtn: { backgroundColor: '#1A1A1A', borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 20 },
  newBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#1A1A1A' },
  emptySub: { fontSize: 14, color: '#888', textAlign: 'center', marginTop: 8 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#E0DED8' },
  cardInactive: { opacity: 0.55 },
  cardTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginBottom: 8 },
  cardEmoji: { fontSize: 28 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
  cardCat: { fontSize: 13, color: '#888' },
  cardPrice: { fontSize: 15, fontWeight: '700', color: '#1A1A1A', textAlign: 'right' },
  cardPriceUnit: { fontSize: 12, fontWeight: '400', color: '#888' },
  cardDesc: { fontSize: 13, color: '#555', lineHeight: 18, marginBottom: 12 },
  cardActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { borderRadius: 8, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: '#F0EEE8' },
  actionDeactivate: { backgroundColor: '#FFF0E0' },
  actionActivate: { backgroundColor: '#E8F5E9' },
  actionDelete: { backgroundColor: '#FEE8E8' },
  actionText: { fontSize: 13, fontWeight: '600', color: '#333' },
})
