// components/CategoryFilter.tsx
import { Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { CATEGORIES } from '../constants'
import { Category } from '../../types'

interface Props {
  selected: Category | null
  onSelect: (cat: Category | null) => void
}

export default function CategoryFilter({ selected, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={s.scroll}
      contentContainerStyle={s.row}
    >
      <TouchableOpacity
        style={[s.chip, selected === null && s.chipActive]}
        onPress={() => onSelect(null)}
        activeOpacity={0.8}
      >
        <Ionicons
          name="apps-outline"
          size={14}
          color={selected === null ? '#FFFFFF' : '#374151'}
          style={s.icon}
        />
        <Text style={[s.chipText, selected === null && s.chipTextActive]}>All</Text>
      </TouchableOpacity>

      {CATEGORIES.map((c) => {
        const isActive = selected === c.label
        return (
          <TouchableOpacity
            key={c.label}
            style={[s.chip, isActive && s.chipActive]}
            onPress={() => onSelect(c.label)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={c.icon as any}
              size={14}
              color={isActive ? '#FFFFFF' : '#374151'}
              style={s.icon}
            />
            <Text style={[s.chipText, isActive && s.chipTextActive]}>{c.label}</Text>
          </TouchableOpacity>
        )
      })}
    </ScrollView>
  )
}

const s = StyleSheet.create({
  scroll: {
    flexGrow: 0,
    flexShrink: 0,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    paddingHorizontal: 28,
    paddingVertical: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  icon: {
    marginRight: 5,
  },
  chipText: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
})