import { useState } from 'react'
import {
  Image,
  Keyboard,
  ScrollView,
  ScrollViewContent,
  Text,
  View,
  useKeyboardInset,
  useSafeAreaInsets,
} from 'nitro-ui-renderer'
import brandMark from '../../assets/brand-mark.svg'
import { useI18n, type Locale, type MessageKey } from '../../i18n'
import { colors, fontSize, radius, spacing } from '../../theme/tokens'
import { Notice } from '../../ui/Notice'
import { Pressable } from '../../ui/Pressable'
import { TextField } from '../../ui/TextField'
import { Toggle } from '../../ui/Toggle'
import { PasswordField } from './PasswordField'
import { signIn, type Session } from './mockAuth'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MIN_PASSWORD_LENGTH = 8
const MAX_EMAIL_LENGTH = 120

type NoticeKind = 'forgot' | 'sso' | null

function normalizeEmail(text: string): string {
  return text.replace(/\s+/g, '').toLowerCase().slice(0, MAX_EMAIL_LENGTH)
}

export function LoginScreen() {
  const { t } = useI18n()
  const insets = useSafeAreaInsets()
  const keyboardInset = useKeyboardInset()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [loading, setLoading] = useState(false)
  const [session, setSession] = useState<Session | null>(null)
  const [emailError, setEmailError] = useState<MessageKey | undefined>()
  const [passwordError, setPasswordError] = useState<MessageKey | undefined>()
  const [formError, setFormError] = useState<MessageKey | undefined>()
  const [notice, setNotice] = useState<NoticeKind>(null)

  async function handleSubmit() {
    if (loading) return

    const trimmed = email.trim()
    const nextEmailError = !trimmed
      ? 'login.emailRequired'
      : !EMAIL_PATTERN.test(trimmed)
        ? 'login.emailInvalid'
        : undefined
    const nextPasswordError =
      password.length === 0
        ? 'login.passwordRequired'
        : password.length < MIN_PASSWORD_LENGTH
          ? 'login.passwordShort'
          : undefined

    setEmailError(nextEmailError)
    setPasswordError(nextPasswordError)
    if (nextEmailError !== undefined || nextPasswordError !== undefined) return

    setFormError(undefined)
    setNotice(null)
    setLoading(true)
    void Keyboard.dismiss()

    try {
      const nextSession = await signIn(trimmed, password)
      setSession(nextSession)
    } catch {
      setFormError('login.failed')
    } finally {
      setLoading(false)
    }
  }

  function handleSignOut() {
    setSession(null)
    setPassword('')
    setFormError(undefined)
    setNotice(null)
  }

  return (
    <View layout={{ flex: 1 }} style={{ background: colors.canvas }}>
      <ScrollView
        layout={{ flex: 1 }}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
      >
        <ScrollViewContent
          layout={{
            paddingTop: insets.top + spacing.sm,
            paddingBottom: insets.bottom + keyboardInset + spacing.xxl,
            paddingHorizontal: spacing.lg,
          }}
        >
          <View layout={{ width: '100%', maxWidth: 460, alignSelf: 'center' }}>
            <Hero />

            {session !== null ? (
              <View
                layout={{
                  marginTop: spacing.lg,
                  padding: spacing.xl,
                  borderWidth: 1,
                }}
                style={{
                  background: colors.surface,
                  borderColor: colors.border,
                  cornerRadius: radius.xl,
                }}
              >
                <View layout={{ alignItems: 'center', paddingVertical: spacing.md }}>
                  <View
                    layout={{ width: 64, height: 64, alignItems: 'center', justifyContent: 'center' }}
                    style={{ background: colors.successBg, cornerRadius: 32 }}
                  >
                    <Text fontSize={30} fontWeight="bold" color={colors.success}>
                      ✓
                    </Text>
                  </View>
                  <Text
                    fontSize={fontSize.h2}
                    fontWeight="bold"
                    color={colors.textPrimary}
                    layout={{ marginTop: spacing.lg }}
                  >
                    {t('login.successTitle')}
                  </Text>
                  <Text
                    fontSize={fontSize.caption}
                    color={colors.textSecondary}
                    textAlign="center"
                    layout={{ marginTop: spacing.xs }}
                  >
                    {t('login.successBody')}
                  </Text>
                  <Text fontSize={fontSize.body} fontWeight="semibold" color={colors.textPrimary}>
                    {session.email}
                  </Text>

                  <View layout={{ width: '100%', marginTop: spacing.xxl }}>
                    <ActionButton
                      label={t('login.signOut')}
                      variant="secondary"
                      onPress={handleSignOut}
                    />
                  </View>
                </View>
              </View>
            ) : (
              <View
                layout={{
                  marginTop: spacing.lg,
                  padding: spacing.xl,
                  borderWidth: 1,
                }}
                style={{
                  background: colors.surface,
                  borderColor: colors.border,
                  cornerRadius: radius.xl,
                }}
              >
                <Text fontSize={fontSize.h2} fontWeight="bold" color={colors.textPrimary}>
                  {t('login.cardTitle')}
                </Text>
                <Text
                  fontSize={fontSize.caption}
                  color={colors.textSecondary}
                  layout={{ marginTop: 6, marginBottom: spacing.xl }}
                >
                  {t('login.cardSubtitle')}
                </Text>

                <TextField
                  label={t('login.emailLabel')}
                  placeholder={t('login.emailPlaceholder')}
                  defaultValue={email}
                  error={emailError === undefined ? undefined : t(emailError)}
                  onBeforeTextChange={(edit) => normalizeEmail(edit.proposedText)}
                  onTextChanged={(text) => {
                    setEmail(text)
                    if (emailError !== undefined) setEmailError(undefined)
                    if (formError !== undefined) setFormError(undefined)
                  }}
                />

                <PasswordField
                  label={t('login.passwordLabel')}
                  placeholder={t('login.passwordPlaceholder')}
                  helper={t('login.passwordHelper')}
                  error={passwordError === undefined ? undefined : t(passwordError)}
                  onChange={(nextPassword) => {
                    setPassword(nextPassword)
                    if (passwordError !== undefined) setPasswordError(undefined)
                    if (formError !== undefined) setFormError(undefined)
                  }}
                />

                <View
                  layout={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: spacing.lg,
                  }}
                >
                  <Toggle
                    label={t('login.remember')}
                    value={remember}
                    onChange={setRemember}
                  />
                  <Pressable
                    onPress={() => setNotice(notice === 'forgot' ? null : 'forgot')}
                    layout={{ paddingVertical: 8, paddingLeft: spacing.md }}
                  >
                    <Text fontSize={fontSize.caption} fontWeight="semibold" color={colors.navy}>
                      {t('login.forgot')}
                    </Text>
                  </Pressable>
                </View>

                {notice !== null && (
                  <Notice
                    tone="info"
                    text={notice === 'forgot' ? t('login.forgotNotice') : t('login.ssoNotice')}
                  />
                )}
                {formError !== undefined && <Notice tone="danger" text={t(formError)} />}

                <ActionButton
                  label={t('login.signIn')}
                  loading={loading}
                  onPress={() => {
                    void handleSubmit()
                  }}
                />

                <View
                  layout={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: spacing.md,
                    marginVertical: spacing.lg,
                  }}
                >
                  <View layout={{ flex: 1, height: 1 }} style={{ background: colors.border }} />
                  <Text fontSize={12} color={colors.textSecondary}>
                    {t('login.or')}
                  </Text>
                  <View layout={{ flex: 1, height: 1 }} style={{ background: colors.border }} />
                </View>

                <ActionButton
                  label={t('login.sso')}
                  variant="secondary"
                  onPress={() => setNotice(notice === 'sso' ? null : 'sso')}
                />

                <Text
                  fontSize={12}
                  color={colors.textSecondary}
                  textAlign="center"
                  layout={{ marginTop: spacing.lg }}
                >
                  {t('login.demoHint')}
                </Text>
              </View>
            )}

            <View layout={{ marginTop: spacing.xxl, alignItems: 'center', gap: spacing.xs }}>
              <Text fontSize={11} color={colors.textSecondary}>
                {t('login.secured')}
              </Text>
              <Text fontSize={11} color={colors.textSecondary}>
                {t('footer.version')}
              </Text>
              <Text fontSize={11} color={colors.textSecondary}>
                {t('footer.legal')}
              </Text>
            </View>
          </View>
        </ScrollViewContent>
      </ScrollView>
    </View>
  )
}

function Hero() {
  const { t } = useI18n()

  return (
    <View
      layout={{ padding: spacing.xl }}
      style={{
        background: {
          type: 'linear-gradient',
          colors: [colors.navy, colors.steel],
          start: { x: 0, y: 0 },
          end: { x: 1, y: 1 },
        },
        cornerRadius: radius.xl,
      }}
    >
      <View
        layout={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}
      >
        <View
          layout={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            flexShrink: 1,
            marginRight: spacing.md,
          }}
        >
          <Image image={brandMark} layout={{ width: 46, height: 46 }} style={{ cornerRadius: 13 }} />
          <View layout={{ flexShrink: 1 }}>
            <Text fontSize={19} fontWeight="bold" color={colors.textInverse}>
              {t('app.name')}
            </Text>
            <Text fontSize={11} color={colors.textOnNavyMuted}>
              {t('app.tagline')}
            </Text>
          </View>
        </View>
        <LanguageSwitch />
      </View>

      <View layout={{ marginTop: spacing.xxxl }}>
        <Text fontSize={fontSize.overline} fontWeight="semibold" color={colors.accent}>
          {t('login.heroEyebrow')}
        </Text>
        <Text
          fontSize={fontSize.h1}
          fontWeight="bold"
          color={colors.textInverse}
          layout={{ marginTop: spacing.sm }}
        >
          {t('login.heroTitle')}
        </Text>
        <Text
          fontSize={14}
          color={colors.textOnNavyMuted}
          layout={{ marginTop: spacing.sm }}
        >
          {t('login.heroSubtitle')}
        </Text>
      </View>
    </View>
  )
}

function LanguageSwitch() {
  const { locale, setLocale } = useI18n()
  const options: Locale[] = ['id', 'en']

  return (
    <View
      layout={{ flexDirection: 'row', padding: 3 }}
      style={{ background: colors.white08, cornerRadius: radius.pill }}
    >
      {options.map((option) => {
        const active = option === locale
        return (
          <Pressable
            key={option}
            onPress={() => setLocale(option)}
            layout={{
              paddingHorizontal: 10,
              paddingVertical: 4,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            style={{
              background: active ? colors.surface : colors.transparent,
              cornerRadius: radius.pill,
            }}
          >
            <Text
              fontSize={11}
              fontWeight="semibold"
              color={active ? colors.navy : colors.textOnNavyMuted}
            >
              {option.toUpperCase()}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function ActionButton({
  label,
  onPress,
  variant = 'primary',
  loading = false,
}: {
  label: string
  onPress: () => void
  variant?: 'primary' | 'secondary'
  loading?: boolean
}) {
  const { t } = useI18n()
  const primary = variant === 'primary'

  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      layout={{
        height: 52,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: primary ? 0 : 1,
      }}
      style={{
        background: primary ? colors.accentStrong : colors.transparent,
        borderColor: colors.border,
        cornerRadius: radius.md,
        opacity: loading ? 0.7 : 1,
      }}
    >
      <Text
        fontSize={fontSize.body}
        fontWeight="semibold"
        color={primary ? colors.textInverse : colors.navy}
      >
        {loading ? t('login.signingIn') : label}
      </Text>
    </Pressable>
  )
}
