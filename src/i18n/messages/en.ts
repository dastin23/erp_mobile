import type { MessageKey } from './id'

export const en: Record<MessageKey, string> = {
  'app.name': 'Membahana',
  'app.tagline': 'EPCI Project & Field ERP',

  'login.heroEyebrow': 'EPCI ERP',
  'login.heroTitle': 'Welcome back',
  'login.heroSubtitle':
    'Sign in to track project progress, materials, documents, and HSE.',

  'login.cardTitle': 'Sign in to your account',
  'login.cardSubtitle': 'Use the company account provided by your admin.',

  'login.emailLabel': 'Work email',
  'login.emailPlaceholder': 'name@company.com',
  'login.passwordLabel': 'Password',
  'login.passwordPlaceholder': 'Enter your password',
  'login.passwordHelper': 'At least 8 characters.',
  'login.remember': 'Remember me',
  'login.forgot': 'Forgot password?',
  'login.signIn': 'Sign in',
  'login.signingIn': 'Signing in…',
  'login.or': 'or',
  'login.sso': 'Sign in with company SSO',
  'login.demoHint':
    'Demo mode: use any valid email with a password of at least 8 characters.',

  'login.emailRequired': 'Email is required.',
  'login.emailInvalid': 'Enter a valid email address.',
  'login.passwordRequired': 'Password is required.',
  'login.passwordShort': 'Password must be at least 8 characters.',
  'login.failed': 'Could not sign in. Check your email and password.',
  'login.forgotNotice':
    'Contact IT Support at it@membahana.co.id to reset your password.',
  'login.ssoNotice': 'Company SSO activates once the backend integration is ready.',
  'login.secured': 'Encrypted connection · Role-based access',

  'login.successTitle': 'Signed in',
  'login.successBody': 'Welcome,',
  'login.signOut': 'Sign out',

  'footer.version': 'Membahana ERP v0.1.0',
  'footer.legal': '© 2026 Membahana · EPCI Project ERP',
}
