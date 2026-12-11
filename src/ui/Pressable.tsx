import { useMemo, useRef, type ComponentProps } from 'react'
import { TapGestureRecognizer, View } from 'nitro-ui-renderer'

type ViewProps = ComponentProps<typeof View>

export type PressableProps = Omit<ViewProps, 'ref' | 'gestureRecognizers'> & {
  onPress: () => void
  disabled?: boolean
}

/**
 * A View with a tap recognizer. The callback is read through a ref so the
 * recognizer stays mounted while still calling the latest handler.
 */
export function Pressable({
  onPress,
  disabled = false,
  isUserInteractionEnabled,
  ...rest
}: PressableProps) {
  const onPressRef = useRef(onPress)
  onPressRef.current = onPress

  const disabledRef = useRef(disabled)
  disabledRef.current = disabled

  const tap = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = () => {
      if (!disabledRef.current) onPressRef.current()
    }
    return recognizer
  }, [])

  return (
    <View
      {...rest}
      isUserInteractionEnabled={isUserInteractionEnabled !== false && !disabled}
      gestureRecognizers={[tap]}
    />
  )
}
