// app/(provider)/create-listing.tsx
// Provider fills in their service info + grabs their GPS location

import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, Alert, ActivityIndicator, Platform,
  KeyboardAvoidingView,
} from 'react-native'
import { useState } from 'react'
import { useRouter } from 'expo-router'
import { z } from 'zod'
import { supabase } from '../../lib/supabase'
import { getCurrentLocation } from '../../lib/location'
import { useAuthStore } from '../../store/authStore'
import { CATEGORIES, PRICE_UNITS } from '../constants'
import { Category } from '../../types'

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().min(1, 'Please pick a category'),
  price: z.string().regex(/^\d+$/, 'Price must be a number'),
  price_unit: z.string().min(1),
  phone: z.string().min(7, 'Enter a valid phone number'),
})

export default function CreateListingScreen() {
  const router = useRouter()
  const { profile } = useAuthStore()

  const [title, setTitle] = useState('')
  const [description, setDesc] = useState('')
  const [category, setCategory] = useState<Category | ''>('')
  const [price, setPrice] = useState('')
  const [priceUnit, setPriceUnit] = useState(PRICE_UNITS[0])
  const [phone, setPhone] = useState(profile?.phone || '')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  async function handleCreate() {
    setErrors({})
    const parsed = schema.safeParse({ title, description, category, price, price_unit: priceUnit, phone })
    if (!parsed.success) {
      const errs: Record<string, string> = {}
      if (parsed.error?.issues) {
        parsed.error.issues.forEach((e) => { errs[e.path[0]] = e.message })
      }
      setErrors(errs)

      return
    }

    setLoading(true)
    try {
      const coords = await getCurrentLocation()
      if (!coords) {
        Alert.alert('Location needed', 'Please allow location access so customers can find you.')
        setLoading(false)
        return
      }

      const { error } = await supabase.from('listings').insert({
        provider_id: profile!.id,
        title,
        description,
        category,
        price: Number(price),
        price_unit: priceUnit,
        phone,
        lat: coords.lat,
        lng: coords.lng,
        is_active: true,
      })
      if (error) throw error
      Alert.alert('Listing created! 🎉', 'Customers near you can now find you.', [
        { text: 'OK', onPress: () => router.back() },
      ])
    } catch (e: any) {
      Alert.alert('Error', e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={s.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <Text style={s.title}>New listing</Text>
        <Text style={s.subtitle}>Tell customers what you offer.</Text>

        <Field label="Service title" error={errors.title}>
          <TextInput style={s.input} placeholder="e.g. Car oil change at your location"
            value={title} onChangeText={setTitle} />
        </Field>

        <Field label="Category" error={errors.category}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={s.chips}>
              {CATEGORIES.map((c) => (
                <TouchableOpacity
                  key={c.label}
                  style={[s.chip, category === c.label && s.chipActive]}
                  onPress={() => setCategory(c.label)}
                >
                  <Text style={s.chipText}>{c.emoji} {c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </Field>

        <Field label="Description" error={errors.description}>
          <TextInput style={[s.input, s.textArea]} placeholder="What exactly do you offer? Tools included? Travel included?"
            value={description} onChangeText={setDesc} multiline numberOfLines={4} />
        </Field>

        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <Field label="Price (ETB)" error={errors.price}>
              <TextInput style={s.input} placeholder="0"
                keyboardType="numeric" value={price} onChangeText={setPrice} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Per" error={undefined}>
              <View style={s.chips}>
                {PRICE_UNITS.map((u) => (
                  <TouchableOpacity
                    key={u}
                    style={[s.chip, priceUnit === u && s.chipActive]}
                    onPress={() => setPriceUnit(u)}
                  >
                    <Text style={s.chipText}>{u}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Field>
          </View>
        </View>

        <Field label="Phone number" error={errors.phone}>
          <TextInput style={s.input} placeholder="+251 9xx xxx xxx"
            keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
        </Field>

        <Text style={s.locationNote}>📍 Your current GPS location will be saved when you create this listing.</Text>

        <TouchableOpacity style={s.btn} onPress={handleCreate} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={s.btnText}>Create listing</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6 }}>{label}</Text>
      {children}
      {error && <Text style={{ fontSize: 12, color: '#C0392B', marginTop: 4 }}>{error}</Text>}
    </View>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  scroll: { padding: 24, paddingBottom: 60 },
  title: { fontSize: 26, fontWeight: '800', color: '#1A1A1A', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#888', marginBottom: 28 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E0DED8', borderRadius: 12, padding: 14, fontSize: 15, color: '#1A1A1A' },
  textArea: { height: 110, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14, borderWidth: 1, borderColor: '#E0DED8', backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#1A1A1A', borderColor: '#1A1A1A' },
  chipText: { fontSize: 13, color: '#333' },
  row: { flexDirection: 'row', gap: 12 },
  locationNote: { fontSize: 12, color: '#888', marginBottom: 24, lineHeight: 18 },
  btn: { backgroundColor: '#1A1A1A', borderRadius: 12, padding: 16, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
})
