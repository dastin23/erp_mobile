# Membahana — Roadmap Implementasi

Asumsi: 2 developer mobile + 1 desainer part-time + 1 backend (mulai fase 3). Sprint = 2 minggu.
Estimasi total v1 (sampai fase 4) ± **16 minggu**.

---

## Fase 0 — Foundation (Sprint 1–2) · ± 4 minggu

**Tujuan:** kerangka app yang bisa dijalankan end-to-end dengan data contoh.

| # | Deliverable | Definisi selesai |
|---|-------------|------------------|
| 1 | Theme & design system | Token warna/tipe/spacing, komponen `Screen`, `AppBar`, `Card`, `StatusChip`, `StatTile`, `ListRow`, `ProgressBar`, `SegmentedControl`, `EmptyState` |
| 2 | i18n ID/EN | Dictionary typed, `useI18n`, toggle di Settings, format tanggal & uang |
| 3 | Navigasi | 5 tab + stack per tab, tipe route, deep link dasar |
| 4 | Mock data & repository | Data contoh §6 `data-model.md`, endpoint mock dengan latency |
| 5 | Dashboard | KPI strip, project saya, aktivitas, quick actions |
| 6 | Projects | List + filter + search, Project hub (Overview) |
| 7 | Settings | Profil, bahasa, status sinkron, About |
| 8 | CI dasar | `bun run typecheck` wajib lulus; jalankan di simulator/emulator |

**Output demo:** buka app → dashboard → project list → project detail → ganti bahasa → semua angka
dari mock.

---

## Fase 1 — Progress & Field (Sprint 3–4) · ± 4 minggu

| # | Deliverable | Definisi selesai |
|---|-------------|------------------|
| 1 | WBS progress | Tree, bar aktual vs plan, status per baris |
| 2 | Progress entry | Form + validasi + autosave draft + submit |
| 3 | Verification | QA/QC verify/reject, parent progress ter-update |
| 4 | S-curve | Bar chart planned vs actual + tabel deviasi |
| 5 | Daily report | Form, list, detail, approve PM |
| 6 | Inbox (dasar) | Daftar approval, detail, approve/reject, badge |
| 7 | Outbox offline (dasar) | Antrean submit + indikator sinkron |

**Output demo:** Site Engineer input progress → QA/QC verifikasi → PM lihat S-curve; laporan harian
masuk ke Inbox untuk approval.

**Dependensi:** mock data progress & approval; keputusan format kurva-S.

---

## Fase 2 — Procurement (Sprint 5–6) · ± 4 minggu

| # | Deliverable | Definisi selesai |
|---|-------------|------------------|
| 1 | Procurement home | KPI + perlu tindakan |
| 2 | PR | List, form, detail, stepper, submit |
| 3 | Approval PR | Threshold matrix, multi-step, reject reason |
| 4 | PO | Generate dari PR, detail item ordered/received, status |
| 5 | GRN | Form partial/short/damaged, post → update PO |
| 6 | Vendor | List & detail |
| 7 | Offline PR/GRN | Masuk outbox, cek versi saat sinkron |

**Output demo:** buat PR → approve 2 level → PO → terima sebagian → PO partially delivered.

---

## Fase 3 — Documents & HSE (Sprint 7–8) · ± 4 minggu

| # | Deliverable | Definisi selesai |
|---|-------------|------------------|
| 1 | Document register | List, filter, detail, riwayat revisi |
| 2 | Document viewer | Buka PDF via native/share (module app-local) |
| 3 | Transmittal | List, detail, kirim, acknowledge, overdue |
| 4 | HSE observation | Form cepat, list, PIC & due date, close |
| 5 | Incident & CAPA | Form, status flow, investigasi, CAPA owner |
| 6 | Toolbox meeting | Form + list |
| 7 | Dashboard HSE | KPI insiden, CAPA overdue, compliance |

**Output demo:** terima transmittal → ack; lapor insiden → investigasi → CAPA → close.

**Catatan:** fase ini memicu kebutuhan `MediaPicker` dan document viewer native.

---

## Fase 4 — HR, Offline penuh, Tablet (Sprint 9–10) · ± 4 minggu

| # | Deliverable | Definisi selesai |
|---|-------------|------------------|
| 1 | Timesheet | Grid 7 hari, salin minggu lalu, autosave |
| 2 | Approval timesheet | Supervisor → HR, reject reason |
| 3 | Manpower board | Per disiplin + tren 7 hari |
| 4 | Employee | List & detail read-only |
| 5 | Offline penuh | Semua aksi tulis lewat outbox; UI status jelas; retry & conflict |
| 6 | Tablet | Split.Navigator untuk Projects & Documents |
| 7 | Performance pass | 60 fps list, cold start < 2,5 dtk |
| 8 | Push/notifikasi | Native module + WebSocket foreground |

**Output demo:** seluruh alur v1 jalan tanpa sinyal lalu tersinkron saat online.

---

## Fase 5 — Finance & Integrasi (Sprint 11+) · pasca-v1

| # | Deliverable |
|---|-------------|
| 1 | Progress billing & termin (read + approval) |
| 2 | API backend resmi + auth (SSO/OIDC) |
| 3 | Sinkron master data & project dari ERP/P6 |
| 4 | Integrasi EDMS (transmittal) |
| 5 | Push notification penuh & reminder SLA |
| 6 | Laporan & ekspor (PDF/Excel) |
| 7 | Biometric lock, audit viewer |
| 8 | Native S-curve chart interaktif |

---

## Urutan kerja teknis (paralel)

```
Sprint 1     Theme + i18n + navigasi + mock repo      ─┬─ Dashboard
Sprint 2     Projects list + hub                       ┘
Sprint 3     Progress input + verify                  ─┬─ Daily report
Sprint 4     S-curve + Inbox dasar                     ┘
Sprint 5     PR + approval matrix                     ─┬─ PO
Sprint 6     GRN + vendor + offline PR                 ┘
Sprint 7     Document register + viewer               ─┬─ Transmittal
Sprint 8     HSE observation + incident/CAPA           ┘
Sprint 9     Timesheet + manpower                     ─┬─ Employee
Sprint 10    Offline penuh + tablet + performance      ┘
```

---

## Definition of Done (setiap fitur)

- [ ] Layar punya state: loading, empty, error, offline.
- [ ] Semua teks lewat dictionary ID/EN; tanggal & uang mengikuti locale.
- [ ] Data mock memakai ID stabil dan `List` untuk daftar besar.
- [ ] Aksi tulis punya optimistic update + rollback bila gagal.
- [ ] `bun run typecheck` bersih.
- [ ] Diuji di iOS simulator + Android emulator (min. 1 device fisik untuk fitur kamera).
- [ ] Tidak ada regresi performa scroll (< 16 ms/frame).

---

## Risiko jadwal

| Risiko | Mitigasi |
|--------|----------|
| Kamera/media picker belum ada di SDK | Buat module di Sprint 3 (paralel), uji lebih awal |
| Push notification butuh native work | Jadwalkan Sprint 9; sementara WebSocket + polling |
| Perubahan approval matrix dari klien | Simpan sebagai data, bukan kode; review di Sprint 5 |
| Scope creep finance | Tegaskan finance = read/approval saja di v1 |
| Data backend belum siap | Mock repository = kontrak; integrasi tidak mengubah layar |
