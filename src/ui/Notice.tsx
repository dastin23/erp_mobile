import { Text, View } from 'nitro-ui-renderer'
import { colors, fontSize, radius, spacing } from '../theme/tokens'

export type NoticeProps = {
  tone: 'info' | 'danger' | 'success'
  text: string
}

const toneStyles = {
  info: { background: colors.infoBg, color: colors.info },
  danger: { background: colors.dangerBg, color: colors.danger },
  success: { background: colors.successBg, color: colors.success },
} as const

export function Notice({ tone, text }: NoticeProps) {
  const palette = toneStyles[tone]
  return (
    <View
      layout={{ marginBottom: spacing.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.md }}
      style={{ background: palette.background, cornerRadius: radius.md }}
    >
      <Text fontSize={12} color={palette.color}>
        {text}
      </Text>
    </View>
  )
}
