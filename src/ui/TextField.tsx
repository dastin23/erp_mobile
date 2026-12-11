import {
  Text,
  TextInput,
  View,
  type TextInputChange,
  type TextInputEdit,
} from 'nitro-ui-renderer'
import { colors, fontSize, radius, spacing } from '../theme/tokens'

export type TextFieldProps = {
  label: string
  placeholder: string
  helper?: string
  error?: string
  defaultValue?: string
  onTextChanged?: (text: string) => void
  onBeforeTextChange?: (edit: TextInputEdit) => string
  onSelectionChanged?: (change: TextInputChange) => void
}

export function TextField({
  label,
  placeholder,
  helper,
  error,
  defaultValue,
  onTextChanged,
  onBeforeTextChange,
  onSelectionChanged,
}: TextFieldProps) {
  const hint = error ?? helper

  return (
    <View layout={{ marginBottom: spacing.lg }}>
      <Text
        fontSize={fontSize.caption}
        fontWeight="semibold"
        color={colors.textPrimary}
        layout={{ marginBottom: 6 }}
      >
        {label}
      </Text>

      <View
        layout={{ height: 52, paddingHorizontal: spacing.lg, justifyContent: 'center', borderWidth: 1 }}
        style={{
          background: colors.input,
          borderColor: error ? colors.danger : colors.border,
          cornerRadius: radius.md,
        }}
      >
        <TextInput
          defaultValue={defaultValue}
          placeholder={placeholder}
          layout={{ flex: 1 }}
          style={{ background: colors.transparent }}
          onTextChanged={(change) => onTextChanged?.(change.text)}
          onBeforeTextChange={onBeforeTextChange}
          onSelectionChanged={onSelectionChanged}
        />
      </View>

      {hint !== undefined && (
        <Text
          fontSize={12}
          color={error ? colors.danger : colors.textSecondary}
          layout={{ marginTop: 6 }}
        >
          {hint}
        </Text>
      )}
    </View>
  )
}
