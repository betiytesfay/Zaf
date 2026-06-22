
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, ActivityIndicator, Alert,
} from 'react-native'
import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../store/authStore'
import { useRouter } from 'expo-router'
import { UserRole } from '../../types'

const ROLES: { role: UserRole; emoji: string; title: string; subtitle: string }[] = [
  {
    role: 'provider',
    emoji: '🔧',
    title: 'I offer services',
    subtitle: 'Create a listing and get found by customers near you',
  },
  {
    role: 'needer',
    emoji: '🔍',
    title: 'I need a service',
    subtitle: 'Browse and call service providers in your area',
  },
]

export default function RoleSelectScreen() {
  const [selected, setSelected] = useState<UserRole | null>(null)
  const [loading, setLoading] = useState(false)
  const { session, fetchProfile } = useAuthStore()
  const router = useRouter()

  async function handleContinue() {
    if (!selected || !session) return
    setLoading(true)
    try {
      const { error } = await supabase.from('profiles').insert({
        id: session.user.id,
        role: selected,
        full_name: '',
        phone: '',
        avatar_url: null,
      })
      if (error) throw error

    } catch (e: any) {
      Alert.alert('Error', e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={s.container}>
      <Text style={s.title}>How will you use Zaf?</Text>
      <Text style={s.subtitle}>You can always update this later.</Text>

      <View style={s.cards}>
        {ROLES.map((r) => (
          <TouchableOpacity
            key={r.role}
            style={[s.card, selected === r.role && s.cardActive]}
            onPress={() => setSelected(r.role)}
          >
            <Text style={s.emoji}>{r.emoji}</Text>
            <Text style={s.cardTitle}>{r.title}</Text>
            <Text style={s.cardSub}>{r.subtitle}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[s.btn, !selected && s.btnDisabled]}
        onPress={handleContinue}
        disabled={!selected || loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={s.btnText}>Continue</Text>
        }
      </TouchableOpacity>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8', padding: 28, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: '#1A1A1A', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#888', marginBottom: 40 },
  cards: { gap: 16, marginBottom: 40 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 24, borderWidth: 2, borderColor: '#E0DED8' },
  cardActive: { borderColor: '#1A1A1A', backgroundColor: '#F5F4F0' },
  emoji: { fontSize: 36, marginBottom: 12 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A1A', marginBottom: 6 },
  cardSub: { fontSize: 14, color: '#666', lineHeight: 20 },
  btn: { backgroundColor: '#1A1A1A', borderRadius: 12, padding: 16, alignItems: 'center' },
  btnDisabled: { backgroundColor: '#CCC' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
})
