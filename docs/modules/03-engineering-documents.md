# Modul 3 — Engineering Documents

**Tujuan:** memastikan semua dokumen engineering (drawing, datasheet, procedure, manual) punya
status revisi yang jelas, terdistribusi ke pihak yang tepat, dan dapat ditemukan dalam hitungan detik
dari HP — tanpa menggantikan EDMS di desktop.

**Pengguna utama:** Lead Engineer, Document Controller, QA/QC, PM, Site Engineer

---

## 1. Entitas

### Document

| Field | Tipe | Catatan |
|-------|------|---------|
| `id`, `number` | string | `PRJ-014-PIP-DWG-0123` |
| `projectId` | string | |
| `discipline` | `civil \| mechanical \| piping \| electrical \| instrument \| process \| HSE` | |
| `type` | `drawing \| datasheet \| procedure \| report \| manual \| certificate` | |
| `title` | string | |
| `currentRevision` | string | `A`, `B`, `0`, `1` |
| `status` | `wip \| ifa \| ifc \| ifd \| as-built \| superseded` | |
| `ownerId` | string | engineer pemilik |
| `dueDate` | ISO date? | target issue |
| `tags` | string[] | |
| `attachment` | Attachment? | versi terkini |
| `purpose` | `review \| construction \| information \| approval` | |

### Revision

`{ id, documentId, rev, status, issuedAt, issuedBy, file: Attachment, changeNote }`

### Transmittal

| Field | Tipe | Catatan |
|-------|------|---------|
| `id`, `number` | string | `TRN-2026-0088` |
| `projectId` | string | |
| `to` | `{ name, company, email }` | penerima |
| `documentIds` | string[] | |
| `purpose` | `for-approval \| for-construction \| for-information` | |
| `sentAt`, `dueAt` | ISO date | |
| `status` | `sent \| acknowledged \| overdue \| closed` | |
| `acknowledgedBy`, `acknowledgedAt` | | |
| `note` | string? | |

### DocumentComment / ReviewMark

`{ id, documentId, revisionId, authorId, body, page?, createdAt, resolved }`

---

## 2. Layar

### 2.1 Documents Home (tab More) & Project Docs tab

```
┌─────────────────────────────────────┐
│ ← Documents                         │
│ [cari nomor / judul]                │
│ [Semua][Drawing][Datasheet][Proc.]  │
├─────────────────────────────────────┤
│ Menunggu ack (4)                    │
│ ▸ TRN-2026-0088  PT Rekayasa        │
│   due 12 Des · 3 dokumen            │
│                                     │
│ Terlambat (2)                       │
│ ▸ PIP-DWG-0123 rev B   due 8 Des    │
│                                     │
│ Terbaru                             │
│ PIP-DWG-0123  Piping GA — Segmen C  │
│ Rev B · IFC · 10 Des 2026           │
└─────────────────────────────────────┘
```

### 2.2 Document List

- Search nomor/judul/tag; filter discipline, type, status, project.
- Row: nomor, judul, rev, status chip, due/issued date, indikator lampiran.
- Sort: terbaru, due date, nomor.
- Registry view: di project hub (Docs tab) otomatis terfilter project.

### 2.3 Document Detail

```
┌─────────────────────────────────────┐
│ ← PIP-DWG-0123                      │
│ Piping GA — Segmen C                │
│ Piping · Drawing · Rev B            │
│ ● IFC                               │
│                                     │
│ [ Lihat dokumen ]  [ Bagikan ]      │
├─────────────────────────────────────┤
│ Revisi                              │
│ B  IFC   10 Des 2026   [Lihat]      │
│ A  IFA   28 Nov 2026   [Lihat]      │
│ 0  IFA   10 Nov 2026   [Lihat]      │
├─────────────────────────────────────┤
│ Transmittal                         │
│ TRN-0088 → PT Rekayasa  ● ack       │
├─────────────────────────────────────┤
│ Komentar (3)                        │
└─────────────────────────────────────┘
```

- Aksi: buka PDF (viewer native/OS share), tandai revisi, kirim transmittal, komentar.
- Preview PDF pada fase 1 memakai **native document viewer app-local** atau share sheet; bukan
  renderer.

### 2.4 Transmittal

- List & detail transmittal: penerima, daftar dokumen + rev saat dikirim, purpose, due date.
- Aksi: **Acknowledge** (penerima internal), **Kirim ulang**, **Tutup**.
- Status overdue dihitung otomatis dari `dueAt`.

### 2.5 Transmittal Acknowledgment (dari Inbox)

Satu tap: konfirmasi diterima → status `acknowledged`, tercatat siapa & kapan. Bisa menambah catatan.

---

## 3. Status flow

```
Document: WIP → IFA → IFC → IFD/As-Built → Superseded
```

- Revisi naik saat ada perubahan; revisi lama menjadi `superseded` dan tetap bisa dilihat.
- `IFC` mewajibkan approval Lead Engineer → QA/QC → PM (modul 6).
- Dokumen `IFC` tidak boleh diedit; perubahan = revisi baru.

```
Transmittal: Sent → Acknowledged → Closed
                    └── Overdue (otomatis bila lewat dueAt)
```

---

## 4. Aturan bisnis

1. Nomor dokumen unik per project; format mengikuti `document numbering procedure` perusahaan.
2. Satu dokumen hanya punya satu revisi aktif; revisi lain read-only.
3. Transmittal menyimpan snapshot revisi yang dikirim (bukan menunjuk revisi terbaru).
4. `dueDate` lewat & status belum IFC/IFD → masuk daftar **overdue** (dashboard).
5. Penerima transmittal eksternal memakai link aman (signed URL) — bukan unduhan publik.
6. Komentar dapat di-resolve; audit trail tidak dihapus.

---

## 5. KPI

| KPI | Definisi |
|-----|----------|
| Document issue rate | dokumen issued / minggu |
| Overdue documents | dueDate lewat & belum issued |
| Transmittal ack rate | acknowledged / sent |
| Avg ack time | sentAt → acknowledgedAt |
| Rev cycle time | waktu antar revisi |

---

## 6. Acceptance criteria

- [ ] Register dokumen bisa dicari & difilter < 1 dtk dari 2.000 dokumen (list recycled).
- [ ] Detail menampilkan seluruh riwayat revisi dan status terkini.
- [ ] Transmittal dapat dibuat, dikirim, dan di-acknowledge dari Inbox.
- [ ] Status overdue dihitung otomatis dan muncul di dashboard.
- [ ] Metadata dokumen ter-cache offline; membuka file memerlukan koneksi (dengan pesan jelas).
- [ ] Semua label bilingual; nomor & rev tidak diterjemahkan.
