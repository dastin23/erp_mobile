import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { id, type MessageKey } from './messages/id'
import { en } from './messages/en'

export type Locale = 'id' | 'en'
export type { MessageKey }

const messages: Record<Locale, Record<MessageKey, string>> = { id, en }

type I18nValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: MessageKey) => string
}

const I18nContext = createContext<I18nValue | null>(null)

export function I18nProvider({
  children,
  initialLocale = 'id',
}: {
  children: ReactNode
  initialLocale?: Locale
}) {
  const [locale, setLocale] = useState<Locale>(initialLocale)

  const t = useCallback((key: MessageKey) => messages[locale][key], [locale])
  const value = useMemo(() => ({ locale, setLocale, t }), [locale, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (value === null) {
    throw new Error('useI18n must be used inside an I18nProvider')
  }
  return value
}
