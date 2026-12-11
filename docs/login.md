# Login (v0.1)

Halaman login pertama Membahana. Semua data masih mock; belum ada backend.

## Yang sudah ada

- Layout keyboard-safe (`useKeyboardInset` + `useSafeAreaInsets`) dan scroll untuk layar kecil.
- Brand header dengan gradient navy→steel, logo `src/assets/brand-mark.svg`, tagline.
- Input email + kata sandi, validasi inline (wajib diisi, format email, minimal 8 karakter).
- Status loading pada tombol utama, error form, dan layar sukses (`Berhasil masuk`) dengan aksi keluar.
- Toggle bahasa ID/EN di header; semua copy termasuk pesan error ikut berganti bahasa.
- "Ingat saya", "Lupa kata sandi?" dan "Masuk dengan SSO" masih placeholder (menampilkan keterangan).
- Semua token warna/jarak/radius dari `src/theme/tokens.ts` (selaras blueprint §5).

## Struktur

| File | Isi |
|------|-----|
| `src/features/auth/LoginScreen.tsx` | Layar login, hero, switch bahasa, tombol utama |
| `src/features/auth/PasswordField.tsx` | Input kata sandi dengan masking |
| `src/features/auth/mockAuth.ts` | Autentikasi mock; ganti dengan client API saat backend siap |
| `src/lib/passwordMask.ts` | Logika masking + pemetaan edit native ke password asli |
| `src/ui/` | Primitif `Pressable`, `TextField`, `Toggle`, `Notice` |
| `src/i18n/` | Provider bahasa dan kamus `id` / `en` |

## Batasan yang perlu diketahui

1. **Belum ada `secureTextEntry` di NitroUI 0.4.0.** `TextInput` native hanya diisi karakter
   `•`; password asli direkonstruksi dari `onBeforeTextChange` + `onSelectionChanged` dan
   disimpan di ref JavaScript. Karena itu:
   - field tidak ditandai `password` ke sistem (autofill/password manager tidak mengenalinya),
   - belum ada tombol "lihat kata sandi",
   - keyboard tidak otomatis jadi keyboard email untuk field email.
   Jika SDK menambah `secureTextEntry`/`keyboardType`, `PasswordField` dan `TextField` bisa
   disederhanakan. Alternatif lain: native module lokal (`nitro-ui-native-code`).
2. **Autentikasi mock**: email valid apa pun + kata sandi ≥ 8 karakter dianggap berhasil,
   dengan delay 900 ms. "Ingat saya" belum menyimpan sesi.
3. **Bayangan kartu tidak dipakai**: `boxShadow` membuat Android crash
   (`Android shadows require a hardware-accelerated Canvas`), jadi kartu memakai border 1 px.
4. **iOS belum divalidasi** (lingkungan Windows); validasi runtime dilakukan di emulator Android.
