# Membahana — Blueprint ERP EPCI

> **Status:** Draft v0.1 · **Tanggal:** 10 Desember 2026
> **Owner:** Product & Engineering
> **Fondasi teknis:** NitroUI 0.4.0 (iOS + Android native), React 19, TypeScript

---

## 1. Ringkasan

**Membahana** adalah aplikasi ERP mobile untuk perusahaan **EPCI** (Engineering, Procurement,
Construction & Installation) — misalnya proyek pipeline, fasilitas oil & gas, pembangkit, dan
infrastruktur industri.

Aplikasi ini **bukan** pengganti penuh ERP back-office (SAP/Oracle/Accurate) di desktop. Posisinya
adalah **companion app untuk lapangan dan manajemen proyek**:

- Insinyur & supervisor di site butuh update progress, laporan harian, HSE, dan approval **dari HP**,
  sering **tanpa sinyal**.
- Manajer proyek & eksekutif butuh **KPI real-time** (progress vs S-curve, PO outstanding, dokumen
  terlambat, insiden) tanpa membuka laptop.
- Approval (PR, PO, timesheet, dokumen, invoice) harus bisa dilakukan **dari mana saja**, cepat.

### Tujuan produk (12 bulan pertama)

| # | Tujuan | Metrik |
|---|--------|--------|
| 1 | Mempercepat siklus approval | Rata-rata waktu approval PR/PO turun ≥ 50% |
| 2 | Data progress site akurat & harian | ≥ 90% hari kerja punya daily report lengkap |
| 3 | Visibilitas dokumen engineering | 0 transmittal hilang; status revisi selalu terlihat |
| 4 | Kepatuhan HSE | Semua insiden tercatat < 24 jam; CAPA terlacak |
| 5 | Adopsi lapangan | ≥ 80% user site aktif mingguan |

### Prinsip desain

1. **Field-first, offline-first.** Aksi utama harus selesai dalam ≤ 3 tap, dan tetap bisa dipakai
   tanpa internet.
2. **Satu sumber kebenaran per angka.** Setiap KPI di dashboard bisa ditelusuri ke daftar detailnya.
3. **Bilingual ID/EN** sejak awal (site crew vs management/expat).
4. **Mobile memangkas, bukan menyalin.** Layar HP hanya memuat aksi & data yang relevan; editing
   berat (BoQ, kontrak, jurnal) tetap di web/ERP.
5. **Role-aware.** Yang terlihat dan bisa di-approve bergantung pada peran & project assignment.

---

## 2. Persona & Peran

| Peran | Kebutuhan utama | Layar yang sering dipakai |
|-------|-----------------|---------------------------|
| **Project Manager (PM)** | Progress vs rencana, isu, approval, biaya | Dashboard, Project hub, S-curve, Inbox |
| **Site Engineer / Supervisor** | Update progress, daily report, manpower | Field, Progress entry, Daily report |
| **QA/QC Engineer** | Verifikasi progress & dokumen, NCR | Progress verification, Documents |
| **Procurement Officer** | PR → RFQ → PO, status material | Procurement, Vendor, Inbox |
| **Warehouse / Site Receiver** | Terima material (GRN), cek delivery | PO detail, GRN form |
| **HSE Officer** | Inspeksi, observasi, insiden, toolbox | Field HSE, Incident, CAPA |
| **HR / Admin Proyek** | Timesheet, manpower, absensi | HR, Timesheet approval |
| **Finance / Cost Control** | Progress billing, invoice, cash flow | Finance (fase 3), Inbox |
| **Executive / Direktur** | Ringkasan portofolio & risiko | Dashboard, Project list, Reports |

### Matriks izin (ringkas)

| Aksi | PM | Site Eng | QA/QC | Proc | HSE | HR | Finance | Exec |
|------|----|----------|-------|------|-----|----|---------|------|
| Lihat semua project | ✔ | tim sendiri | tim sendiri | project assigned | project assigned | project assigned | portofolio | ✔ |
| Input progress | ✔ | ✔ | — | — | — | — | — | — |
| Verifikasi progress | ✔ | — | ✔ | — | — | — | — | — |
| Buat PR | ✔ | ✔ | — | ✔ | — | — | — | — |
| Approve PR/PO | ✔* | — | — | ✔* | — | — | ✔* | — |
| Terima material (GRN) | ✔ | ✔ | ✔ | — | — | — | — | — |
| Lapor insiden | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | — |
| Approve timesheet | ✔ | ✔ (tim) | — | — | — | ✔ | — | — |
| Lihat biaya project | ✔ | — | — | sebagian | — | — | ✔ | ✔ |

\* Sesuai batas nilai (threshold) approval matrix — lihat §11.3.

---

## 3. Ruang Lingkup: Mobile vs Web/ERP

| Area | Di Membahana (mobile) | Di web / ERP back-office |
|------|----------------------|--------------------------|
| Progress fisik | Input harian, verifikasi, S-curve read-only, foto | Kurva-S detail, analisis earned value |
| Procurement | PR, approval, PO view, GRN, tracking | RFQ, bid comparison, kontrak, master vendor |
| Engineering docs | Cari, lihat metadata/status/revisi, transmittal ack | Review mark-up, EDMS penuh, distribusi massal |
| HSE | Observasi, insiden, toolbox, CAPA tracking | Statistik HSE, audit, laporan regulator |
| HR/Timesheet | Isi & approve timesheet, manpower harian | Payroll, kontrak, rekrutmen |
| Finance | Status invoice & termin, approval | Jurnal, AR/AP, cash flow, pajak |
| Master data | Read-only | CRUD penuh |

**Di luar scope v1:** payroll calculation, akuntansi/jurnal, BoQ editor, CAD viewer, e-signature
tersertifikasi, integrasi pajak/e-Faktur.

---

## 4. Arsitektur Informasi (Navigasi)

5 tab utama + stack per tab. Detail selalu push ke stack tab-nya sendiri.

```
NavigationContainer
└── Tab.Navigator  (createBottomTabNavigator)
    │
    ├── Home  ── stack
    │   ├── HomeDashboard        KPI, project saya, approval cepat, alert
    │   ├── Notifications
    │   └── GlobalSearch         cari project / PO / dokumen / orang
    │
    ├── Projects  ── stack
    │   ├── ProjectList          filter: status, client, lokasi
    │   ├── ProjectDetail        hub + segmented control:
    │   │     Overview · Progress · Documents · Procurement · HSE · Team
    │   ├── ProgressEntry        input progress WBS + foto
    │   ├── ProgressVerify       QA/QC verifikasi
    │   ├── SCurve               planned vs actual, per periode
    │   ├── DocumentList / DocumentDetail / TransmittalAck
    │   ├── PRList / PRDetail / PRForm
    │   ├── POList / PODetail / GRNForm
    │   └── ProjectTeam
    │
    ├── Field  ── stack          "kerja lapangan hari ini"
    │   ├── FieldHome            quick actions + status hari ini
    │   ├── DailyReportForm / DailyReportDetail
    │   ├── TimesheetForm
    │   ├── HSEObservationForm
    │   ├── IncidentReportForm / IncidentDetail / CAPA
    │   └── ManpowerBoard
    │
    ├── Inbox  ── stack          badge = jumlah pending
    │   ├── Inbox                segmented: Approvals · Notifikasi
    │   ├── ApprovalDetail       aksi Approve / Reject / Delegate + komentar
    │   └── ApprovalHistory
    │
    └── More  ── stack
        ├── MoreMenu             profil, modul lain, pengaturan
        ├── ProcurementHome / VendorList / VendorDetail
        ├── DocumentsHome        lintas project
        ├── HRHome
        ├── FinanceHome          (fase 3)
        ├── Reports              (fase 4)
        ├── Settings             bahasa, tema, sinkronisasi, profil
        └── About / SyncStatus
```

### Tablet / layar lebar

Gunakan `Split.Navigator` untuk Projects & Documents: sidebar = daftar, detail di kanan. Di HP jatuh
ke stack biasa. Ini native, tanpa duplikasi layar.

### Aturan navigasi

- **Deep link** ke detail (`membahana://project/:id`, `po/:id`, `approval/:id`) untuk notifikasi.
- Setelah submit form → kembali ke detail/daftar dengan **toast sukses** dan item baru di posisi atas.
- Draft form disimpan otomatis (`nitro-mmkv`) dan dipulihkan saat layar dibuka lagi.

---

## 5. Sistem Desain (Design System)

### 5.1 Warna

Nuansa industri: navy/steel + aksen safety-orange (HSE) dan hijau untuk status positif.

| Token | Nilai | Pemakaian |
|-------|-------|-----------|
| `brand.navy` | `0x0E2A47FF` | App bar, header, teks utama dark |
| `brand.steel` | `0x3E5C76FF` | Elemen sekunder, ikon |
| `brand.accent` | `0xF2682AFF` | CTA utama, aksen HSE |
| `bg.canvas` | `0xF4F6F8FF` | Latar layar |
| `bg.surface` | `0xFFFFFFFF` | Card, sheet |
| `bg.sunken` | `0xEDF1F4FF` | Input, segmen tidak aktif |
| `text.primary` | `0x10202EFF` | Judul, isi |
| `text.secondary` | `0x5B6B7AFF` | Label, metadata |
| `text.inverse` | `0xFFFFFFFF` | Di atas navy/accent |
| `border.subtle` | `0xDCE3E9FF` | Garis kartu, divider |
| `success` | `0x1E8E5AFF` | Approved, on-track |
| `warning` | `0xE0A100FF` | Pending, at-risk |
| `danger` | `0xC0392BFF` | Reject, insiden, overdue |
| `info` | `0x2D7FF9FF` | Informasi, in-progress |
| `neutral` | `0x8A97A3FF` | Draft, tidak aktif |

Status proyek: `on-track` hijau, `at-risk` kuning, `delayed` merah, `completed` abu-biru.

### 5.2 Tipografi

| Style | Size / weight | Pakai |
|-------|---------------|-------|
| `display` | 32 / bold | Angka KPI besar |
| `h1` | 24 / bold | Judul layar |
| `h2` | 18 / semibold | Judul seksi |
| `body` | 15 / regular | Isi |
| `bodyStrong` | 15 / semibold | Nama item |
| `caption` | 13 / regular | Metadata, timestamp |
| `overline` | 11 / semibold, letter-spacing | Label seksi kapital |

Angka uang & progress pakai **tabular figures** bila tersedia; minimal rata kanan.

### 5.3 Spacing & radius

Skala 4: `4, 8, 12, 16, 20, 24, 32`. Padding layar 16. Radius: kartu 12, tombol 10, chip 999.
Elevasi: `boxShadow` halus untuk card di atas canvas, hindari bayangan ganda.

### 5.4 Komponen UI (dibangun lokal di `src/ui/`)

| Komponen | Deskripsi |
|----------|-----------|
| `Screen` | Wrapper safe-area + background + optional app bar |
| `AppBar` | Judul, back, aksi kanan, badge |
| `Card` | Surface + padding + radius + shadow opsional |
| `ListRow` | Avatar/ikon, judul, subjudul, trailing (chevron/status) |
| `StatusChip` | Warna + label status (mendukung terjemahan) |
| `StatTile` | Angka besar, label, delta, tren |
| `SegmentedControl` | Tab dalam layar (Overview/Progress/…) |
| `ProgressBar` | Progress fisik vs plan, dengan marker |
| `Stepper` | Alur status (PR → Approved → PO) |
| `FormField` | Label, input, helper, error |
| `MoneyText` | Format IDR/USD + compact |
| `DateText` | Format lokal (`id-ID` / `en-GB`) |
| `EmptyState` | Ikon, pesan, CTA |
| `Toast` | Feedback singkat |
| `ConfirmSheet` | Konfirmasi approve/reject + komentar |
| `Badge` / `CountBadge` | Count di tab & list |
| `PullToRefresh` | Via `List.refreshControl` |
| `PhotoThumb` | Thumbnail dengan `recyclingKey` |
| `BarChart` | Bar chart native dari `View` (progress per periode) |
| `Sparkline` | Tren mini KPI |

> **Catatan teknis:** grafik S-curve detail & chart interaktif bisa dibuat sebagai **native view
> app-local** (Nitro module) di fase 3; untuk fase 1 cukup bar chart dari `View` + angka.

### 5.5 Bilingual (ID/EN)

- `Locale = 'id' | 'en'`, default mengikuti preferensi tersimpan → locale perangkat → `id`.
- Dictionary terketik: `src/i18n/id.ts`, `src/i18n/en.ts`; `t('approval.approve')`.
- Toggle di **Settings**, disimpan di MMKV, berlaku langsung tanpa restart.
- Format tanggal/uang mengikuti locale: `Rp 1,25 M` vs `IDR 1.25B`; tanggal `10 Des 2026` vs
  `10 Dec 2026`.
- Istilah teknis EPCI tidak diterjemahkan: *PO, PR, WBS, IFC, GRN, RFQ, CAPA, S-curve*.

---

## 6. Arsitektur Teknis

### 6.1 Stack

| Layer | Pilihan | Alasan |
|-------|---------|--------|
| Runtime | NitroUI 0.4.0 (Hermes) | Native iOS/Android, tanpa jembatan RN |
| UI | `nitro-ui-renderer` (`View`, `Text`, `List`, `ScrollView`, `Image`, `MaskedView`) | Seluruh layar |
| Navigasi | `nitro-ui-navigation` — Tab + Stack, Split untuk tablet | Native back & tab bar |
| Storage | `nitro-mmkv` — settings, draft, cache, outbox offline | Sinkron, cepat |
| Networking | native `fetch` + `nitro-networking` WebSocket | REST + realtime inbox |
| Glass/blur | `nitro-ui-glass` (opsional, app bar) | Sudah terpasang |
| i18n | Modul lokal (`src/i18n`) | Ringan, typed |
| State | React state + Context + repository hooks | Tanpa dependensi global state |

### 6.2 Struktur folder target

```
src/
  App.tsx                     root: providers + NavigationContainer
  navigation/
    routes.ts                 tipe semua route + params
    RootTabs.tsx              Tab.Navigator
    stacks/{Home,Projects,Field,Inbox,More}.tsx
  ui/                         design system (lihat §5.4)
  theme/                      colors, spacing, typography
  domain/                     tipe & enum status (Project, PO, Document, …)
  data/
    repositories/             interface + implementasi
    mock/                     data contoh + latency simulasi
    http/                     adapter REST (fase 3)
    cache.ts                  TTL cache di memori + MMKV
    outbox.ts                 antrean offline
  features/
    home/ projects/ progress/ procurement/ documents/ hse/ field/ inbox/ hr/ settings/
      <feature>/
        screens/
        components/
        hooks/
  i18n/
  lib/                        format.ts, date.ts, money.ts, ids.ts
  assets/
```

### 6.3 Pola data

```
Screen → hook (useProjects, usePO) → Repository (interface) → MockRepo | HttpRepo
                                                  ↓
                                             Cache (memory + MMKV)
```

- **Repository interface** per agregat, jadi penggantian mock → API tidak menyentuh layar.
- **Mock** mensimulasikan latency 150–400 ms dan error sesekali (flag) untuk menguji loading state.
- **Cache**: daftar & KPI di-cache dengan TTL; tampilkan data cache dulu (stale-while-revalidate).
- **ID stabil** untuk `List` (`project.id`, `po.id`) agar recycling & animasi benar.
- **Format uang** disimpan sebagai integer minor unit + currency (`{ amount: 1250000000, currency: 'IDR' }`).

### 6.4 Offline-first (kritis untuk site)

| Data | Mode | Strategi |
|------|------|----------|
| Project & WBS | read | cache penuh saat dibuka; refresh di background |
| Progress entry, daily report, HSE, timesheet | write | simpan ke **outbox** MMKV, kirim saat online |
| Approval | write | optimistic UI; antre bila offline; konfirmasi server |
| Dokumen & PO | read | metadata cache; file dibuka online |

- Indikator **"X perubahan menunggu sinkron"** di app bar & Settings.
- Konflik: bandingkan `updatedAt` server vs lokal; default *last-write-wins* + tandai item untuk
  review bila bentrok.
- Foto dilampirkan sebagai referensi lokal + upload saat online (lihat §12 gap media picker).

### 6.5 Keamanan

- Token disimpan di storage terenkripsi (MMKV terenkripsi; jangan pernah di AsyncStorage biasa).
- Semua request lewat HTTPS; `Authorization` hanya ke origin sendiri.
- **Role & project scope** divalidasi di server; UI hanya menyembunyikan, bukan otorisasi.
- Data sensitif (biaya, kontrak) tidak di-cache ke disk kecuali perlu.
- Sesi idle → logout otomatis; opsi biometric lock (fase 4).
- Audit trail: setiap approval mencatat user, waktu, aksi, komentar.

### 6.6 Performa

- Target: cold start < 2,5 dtk; pindah tab < 200 ms; scroll list 60 fps pada 1.000+ baris.
- `List` (bukan `ScrollView`) untuk semua daftar > 20 item; `replaceData` untuk refresh halaman.
- `numberOfLines={1}` + `iosRenderer="core-text"` untuk teks satu baris di row.
- Remote image: ukuran terbatas + `recyclingKey` + thumbnail (ikuti panduan performance NitroUI).
- Hindari `MaskedView` per badge; pakai `style.tintColor`.

---

## 7. Modul & Layar

Ringkasan per modul. Spesifikasi rinci ada di `docs/modules/`.

| # | Modul | File | Fokus v1 |
|---|-------|------|----------|
| 1 | Projects & Progress | `modules/01-projects.md` | Daftar project, hub, WBS progress, S-curve, verifikasi |
| 2 | Procurement & PO | `modules/02-procurement.md` | PR → approval → PO → GRN, vendor, tracking |
| 3 | Engineering Documents | `modules/03-engineering-documents.md` | Register dokumen, revisi, status IFA/IFC/IFD, transmittal |
| 4 | HSE & Daily Report | `modules/04-hse-daily-report.md` | Daily report, observasi, insiden, CAPA, toolbox |
| 5 | HR & Timesheet | `modules/05-hr-timesheet.md` | Timesheet, manpower board, absensi ringkas |
| 6 | Approvals / Inbox | `modules/06-approvals-inbox.md` | Inbox terpadu, aksi approval, riwayat, delegasi |

### KPI Dashboard (Home)

| KPI | Definisi | Aksi drill-down |
|-----|----------|-----------------|
| Portfolio progress | Rata-rata bobot progress fisik semua project aktif | Project list |
| Project at-risk | Project dengan SPI < 1 atau delayed milestone | Filter list |
| Pending approvals | Jumlah item menunggu saya | Inbox |
| PO outstanding | Nilai PO issued yang belum fully delivered | PO list |
| Documents overdue | Dokumen lewat due date review/transmittal | Document list |
| Open incidents | Insiden/CAPA belum closed | HSE list |
| Manpower today | Total pekerja hadir hari ini | Manpower board |

Dashboard juga menampilkan: **project saya** (kartu horizontal), **aktivitas terbaru**, dan
**quick actions** (Daily report, Timesheet, Lapor HSE).

---

## 8. Model Data

Ringkasan entitas & relasi ada di `docs/data-model.md`. Prinsip:

- Semua entitas punya `id` (string stabil), `createdAt`, `updatedAt`, `projectId` bila relevan.
- Status berupa enum terketik (bukan string bebas) dan dipetakan ke label bilingual.
- Uang: `{ amount: number (minor unit), currency: 'IDR' | 'USD' }`.
- Lampiran: `Attachment { id, name, mime, size, url?, localUri? }`.
- Approval generik: `ApprovalRequest { entityType, entityId, steps[], currentStep }`.

---

## 9. Roadmap

Detail per sprint ada di `docs/roadmap.md`. Ringkas:

| Fase | Isi | Hasil |
|------|-----|-------|
| **0 — Foundation** | Design system, i18n, navigasi 5 tab, mock data, Dashboard + Project list/detail | App bisa dijalankan end-to-end dengan data contoh |
| **1 — Progress & Field** | WBS progress, S-curve, daily report, inbox approval dasar | Site bisa lapor & PM bisa approve |
| **2 — Procurement** | PR → approval → PO → GRN, vendor | Siklus material terlacak |
| **3 — Documents & HSE** | Register dokumen, revisi, transmittal ack, insiden & CAPA | Dokumen & safety terkontrol |
| **4 — HR, Offline, Tablet** | Timesheet, manpower, outbox offline penuh, Split view, push | Siap dipakai site tanpa sinyal |
| **5 — Finance & Integrations** | Progress billing, API backend, SSO, sinkron ERP/P6/EDMS | Terhubung ke sistem perusahaan |

---

## 10. Non-Functional Requirements

| Aspek | Target |
|-------|--------|
| Perangkat | iOS 16+, Android 10+ (64-bit) |
| Offline | Semua aksi tulis utama dapat diantre |
| Waktu muat daftar | < 1 dtk dari cache, < 3 dtk dari jaringan |
| Aksesibilitas | Kontras ≥ 4.5:1, target sentuh ≥ 44 pt, dukung font scaling |
| Bahasa | ID & EN, tanpa reload |
| Keamanan | Token terenkripsi, audit trail approval, role-based scope |
| Telemetri | Crash + funnel (submit PR, approve, daily report) |

---

## 11. Aturan Bisnis Kunci

### 11.1 Status progress

`Draft → Submitted → Verified (QA/QC) → Approved (PM) → Locked`
Progress terkunci setelah periode closing; koreksi lewat adjustment entry (audit).

### 11.2 Status dokumen engineering

`WIP → IFA (Issued for Approval) → IFC (Issued for Construction) → IFD/As-Built → Superseded`
Revisi: `A, B, C…` lalu `0, 1, 2…` setelah IFC.

### 11.3 Approval matrix (contoh, dapat dikonfigurasi)

| Nilai | Approver |
|-------|----------|
| < Rp 50 jt | Project Manager |
| Rp 50 jt – 500 jt | PM + Procurement Manager |
| > Rp 500 jt | PM + Procurement Manager + Direksi |
| Timesheet | Supervisor → HR |
| Dokumen IFC | Lead Engineer → QA/QC → PM |

### 11.4 Procurement

`PR Draft → Submitted → Approved → RFQ → PO Issued → Partially Delivered → Delivered → Closed`
GRN mengurangi outstanding PO; invoice vendor hanya boleh dibuat setelah ada GRN.

---

## 12. Risiko & Keterbatasan

| Risiko | Dampak | Mitigasi |
|--------|--------|----------|
| **Media picker belum ada di SDK** (kamera/galeri) | Foto bukti progress & insiden tertunda | Buat Nitro module app-local `MediaPicker` (fase 1–2) via panduan native code |
| Push notification belum tersedia | Inbox tidak realtime saat app tertutup | Fase awal: WebSocket saat aktif + badge; push menyusul via native module |
| Grafik S-curve kompleks | Sulit digambar dengan View | Bar chart dulu; native chart view fase 3 |
| Data ERP existing (SAP/Accurate) | Duplikasi data | Tetapkan sistem of record per domain sebelum integrasi |
| Adopsi user site | Data tidak diisi | UI ≤ 3 tap, offline, pelatihan, badge & reminder |
| Offline conflict | Data ganda/bentrok | Outbox + timestamp + review queue |

---

## 13. Pertanyaan Terbuka (perlu keputusan Anda)

1. **Struktur perusahaan:** berapa project aktif & user? Ada joint venture/multi-company?
2. **Sistem existing:** apakah sudah pakai SAP/Oracle/Accurate, Primavera P6, Aconex/EDMS? Mana yang
   jadi *system of record* untuk tiap domain?
3. **Approval matrix resmi:** nilai threshold & siapa approver sebenarnya (bisa dilampirkan).
4. **Autentikasi:** email/password, SSO Microsoft/Google, atau AD perusahaan?
5. **Mata uang & pajak:** IDR saja atau multi-currency? Perlu PPN/PPh di tampilan?
6. **Perangkat lapangan:** Android atau iOS dominan? Ada tablet?
7. **Branding:** logo, warna korporat, nama legal perusahaan untuk About & dokumen.
8. **Bahasa default** saat pertama install: ID atau EN?

---

## 14. Definisi Selesai (v1)

- 5 tab + navigasi lengkap, bilingual, tema konsisten.
- Dashboard KPI memakai data contoh dan bisa drill-down.
- Alur end-to-end: **input progress → verifikasi → S-curve**, **buat PR → approve → PO → GRN**,
  **upload/lacak dokumen → ack transmittal**, **daily report + insiden**, **timesheet → approve**.
- Semua layar punya loading, empty, error, dan offline state.
- Berjalan di iOS simulator & Android emulator tanpa error; `bun run typecheck` bersih.
