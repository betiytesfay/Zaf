
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, ActivityIndicator, Linking, Alert,
  StatusBar, Platform
} from 'react-native'
import { useEffect, useState } from 'react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { supabase } from '../../lib/supabase'
import { Listing } from '../../types'
import { CATEGORIES } from '../constants'

export default function ProviderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('listings')
      .select('*, provider:profiles(*)')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        setListing(data as Listing)
        setLoading(false)
      })
  }, [id])

  async function handleCall() {
    if (!listing) return
    const tel = `tel:${listing.phone}`
    const supported = await Linking.canOpenURL(tel)
    if (supported) {
      Linking.openURL(tel)
    } else {
      Alert.alert('Cannot open dialer', `Please call manually: ${listing.phone}`)
    }
  }

  if (loading) return (
    <View style={s.loadingContainer}>
      <ActivityIndicator size="large" color="#4F46E5" />
    </View>
  )
  if (!listing) return null

  const emoji = CATEGORIES.find((c) => c.label === listing.category)?.icon ?? '🛠️'

  return (
    <SafeAreaView style={s.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >

        <TouchableOpacity style={s.back} onPress={() => router.back()} activeOpacity={0.7}>
          <Text style={s.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={s.hero}>
          <View style={s.heroIconContainer}>
            <Text style={s.heroEmoji}>{emoji}</Text>
          </View>
          <View style={s.heroContent}>
            <Text style={s.heroTitle}>{listing.title}</Text>
            <View style={s.categoryBadge}>
              <Text style={s.categoryBadgeText}>{listing.category}</Text>
            </View>
          </View>
        </View>

        <View style={s.priceCard}>
          <View style={s.priceHeader}>
            <Text style={s.priceLabel}>Price</Text>
            <View style={s.priceTag}>
              <Text style={s.price}>{listing.price}</Text>
              <Text style={s.priceUnit}>ETB</Text>
            </View>
          </View>
          <Text style={s.priceSubtext}>per {listing.price_unit}</Text>
        </View>

        <View style={s.section}>
          <Text style={s.sectionLabel}>About this service</Text>
          <Text style={s.description}>{listing.description}</Text>
        </View>

        {listing.provider && (
          <View style={s.section}>
            <Text style={s.sectionLabel}>Provider</Text>
            <View style={s.providerCard}>
              <View style={s.providerAvatar}>
                <Text style={s.providerAvatarText}>
                  {listing.provider.full_name?.charAt(0) || 'Z'}
                </Text>
              </View>
              <View>
                <Text style={s.providerName}>{listing.provider.full_name || 'Zaf provider'}</Text>
                <Text style={s.providerSubtext}>Service Provider</Text>
              </View>
            </View>
          </View>
        )}

        {/* Distance */}
        {listing.distance_km !== undefined && (
          <View style={s.distanceCard}>
            <Text style={s.distanceIcon}>📍</Text>
            <Text style={s.distanceText}>{listing.distance_km.toFixed(1)} km from you</Text>
          </View>
        )}

        {/* Notice */}
        <View style={s.notice}>
          <Text style={s.noticeIcon}>ℹ️</Text>
          <Text style={s.noticeText}>
            This is a one-day service. Call the provider to confirm availability and arrange the visit.
          </Text>
        </View>

        {/* Extra bottom padding for sticky footer */}
        <View style={s.bottomSpacer} />
      </ScrollView>

      {/* Call CTA — sticky at bottom */}
      <View style={s.footer}>
        <TouchableOpacity style={s.callBtn} onPress={handleCall} activeOpacity={0.8}>
          <Text style={s.callBtnIcon}>📞</Text>
          <Text style={s.callBtnText}>Call {listing.phone}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },
  back: {
    marginBottom: 16,
    paddingVertical: 4,
  },
  backText: {
    fontSize: 15,
    color: '#4F46E5',
    fontWeight: '600',
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  heroIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroEmoji: {
    fontSize: 32,
  },
  heroContent: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A1A',
    lineHeight: 28,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  categoryBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  categoryBadgeText: {
    fontSize: 12,
    color: '#4F46E5',
    fontWeight: '600',
  },
  priceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  priceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  priceTag: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  price: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  priceUnit: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  priceSubtext: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  providerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  providerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  providerAvatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4F46E5',
  },
  providerName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  providerSubtext: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  distanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  distanceIcon: {
    fontSize: 18,
  },
  distanceText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  notice: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#FEF3C7',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  noticeIcon: {
    fontSize: 18,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    color: '#92400E',
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 100,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  callBtn: {
    flexDirection: 'row',
    backgroundColor: '#4F46E5',
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  callBtnIcon: {
    fontSize: 18,
    color: '#FFFFFF',
  },
  callBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 17,
    letterSpacing: 0.5,
  },
})