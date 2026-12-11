import { useMemo, useRef } from 'react'
import type { TextInputChange, TextInputEdit } from 'nitro-ui-renderer'
import { maskPasswordEdit, type TextSelection } from '../../lib/passwordMask'
import { TextField } from '../../ui/TextField'

export type PasswordFieldProps = {
  label: string
  placeholder: string
  helper?: string
  error?: string
  onChange: (password: string) => void
}

/**
 * Masked password input.
 *
 * The native field only ever contains bullets. The real password is rebuilt
 * from each native edit proposal and kept in a ref, so re-renders never send
 * the plain text to the native side.
 */
export function PasswordField({
  label,
  placeholder,
  helper,
  error,
  onChange,
}: PasswordFieldProps) {
  const passwordRef = useRef('')
  const displayRef = useRef('')
  const selectionRef = useRef<TextSelection>({ start: 0, end: 0 })

  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const handleBeforeChange = useMemo(
    () => (edit: TextInputEdit) => {
      const next = maskPasswordEdit(
        displayRef.current,
        passwordRef.current,
        selectionRef.current,
        edit.proposedText,
      )
      passwordRef.current = next.password
      displayRef.current = next.display
      selectionRef.current = next.selection
      onChangeRef.current(next.password)
      return next.display
    },
    [],
  )

  const handleSelectionChanged = useMemo(
    () => (change: TextInputChange) => {
      const range = change.selectedTextRange
      if (range !== undefined) {
        selectionRef.current = { start: range.start, end: range.end }
      }
    },
    [],
  )

  return (
    <TextField
      label={label}
      placeholder={placeholder}
      helper={helper}
      error={error}
      defaultValue=""
      onBeforeTextChange={handleBeforeChange}
      onSelectionChanged={handleSelectionChanged}
    />
  )
}
