# Modul 2 — Procurement & Purchase Order

**Tujuan:** melacak permintaan material (PR) sampai barang diterima di site (GRN), dengan approval
berjenjang sesuai nilai dan visibilitas status pengiriman.

**Pengguna utama:** Site Engineer, Procurement Officer, Warehouse/Site Receiver, PM, Finance

---

## 1. Entitas

### Vendor

| Field | Tipe | Catatan |
|-------|------|---------|
| `id`, `code` | string | |
| `name` | string | |
| `category` | `material \| subcontractor \| service \| rental` | |
| `contactName`, `phone`, `email` | string | |
| `address`, `city` | string | |
| `rating` | number 1–5 | evaluasi |
| `status` | `active \| blacklist \| inactive` | |
| `npwp` | string? | |

### PurchaseRequest (PR)

| Field | Tipe | Catatan |
|-------|------|---------|
| `id`, `number` | string | `PR-2026-0123` |
| `projectId`, `wbsId` | string | charge code |
| `requesterId` | string | |
| `neededBy` | ISO date | tanggal butuh di site |
| `priority` | `low \| normal \| urgent` | |
| `status` | `draft \| submitted \| approved \| rejected \| converted \| closed` | |
| `items` | PRItem[] | |
| `total` | Money | estimasi |
| `justification` | string | |
| `attachments` | Attachment[] | spesifikasi, gambar |

### PRItem

`{ id, description, materialCode?, qty, unit, estimatedPrice: Money, wbsId? }`

### PurchaseOrder (PO)

| Field | Tipe | Catatan |
|-------|------|---------|
| `id`, `number` | string | `PO-2026-0456` |
| `prId`, `projectId`, `vendorId` | string | |
| `status` | `draft \| issued \| partially-delivered \| delivered \| closed \| cancelled` | |
| `orderDate`, `expectedDate` | ISO date | |
| `items` | POItem[] | qty ordered vs received |
| `total` | Money | |
| `incoterms`, `paymentTerms` | string? | |
| `currency` | `IDR \| USD` | |

### POItem

`{ id, description, qty, unit, unitPrice: Money, receivedQty, materialCode? }`

### GoodsReceipt (GRN)

| Field | Tipe |
|-------|------|
| `id`, `number` | string |
| `poId`, `projectId` | string |
| `receivedDate` | ISO date |
| `receivedById` | string |
| `location` | string (warehouse/site) |
| `items` | `{ poItemId, receivedQty, condition: 'ok' \| 'damaged' \| 'short' }[]` |
| `notes`, `photos` | |
| `status` | `draft \| posted \| rejected` |

---

## 2. Layar

### 2.1 Procurement Home (tab More)

```
┌─────────────────────────────────────┐
│ ← Procurement                       │
│ ┌───────────┬───────────┬─────────┐ │
│ │ PR open   │ PO open   │ Vendor  │ │
│ │    12     │    8      │   34    │ │
│ └───────────┴───────────┴─────────┘ │
│ [PR][PO][Vendor][GRN]               │
├─────────────────────────────────────┤
│ Perlu tindakan                      │
│ • PR-2026-0123 menunggu approve     │
│ • PO-2026-0456 jatuh tempo 3 hari   │
│                                     │
│ PO terbaru                          │
│ PO-2026-0456  PT Baja Prima         │
│ Rp 245 jt     ▓▓▓▓▓▓░░ 70% received │
└─────────────────────────────────────┘
```

### 2.2 PR List & Detail

- List: filter status, project, search nomor/deskripsi.
- Detail: header status + stepper (`Submitted → Approved → PO`), item table (qty, harga, subtotal),
  total, justifikasi, lampiran, riwayat approval.
- Aksi berdasarkan peran: **Submit**, **Approve/Reject** (dengan komentar), **Buat PO**.

```
┌─────────────────────────────────────┐
│ ← PR-2026-0123           ● submitted│
│ Piping material — Segmen C          │
│ Butuh: 20 Des 2026 · Urgent         │
│ ●───●───○                           │
│ Submit Approve  PO                  │
├─────────────────────────────────────┤
│ 12" Elbow LR 90°    24 ea   Rp 18 jt│
│ 12" Flange WN RF    48 ea   Rp 32 jt│
│ …                                   │
│ Total estimasi        Rp 245 jt     │
├─────────────────────────────────────┤
│ [  Reject  ]      [    Approve    ] │
└─────────────────────────────────────┘
```

### 2.3 PO List & Detail

- List menampilkan: nomor, vendor, nilai, progress penerimaan, due date, status chip.
- Detail: info vendor (tap → vendor detail), item dengan kolom **ordered / received / outstanding**,
  jadwal pengiriman, dokumen.
- Aksi: **Terima material** (buat GRN), **Hubungi vendor** (tel/email), **Lihat PR asal**.

### 2.4 GRN Form

```
┌─────────────────────────────────────┐
│ ← Terima material — PO-2026-0456    │
│ Tanggal    10 Des 2026              │
│ Lokasi     [ Site Warehouse ▾ ]     │
│                                     │
│ Item                                │
│ 12" Elbow   ordered 24  [ 24 ] ok   │
│ 12" Flange  ordered 48  [ 40 ] short│
│                                     │
│ Catatan  [ … ]                      │
│ Foto     [+ Tambah]                 │
│ [  Simpan draft  ] [  Post GRN  ]   │
└─────────────────────────────────────┘
```

- `receivedQty` ≤ outstanding (kecuali over-delivery dengan flag khusus).
- Conditional item `short`/`damaged` wajib catatan.
- Post GRN → update `receivedQty` PO & status (`partially-delivered`/`delivered`).
- Offline: GRN masuk outbox; dicek duplikat via `poId+receivedDate+clientId`.

### 2.5 Vendor

- List: nama, kategori, rating, status, jumlah PO aktif.
- Detail: kontak, alamat, rating, PO terakhir, dokumen legal (NPWP, SIUP) status.

---

## 3. Status flow

```
PR: Draft → Submitted → Approved → Converted(to PO) → Closed
                  └── Rejected → Draft

PO: Draft → Issued → Partially Delivered → Delivered → Closed
                                 └── Cancelled (dengan alasan)

GRN: Draft → Posted
```

Aturan:
- PR tidak bisa diedit setelah `submitted` (harus reject/withdraw).
- Satu PR dapat menghasilkan 1..n PO (partial award).
- PO hanya bisa `Issued` setelah semua approval sesuai threshold selesai.
- GRN `Posted` tidak dapat diedit; koreksi via GRN reversal (fase lanjut).
- Invoice vendor mensyaratkan minimal satu GRN `Posted`.

---

## 4. Approval matrix

| Nilai PO | Approver |
|----------|----------|
| < Rp 50 jt | PM |
| Rp 50 jt – 500 jt | PM + Procurement Manager |
| > Rp 500 jt | PM + Procurement Manager + Direksi |
| Urgent (di atas threshold) | + notifikasi Direksi, SLA 4 jam |

- Delegasi saat approver cuti (lihat modul 6).
- SLA reminder H-0 dan eskalasi H+1.

---

## 5. KPI

| KPI | Definisi |
|-----|----------|
| PR cycle time | rata-rata submitted → approved |
| PO outstanding value | Σ nilai PO issued yang belum delivered |
| On-time delivery | % PO delivered ≤ expectedDate |
| PR rejection rate | rejected / submitted |
| Vendor rating | rata-rata rating vendor aktif |

---

## 6. Acceptance criteria

- [ ] PR dibuat dari project/WBS, item bisa tambah/hapus, total terhitung otomatis.
- [ ] Approval PR mengikuti threshold & peran; reject wajib alasan.
- [ ] PO ter-generate dari PR approved, nomor otomatis, status ter-update.
- [ ] GRN memvalidasi outstanding, mendukung partial & short/damaged.
- [ ] Posting GRN mengubah status PO dan progress penerimaan di list.
- [ ] PR/PO/GRN bisa dibuat offline dan tersinkron dengan indikator jelas.
