// app/(provider)/edit-listing.tsx
// Provider edits an existing listing (prefilled form)

import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, Alert, ActivityIndicator,
} from 'react-native'
import { useEffect, useState } from 'react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { z } from 'zod'
import { supabase } from '../../lib/supabase'
import { getCurrentLocation } from '../../lib/location'
import { CATEGORIES, PRICE_UNITS } from '../constants'
import { Category, Listing } from '../../types'

const schema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  category: z.string().min(1),
  price: z.string().regex(/^\d+$/),
  phone: z.string().min(7),
})

export default function EditListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()

  const [title, setTitle] = useState('')
  const [description, setDesc] = useState('')
  const [category, setCategory] = useState<Category | ''>('')
  const [price, setPrice] = useState('')
  const [priceUnit, setPriceUnit] = useState(PRICE_UNITS[0])
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    supabase.from('listings').select('*').eq('id', id).single().then(({ data }) => {
      if (data) {
        const l = data as Listing
        setTitle(l.title)
        setDesc(l.description)
        setCategory(l.category)
        setPrice(String(l.price))
        setPriceUnit(l.price_unit)
        setPhone(l.phone)
      }
      setFetching(false)
    })
  }, [id])

  async function handleSave() {
    setErrors({})
    const parsed = schema.safeParse({ title, description, category, price, phone })
    if (!parsed.success) {
      const errs: Record<string, string> = {}
      parsed.error.errors.forEach((e) => { errs[e.path[0]] = e.message })
      setErrors(errs)
      return
    }
    setLoading(true)
    try {
      // Optionally refresh location
      const coords = await getCurrentLocation()
      const update: Partial<Listing> = {
        title, description, category: category as Category,
        price: Number(price), price_unit: priceUnit, phone,
      }
      if (coords) { update.lat = coords.lat; update.lng = coords.lng }

      const { error } = await supabase.from('listings').update(update).eq('id', id)
      if (error) throw error
      Alert.alert('Saved!', '', [{ text: 'OK', onPress: () => router.back() }])
    } catch (e: any) {
      Alert.alert('Error', e.message)
    } finally {
      setLoading(false)
    }
  }

  if (fetching) return <ActivityIndicator style={{ flex: 1 }} />

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <Text style={s.title}>Edit listing</Text>

        {/* Same fields as create — reuse the same pattern */}
        <Label>Title</Label>
        <TextInput style={s.input} value={title} onChangeText={setTitle} />
        {errors.title && <Err msg={errors.title} />}

        <Label>Category</Label>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={s.chips}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c.label}
                style={[s.chip, category === c.label && s.chipActive]}
                onPress={() => setCategory(c.label)}
              >
                <Text style={s.chipText}>{c.icon} {c.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <Label>Description</Label>
        <TextInput style={[s.input, s.textArea]} value={description}
          onChangeText={setDesc} multiline numberOfLines={4} />
        {errors.description && <Err msg={errors.description} />}

        <Label>Price (ETB)</Label>
        <TextInput style={s.input} value={price} onChangeText={setPrice} keyboardType="numeric" />
        {errors.price && <Err msg={errors.price} />}

        <Label>Price unit</Label>
        <View style={s.chips}>
          {PRICE_UNITS.map((u) => (
            <TouchableOpacity key={u} style={[s.chip, priceUnit === u && s.chipActive]} onPress={() => setPriceUnit(u)}>
              <Text style={s.chipText}>{u}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Label>Phone</Label>
        <TextInput style={s.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        {errors.phone && <Err msg={errors.phone} />}

        <TouchableOpacity style={s.btn} onPress={handleSave} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={s.btnText}>Save changes</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const Label = ({ children }: { children: string }) => (
  <Text style={{ fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6, marginTop: 16 }}>{children}</Text>
)
const Err = ({ msg }: { msg: string }) => (
  <Text style={{ fontSize: 12, color: '#C0392B', marginTop: 4 }}>{msg}</Text>
)

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  scroll: { padding: 24, paddingBottom: 60 },
  title: { fontSize: 26, fontWeight: '800', color: '#1A1A1A', marginBottom: 24 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E0DED8', borderRadius: 12, padding: 14, fontSize: 15 },
  textArea: { height: 110, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14, borderWidth: 1, borderColor: '#E0DED8', backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#1A1A1A', borderColor: '#1A1A1A' },
  chipText: { fontSize: 13, color: '#333' },
  btn: { backgroundColor: '#1A1A1A', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 32 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
})
