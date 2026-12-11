import { Text, View } from 'nitro-ui-renderer'
import { colors, fontSize, radius, spacing } from '../theme/tokens'
import { Pressable } from './Pressable'

export type ToggleProps = {
  label: string
  value: boolean
  onChange: (value: boolean) => void
}

/** A small switch with a >= 44 pt touch target. */
export function Toggle({ label, value, onChange }: ToggleProps) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      layout={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 8 }}
    >
      <View
        layout={{
          width: 44,
          height: 26,
          padding: 3,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: value ? 'flex-end' : 'flex-start',
        }}
        style={{
          background: value ? colors.accent : colors.borderStrong,
          cornerRadius: radius.pill,
        }}
      >
        <View
          layout={{ width: 20, height: 20 }}
          style={{ background: colors.surface, cornerRadius: radius.pill }}
        />
      </View>
      <Text fontSize={fontSize.caption} color={colors.textSecondary}>
        {label}
      </Text>
    </Pressable>
  )
}
