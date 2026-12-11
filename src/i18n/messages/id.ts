export const id = {
  'app.name': 'Membahana',
  'app.tagline': 'EPCI Project & Field ERP',

  'login.heroEyebrow': 'ERP EPCI',
  'login.heroTitle': 'Selamat datang kembali',
  'login.heroSubtitle':
    'Masuk untuk memantau progress, material, dokumen, dan HSE proyek Anda.',

  'login.cardTitle': 'Masuk ke akun',
  'login.cardSubtitle': 'Gunakan akun perusahaan yang diberikan admin.',

  'login.emailLabel': 'Email perusahaan',
  'login.emailPlaceholder': 'nama@perusahaan.co.id',
  'login.passwordLabel': 'Kata sandi',
  'login.passwordPlaceholder': 'Masukkan kata sandi',
  'login.passwordHelper': 'Minimal 8 karakter.',
  'login.remember': 'Ingat saya',
  'login.forgot': 'Lupa kata sandi?',
  'login.signIn': 'Masuk',
  'login.signingIn': 'Memproses…',
  'login.or': 'atau',
  'login.sso': 'Masuk dengan SSO perusahaan',
  'login.demoHint':
    'Mode demo: gunakan email apa pun yang valid dengan kata sandi minimal 8 karakter.',

  'login.emailRequired': 'Email wajib diisi.',
  'login.emailInvalid': 'Format email tidak valid.',
  'login.passwordRequired': 'Kata sandi wajib diisi.',
  'login.passwordShort': 'Kata sandi minimal 8 karakter.',
  'login.failed': 'Tidak dapat masuk. Periksa email dan kata sandi Anda.',
  'login.forgotNotice':
    'Hubungi IT Support di it@membahana.co.id untuk mengatur ulang kata sandi.',
  'login.ssoNotice': 'SSO perusahaan aktif setelah integrasi backend selesai.',
  'login.secured': 'Koneksi terenkripsi · Akses sesuai peran',

  'login.successTitle': 'Berhasil masuk',
  'login.successBody': 'Selamat datang,',
  'login.signOut': 'Keluar',

  'footer.version': 'Membahana ERP v0.1.0',
  'footer.legal': '© 2026 Membahana · EPCI Project ERP',
} as const

export type MessageKey = keyof typeof id
