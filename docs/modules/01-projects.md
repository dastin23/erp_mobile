# Modul 1 — Projects & Progress

**Tujuan:** memberi PM, site engineer, dan eksekutif gambaran progress fisik proyek EPCI terhadap
rencana, dengan input harian dari lapangan dan verifikasi berjenjang.

**Pengguna utama:** PM, Site Engineer/Supervisor, QA/QC, Executive

---

## 1. Entitas

### Project

| Field | Tipe | Catatan |
|-------|------|---------|
| `id` | string | stabil |
| `code` | string | mis. `PRJ-2026-014` |
| `name` | string | nama proyek |
| `client` | string | pemilik proyek |
| `location` | string | site/kota |
| `status` | `planning \| active \| on-hold \| completed \| cancelled` | |
| `health` | `on-track \| at-risk \| delayed` | dihitung dari SPI & milestone |
| `startDate`, `endDate` | ISO date | kontrak |
| `contractValue` | Money | |
| `progressPlanned` | number 0–100 | bobot rencana sampai hari ini |
| `progressActual` | number 0–100 | bobot aktual terverifikasi |
| `spi` | number | schedule performance index = actual/planned |
| `managerId` | string | PM |
| `memberIds` | string[] | tim |
| `imageUrl` | string? | foto proyek |

### WBSNode

| Field | Tipe | Catatan |
|-------|------|---------|
| `id`, `projectId` | string | |
| `parentId` | string? | hierarki 2–3 level |
| `code` | string | mis. `3.2.1` |
| `name` | string | mis. "Piping Erection" |
| `weight` | number | % terhadap total proyek; jumlah anak = bobot parent |
| `plannedPercent` | number | rencana berjalan |
| `actualPercent` | number | aktual terverifikasi |
| `discipline` | `civil \| mechanical \| piping \| electrical \| instrument \| HSE` | |

### ProgressEntry

| Field | Tipe | Catatan |
|-------|------|---------|
| `id`, `projectId`, `wbsId` | string | |
| `date` | ISO date | tanggal pekerjaan |
| `percent` | number | tambahan progress (delta) |
| `quantity` | number? | volume (mis. 120 m pipa) |
| `unit` | string? | `m`, `m2`, `m3`, `unit`, `lot` |
| `note` | string? | |
| `photos` | Attachment[] | |
| `submittedBy` | string | |
| `status` | `draft \| submitted \| verified \| approved \| rejected` | |
| `verifiedBy`, `verifiedAt` | string?, date? | QA/QC |
| `approvedBy`, `approvedAt` | string?, date? | PM |
| `rejectReason` | string? | |

### Milestone

| Field | Tipe |
|-------|------|
| `id`, `projectId` | string |
| `name` | string (mis. "Mechanical Completion") |
| `dueDate` | ISO date |
| `status` | `pending \| done \| late` |
| `weight` | number |

### SCurvePoint

`{ projectId, period: 'YYYY-MM', plannedCumulative, actualCumulative }`

---

## 2. Layar

### 2.1 Project List

```
┌─────────────────────────────────────┐
│ Projects                    [cari]  │
│ [Semua] [Aktif] [At-risk] [Selesai] │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ PRJ-2026-014        ● on-track  │ │
│ │ Pipeline Segmen C               │ │
│ │ Pertamina · Balikpapan          │ │
│ │ ▓▓▓▓▓▓▓▓▓░░░░░  62%  plan 58%   │ │
│ │ Selesai 30 Jun 2027   SPI 1.07  │ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ PRJ-2025-031        ● at-risk   │ │
│ │ …                               │ │
└─────────────────────────────────────┘
```

- `List` dengan `refreshControl`, `estimatedItemSize` ±140.
- Filter = chip row (horizontal `ScrollView`).
- Search judul/kode/client.
- Row menampilkan `ProgressBar` ganda: aktual (navy) & plan (garis).
- Tap → Project Detail.

### 2.2 Project Detail (hub)

```
┌─────────────────────────────────────┐
│ ← Pipeline Segmen C        [⋯]      │
│ Pertamina · Balikpapan       ● on-track│
│ ┌─────────┬─────────┬───────────┐   │
│ │ 62%     │ 58%     │ Rp 1,25 T │   │
│ │ Aktual  │ Rencana │ Kontrak   │   │
│ └─────────┴─────────┴───────────┘   │
│ [Overview][Progress][Docs][Proc][HSE]│
├─────────────────────────────────────┤
│ Milestone terdekat                  │
│ ▸ Hydrotest Segmen C   12 Jan 2027  │
│ ▸ Mechanical Completion 30 Mar 2027 │
│                                     │
│ Progress per disiplin               │
│ Civil        ▓▓▓▓▓▓▓▓▓░ 88%        │
│ Piping       ▓▓▓▓▓▓░░░░ 61%        │
│ Electrical   ▓▓▓▓░░░░░░ 42%        │
│                                     │
│ Isu terbuka (3)                     │
└─────────────────────────────────────┘
```

Sections (segmented control, state per project):
- **Overview** — KPI strip, milestone, progress per disiplin, isu, tim.
- **Progress** — S-curve ringkas + daftar WBS + tombol "Input progress" / "Verifikasi".
- **Docs** — ringkasan dokumen (lihat modul 3).
- **Procurement** — ringkasan PO & PR (lihat modul 2).
- **HSE** — ringkasan insiden & observasi (lihat modul 4).
- **Team** — anggota + peran.

### 2.3 WBS Progress (di tab Progress)

- Tree 3 level, expand/collapse.
- Tiap baris: kode, nama, bobot, bar aktual vs plan, chip status.
- Baris `submitted` diberi penanda "menunggu verifikasi".
- Tombol mengambang/aksi **Input progress** (Site Eng) atau **Verifikasi** (QA/QC, bila ada item).

### 2.4 Progress Entry (form)

```
┌─────────────────────────────────────┐
│ ← Input progress                    │
│ WBS   3.2.1 Piping Erection   ▾     │
│ Tanggal        10 Des 2026     ▾    │
│ Progress tambahan  [ 2.5 ] %        │
│ Volume (opsional)  [ 120 ] [m ▾]    │
│ Catatan                             │
│ ┌─────────────────────────────────┐ │
│ │ Erection 12 spool line C-04 ... │ │
│ └─────────────────────────────────┘ │
│ Foto bukti   [+ Tambah foto]        │
│                                     │
│ [   Simpan draft   ] [  Submit  ]   │
└─────────────────────────────────────┘
```

- Validasi: percent 0.1–100, wajib WBS & tanggal; foto opsional (fase awal; kamera menyusul).
- Draft auto-save (MMKV) per `projectId+wbsId+date`.
- Submit offline → masuk outbox, status lokal "menunggu kirim".
- Setelah submit, tampilkan total progress WBS yang baru (preview) sebelum konfirmasi.

### 2.5 Progress Verification

- Daftar entry `submitted` untuk project (tim QA/QC).
- Detail entry: foto, catatan, dampak ke bobot proyek.
- Aksi: **Verifikasi** / **Reject** (+ alasan wajib). Setelah verified, PM bisa approve bila diperlukan.

### 2.6 S-Curve

- Grafik planned vs actual kumulatif per bulan (bar chart native fase 1; line chart native fase 3).
- Tabel periode: planned %, actual %, deviasi, SPI.
- Filter periode (semua / 6 bulan / tahun berjalan).
- Ringkasan: SPI, deviasi terbesar, milestone berisiko.

---

## 3. Status flow

```
ProgressEntry: Draft → Submitted → Verified (QA/QC) → Approved (PM) → (periode Locked)
                             └── Rejected (alasan) → Draft
```

- Verified menambah `actualPercent` pada WBS & parent (bobot).
- Locked setelah closing periode (server-side); koreksi = entry adjustment bertanda negatif + catatan.

---

## 4. Aturan bisnis

1. `progressActual` proyek = Σ (weight × actual) seluruh WBS leaf.
2. `spi` = `progressActual / progressPlanned`; `< 0.95` → `at-risk`, `< 0.85` → `delayed` (dapat
   dikonfigurasi).
3. Milestone `late` bila `dueDate < today` dan belum `done`.
4. Setiap entry harus punya jejak: siapa input, siapa verifikasi, kapan.
5. Progress tidak boleh turun lewat entry normal; gunakan adjustment.
6. Foto disimpan sebagai referensi; minimal 1 foto untuk progress > 5% (kebijakan dapat diubah).

---

## 5. KPI & widget

| KPI | Sumber |
|-----|--------|
| Portfolio progress | rata-rata berbobot `progressActual` project aktif |
| Project at-risk / delayed | count by `health` |
| SPI per project | `progressActual / progressPlanned` |
| Milestone terlambat | milestone `late` |
| Entry menunggu verifikasi | count `submitted` |

---

## 6. Acceptance criteria

- [ ] Daftar project filter + search berfungsi, 60 fps pada 500 project.
- [ ] Project hub menampilkan 6 seksi tanpa reload halaman.
- [ ] Input progress tervalidasi, draft tersimpan, dan bisa submit offline.
- [ ] QA/QC dapat verify/reject dengan alasan; progress parent ikut ter-update.
- [ ] S-curve menampilkan planned vs actual dan tabel deviasi.
- [ ] Semua teks & format tanggal/uang mengikuti locale aktif.
