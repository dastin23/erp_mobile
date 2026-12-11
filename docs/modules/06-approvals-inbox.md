# Modul 6 — Approvals / Inbox

**Tujuan:** satu tempat untuk semua yang menunggu tindakan user — approval lintas modul, transmittal
acknowledgment, dan notifikasi — dengan aksi cepat, jejak audit, dan dukungan delegasi.

**Pengguna utama:** Semua peran yang punya wewenang approval (PM, Proc, HSE, HR, Finance, Exec)

---

## 1. Entitas

### ApprovalRequest (generik)

| Field | Tipe | Catatan |
|-------|------|---------|
| `id` | string | |
| `entityType` | `pr \| po \| progress \| timesheet \| document \| invoice \| daily-report \| capa` | |
| `entityId` | string | |
| `projectId` | string? | |
| `title` | string | ringkasan, mis. "PR-2026-0123 · Piping material" |
| `amount` | Money? | untuk threshold |
| `requestedById` | string | |
| `requestedAt` | datetime | |
| `status` | `pending \| approved \| rejected \| cancelled` | |
| `currentStep` | number | 0-based |
| `steps` | ApprovalStep[] | |
| `priority` | `normal \| urgent` | |
| `dueAt` | datetime? | SLA |

### ApprovalStep

`{ id, order, approverId, role, status: 'waiting' | 'active' | 'approved' | 'rejected' | 'skipped', actedAt?, comment? }`

### Delegation

`{ id, fromUserId, toUserId, startAt, endAt, scope: 'all' | 'project', projectId?, active }`

### Notification

| Field | Tipe | Catatan |
|-------|------|---------|
| `id`, `userId` | string | |
| `type` | `approval \| mention \| reminder \| system \| transmittal` | |
| `title`, `body` | string | sudah diterjemahkan? **Tidak** — simpan key + params |
| `entityType`, `entityId` | string? | untuk deep link |
| `createdAt` | datetime | |
| `readAt` | datetime? | |

> **i18n notifikasi:** server mengirim `titleKey`/`bodyKey` + `params` (mis. `{pr: 'PR-2026-0123'}`)
> agar bisa dirender dalam bahasa user. Fallback ke teks mentah bila key tidak dikenal.

### AuditLog

`{ id, entityType, entityId, action, actorId, at, fromStatus, toStatus, comment, device }`

---

## 2. Layar

### 2.1 Inbox (tab Inbox)

```
┌─────────────────────────────────────┐
│ Inbox                        [✓ all]│
│ [ Approvals (5) ][ Notifikasi    ]  │
├─────────────────────────────────────┤
│ Hari ini                            │
│ ┌─────────────────────────────────┐ │
│ │ PR   PR-2026-0123  ● urgent     │ │
│ │ Piping material — Segmen C      │ │
│ │ Rp 245 jt · dari Andi · 2 jam   │ │
│ │ [ Tolak ]            [ Setujui ]│ │
│ └─────────────────────────────────┘ │
│ ┌─────────────────────────────────┐ │
│ │ TS   Timesheet Budi S.          │ │
│ │ 46 j · Piping · 1 hari          │ │
│ │ [ Tolak ]            [ Setujui ]│ │
│ └─────────────────────────────────┘ │
│                                     │
│ Kemarin                             │
│ • Dokumen IFC PIP-DWG-0123 rev B    │
└─────────────────────────────────────┘
```

- Segmented **Approvals / Notifikasi**; badge tab = jumlah pending.
- Grup per hari; item urgent di atas.
- Aksi cepat **Setujui/Tolak** langsung dari kartu (quick action), dengan konfirmasi.
- Pull-to-refresh; update realtime via WebSocket saat app aktif.
- Tap kartu → Approval Detail.

### 2.2 Approval Detail

```
┌─────────────────────────────────────┐
│ ← Approval                          │
│ PR-2026-0123             ● urgent   │
│ Piping material — Segmen C          │
│ Diminta Andi · 2 jam lalu           │
│                                     │
│ Ringkasan                           │
│ 12" Elbow LR 90°  24 ea  Rp 18 jt   │
│ 12" Flange WN RF  48 ea  Rp 32 jt   │
│ Total              Rp 245 jt        │
│                                     │
│ Alur approval                       │
│ ✔ Andi (requester)                  │
│ ● Anda — PM             sekarang    │
│ ○ Procurement Manager               │
│ ○ Direksi (> Rp 500 jt)             │
│                                     │
│ Riwayat & komentar                  │
├─────────────────────────────────────┤
│ Catatan (opsional) [ … ]            │
│ [ Tolak ]        [ Setujui ]        │
└─────────────────────────────────────┘
```

- Menampilkan **ringkasan kontekstual** per tipe entitas (item PR, dokumen + rev, jam timesheet,
  progress delta).
- **Approve/Reject** wajib konfirmasi; reject wajib komentar.
- **Delegasikan** ke user lain (dengan masa berlaku) bila approver tidak tersedia.
- **Lihat entitas asli** (deep link ke detail PR/PO/dokumen).
- Setelah aksi: item hilang dari daftar pending, toast, dan langkah berikutnya otomatis aktif.
- Offline: aksi masuk outbox dengan status "menunggu kirim"; tidak bisa approve item yang sudah
  diubah orang lain (cek versi saat sinkron).

### 2.3 Notifikasi

- List read/unread, filter tipe, "tandai semua dibaca".
- Tap → deep link ke entitas.
- Pengaturan notifikasi per tipe (Settings).

### 2.4 Riwayat Approval

- Filter: tipe, project, status, periode.
- Menampilkan siapa, kapan, keputusan, komentar — untuk audit.

---

## 3. Alur approval generik

1. Entitas di-submit → engine membuat `ApprovalRequest` + `steps` berdasarkan matrix (nilai, tipe,
   project).
2. Step pertama `active`; approver menerima notifikasi.
3. Approve → step `approved`, step berikutnya `active`.
4. Reject → request `rejected`, entitas kembali `draft`/`rejected` sesuai modul.
5. Semua step approved → request `approved`; modul melakukan efek (mis. PR → converted).
6. SLA lewat → reminder; lewat 1 hari → eskalasi ke atasan approver.
7. Requester dapat membatalkan selama belum ada keputusan.

---

## 4. Aturan bisnis

| Aturan | Detail |
|--------|--------|
| Satu aksi per item | Approver tidak bisa approve dua kali; aksi idempoten |
| Segregation of duties | Requester tidak boleh menjadi approver step manapun |
| Delegasi | Hanya untuk periode tertentu; tercatat di audit |
| Threshold | Dievaluasi ulang bila nilai entitas berubah |
| Audit | Tidak ada penghapusan; koreksi = entri baru |
| Realtime | WebSocket saat foreground; polling ringan saat resume |

---

## 5. KPI

| KPI | Definisi |
|-----|----------|
| Pending by user | jumlah approval aktif |
| Avg approval time | requestedAt → final action |
| SLA compliance | % selesai ≤ dueAt |
| Rejection rate | rejected / decided |
| Bottleneck | step dengan waktu tunggu terlama |

---

## 6. Acceptance criteria

- [ ] Inbox menampilkan approval & notifikasi dari semua modul, terurut prioritas.
- [ ] Quick approve/reject dari kartu dengan konfirmasi; reject wajib komentar.
- [ ] Detail menampilkan ringkasan entitas + stepper approval + riwayat.
- [ ] Delegasi berfungsi dan tercatat.
- [ ] Aksi offline masuk antrean dan disinkronkan dengan cek versi.
- [ ] Badge tab akurat dan update realtime saat app aktif.
- [ ] Notifikasi dirender dari key + params sesuai bahasa aktif.
