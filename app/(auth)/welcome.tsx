import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, KeyboardAvoidingView,
  Platform, Keyboard, TouchableWithoutFeedback,
  Image
} from 'react-native'
import { useState } from 'react'
import { TextInput } from 'react-native'
import { supabase } from '../../lib/supabase'

export default function WelcomeScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)

  async function handleSubmit() {
    if (!email || !password) {
      Alert.alert('Please fill in both fields')
      return
    }
    setLoading(true)
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        Alert.alert('Check your email', 'We sent you a confirmation link.')
      }
    } catch (e: any) {
      Alert.alert('Error', e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={s.container}

    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={s.inner}>
          <View style={s.header}>
            <View style={s.logoContainer}>
              <Text style={s.logo}>Zaf</Text>
              <View style={s.logoAccent} />
            </View>
            <Text style={s.tagline}>Connect with trusted service providers</Text>
          </View>

          <View style={s.form}>
            <View style={s.inputGroup}>
              <Text style={s.label}>Email</Text>
              <TextInput
                style={s.input}
                placeholder="you@email.com"
                placeholderTextColor="#A0A0A0"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>Password</Text>
              <TextInput
                style={s.input}
                placeholder="••••••••"
                placeholderTextColor="#A0A0A0"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <TouchableOpacity
              style={[s.btn, loading && s.btnDisabled]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={s.btnText}>{isLogin ? 'Log In' : 'Create Account'}</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setIsLogin(!isLogin)}
              style={s.toggle}
              activeOpacity={0.7}
            >
              <Text style={s.toggleText}>
                {isLogin ? "Don't have an account?" : "Already have an account?"}
              </Text>
              <Text style={s.toggleLink}>
                {isLogin ? ' Sign Up' : ' Log In'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={s.footer}>
            <Text style={s.footerText}>By continuing, you agree to our</Text>
            <View style={s.footerLinks}>
              <Text style={s.footerLink}>Terms</Text>
              <Text style={s.footerDot}>•</Text>
              <Text style={s.footerLink}>Privacy Policy</Text>
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView >
  )
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  inner: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  logo: {
    fontSize: 48,
    fontWeight: '800',
    color: '#1A1A1A',
    letterSpacing: -1.5,
  },
  logoAccent: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4F46E5',
    marginLeft: 2,
    marginBottom: 10,
  },
  tagline: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    fontWeight: '400',
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: '#1A1A1A',
    transition: 'border-color 0.2s',
  },
  btn: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  btnDisabled: {
    opacity: 0.7,
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  toggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    paddingVertical: 8,
  },
  toggleText: {
    color: '#6B7280',
    fontSize: 15,
  },
  toggleLink: {
    color: '#4F46E5',
    fontSize: 15,
    fontWeight: '700',
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
  },
  footerText: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  footerLinks: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  footerLink: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '500',
  },
  footerDot: {
    color: '#D1D5DB',
    fontSize: 13,
  },
})