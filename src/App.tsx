import { I18nProvider } from './i18n'
import { LoginScreen } from './features/auth/LoginScreen'

export function App() {
  return (
    <I18nProvider>
      <LoginScreen />
    </I18nProvider>
  )
}
