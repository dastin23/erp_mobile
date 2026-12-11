# Membahana — Model Data

Dokumen ini adalah acuan tunggal untuk tipe domain di `src/domain/`. Pada fase mock, semua bentuk di
sini diimplementasikan sebagai TypeScript interface + data contoh; pada fase integrasi, bentuk ini
dipetakan ke API.

---

## 1. Tipe bersama (shared)

```ts
type ID = string
type ISODate = string        // '2026-12-10'
type ISODateTime = string    // '2026-12-10T09:42:00+08:00'
type Currency = 'IDR' | 'USD'

type Money = { amount: number; currency: Currency }  // amount = minor unit (sen/cent)

type Attachment = {
  id: ID
  name: string
  mime: string
  size: number
  url?: string          // signed URL, online saja
  localUri?: string     // file lokal (outbox)
  thumbnailUrl?: string
}

type LocalizedText = { id: string; en: string }

type SyncState = 'synced' | 'pending' | 'conflict' | 'failed'

type AuditFields = {
  createdAt: ISODateTime
  updatedAt: ISODateTime
  createdBy: ID
  updatedBy: ID
  version: number       // optimistic concurrency
}
```

**Konvensi ID:** `prj_`, `wbs_`, `doc_`, `trn_`, `pr_`, `po_`, `grn_`, `ven_`, `emp_`, `ts_`,
`inc_`, `obs_`, `cap_`, `apr_`, `ntf_`, `att_` + ULID/cuid.

**Uang:** selalu integer minor unit. `1250000000` IDR = Rp 1.250.000.000. Format hanya di layer UI.

**Waktu:** server menyimpan UTC; app menampilkan zona waktu project (`Asia/Jakarta` dll).

---

## 2. Peta relasi

```
Company/Project
  │
  ├── WBSNode ──< ProgressEntry
  ├── Milestone
  ├── DailyReport ──< ManpowerLine
  ├── Document ──< Revision
  │        └──< TransmittalLine >── Transmittal
  ├── PurchaseRequest ──< PRItem
  │        └──< PurchaseOrder ──< POItem ──< GoodsReceiptLine
  ├── Incident ──< CAPA
  ├── HSEObservation
  ├── ToolboxMeeting
  ├── Timesheet ──< TimesheetEntry >── Employee
  └── ApprovalRequest ──< ApprovalStep
             ▲
             └── (entityType, entityId) menunjuk ke PR/PO/Document/Timesheet/…

User ──< ApprovalStep
User ──< Delegation >── User
User ──< Notification
User ──< AuditLog
```

---

## 3. Katalog entitas

### 3.1 Organisasi & akses

| Entitas | Field inti | Relasi |
|---------|------------|--------|
| `User` | `id, name, email, phone, role, avatarUrl, locale, active` | member project, approver |
| `Company` | `id, name, type: 'owner'\|'contractor'\|'vendor', npwp, address` | — |
| `ProjectMember` | `id, projectId, userId, projectRole, scope` | User ↔ Project |
| `Delegation` | `id, fromUserId, toUserId, startAt, endAt, scope, projectId?` | User ↔ User |

`Role` (global): `executive | pm | site-engineer | qaqc | procurement | warehouse | hse | hr | finance | admin`

### 3.2 Project & progress

| Entitas | Field inti |
|---------|------------|
| `Project` | `id, code, name, client, location, timezone, status, health, startDate, endDate, contractValue, progressPlanned, progressActual, spi, managerId, imageUrl` |
| `WBSNode` | `id, projectId, parentId, code, name, weight, plannedPercent, actualPercent, discipline, order` |
| `ProgressEntry` | `id, projectId, wbsId, date, percent, quantity?, unit?, note?, photos, submittedBy, status, verifiedBy?, verifiedAt?, approvedBy?, approvedAt?, rejectReason?, sync` |
| `Milestone` | `id, projectId, name, dueDate, weight, status` |
| `SCurvePoint` | `projectId, period, plannedCumulative, actualCumulative` |

### 3.3 Procurement

| Entitas | Field inti |
|---------|------------|
| `Vendor` | `id, code, name, category, contactName, phone, email, address, city, rating, status, npwp` |
| `PurchaseRequest` | `id, number, projectId, wbsId, requesterId, neededBy, priority, status, items, total, justification, attachments` |
| `PRItem` | `id, prId, description, materialCode?, qty, unit, estimatedPrice, wbsId?` |
| `PurchaseOrder` | `id, number, prId, projectId, vendorId, status, orderDate, expectedDate, items, total, incoterms?, paymentTerms?, currency` |
| `POItem` | `id, poId, description, materialCode?, qty, unit, unitPrice, receivedQty` |
| `GoodsReceipt` | `id, number, poId, projectId, receivedDate, receivedById, location, items, notes, photos, status` |
| `GRNLine` | `id, grnId, poItemId, receivedQty, condition` |

### 3.4 Engineering documents

| Entitas | Field inti |
|---------|------------|
| `Document` | `id, number, projectId, discipline, type, title, currentRevision, status, ownerId, dueDate?, tags, purpose, attachment` |
| `Revision` | `id, documentId, rev, status, issuedAt, issuedBy, file, changeNote` |
| `Transmittal` | `id, number, projectId, to, documentIds, purpose, sentAt, dueAt, status, acknowledgedBy?, acknowledgedAt?, note?` |
| `TransmittalLine` | `id, transmittalId, documentId, revisionId` (snapshot) |
| `DocumentComment` | `id, documentId, revisionId, authorId, body, page?, resolved, createdAt` |

### 3.5 HSE & daily report

| Entitas | Field inti |
|---------|------------|
| `DailyReport` | `id, projectId, date, weather, manpower[], equipment[], workDone, issues?, visitors?, photos, reportedById, status, approvedById?, sync` |
| `ManpowerLine` | `id, dailyReportId, discipline, count` |
| `HSEObservation` | `id, projectId, date, time, location, category, description, severity, photos, reportedById, status, assignedToId?, dueDate?, closedAt?` |
| `Incident` | `id, number, projectId, occurredAt, type, severity, location, description, immediateAction, personsInvolved[], photos, reportedById, status, investigation?, capa[]` |
| `CAPA` | `id, incidentId, type, action, ownerId, dueDate, status, verifiedById?, evidence[]` |
| `ToolboxMeeting` | `id, projectId, date, topic, presenterId, attendees, photos, notes` |

### 3.6 HR

| Entitas | Field inti |
|---------|------------|
| `Employee` | `id, employeeNo, name, role, discipline, type, vendorId?, projectIds, active, photoUrl?` |
| `Timesheet` | `id, employeeId, projectId, periodStart, periodEnd, status, totalHours, totalOvertime, submittedById?, submittedAt?, approvedById?, approvedAt?, rejectReason?` |
| `TimesheetEntry` | `id, timesheetId, date, workCode, hours, shift, note?` |
| `Attendance` | `id, employeeId, projectId, date, checkIn?, checkOut?, source` |

### 3.7 Approval & notifikasi

| Entitas | Field inti |
|---------|------------|
| `ApprovalRequest` | `id, entityType, entityId, projectId?, title, amount?, requestedById, requestedAt, status, currentStep, steps, priority, dueAt?` |
| `ApprovalStep` | `id, requestId, order, approverId, role, status, actedAt?, comment?` |
| `Notification` | `id, userId, type, titleKey, bodyKey, params, entityType?, entityId?, createdAt, readAt?` |
| `AuditLog` | `id, entityType, entityId, action, actorId, at, fromStatus?, toStatus?, comment?, device` |

### 3.8 Finance (fase lanjut, disiapkan di tipe)

| Entitas | Field inti |
|---------|------------|
| `Invoice` | `id, number, projectId, vendorId?, type: 'ap'\|'ar', amount, dueDate, status` |
| `ProgressBilling` | `id, projectId, period, percent, amount, status` |

---

## 4. Enum status (satu sumber)

```ts
type ProjectStatus   = 'planning' | 'active' | 'on-hold' | 'completed' | 'cancelled'
type ProjectHealth   = 'on-track' | 'at-risk' | 'delayed'
type ProgressStatus  = 'draft' | 'submitted' | 'verified' | 'approved' | 'rejected'
type PRStatus        = 'draft' | 'submitted' | 'approved' | 'rejected' | 'converted' | 'closed'
type POStatus        = 'draft' | 'issued' | 'partially-delivered' | 'delivered' | 'closed' | 'cancelled'
type GRNStatus       = 'draft' | 'posted' | 'rejected'
type DocStatus       = 'wip' | 'ifa' | 'ifc' | 'ifd' | 'as-built' | 'superseded'
type TransmittalStatus = 'sent' | 'acknowledged' | 'overdue' | 'closed'
type ReportStatus    = 'draft' | 'submitted' | 'approved' | 'returned'
type ObsStatus       = 'open' | 'in-progress' | 'closed'
type IncidentStatus  = 'reported' | 'investigating' | 'capa' | 'closed'
type CAPAStatus      = 'open' | 'done' | 'verified'
type TimesheetStatus = 'draft' | 'submitted' | 'approved' | 'rejected' | 'locked'
type ApprovalStatus  = 'pending' | 'approved' | 'rejected' | 'cancelled'
type StepStatus      = 'waiting' | 'active' | 'approved' | 'rejected' | 'skipped'
```

Setiap enum punya peta label bilingual di `src/i18n` (mis. `status.po.issued`).

---

## 5. Approver matrix sebagai data

Jangan hard-code threshold di layar. Simpan sebagai konfigurasi yang bisa diubah:

```ts
type ApprovalRule = {
  entityType: ApprovalRequest['entityType']
  minAmount?: number          // minor unit, inklusif
  maxAmount?: number
  steps: { role: Role; optional?: boolean }[]
}
```

Contoh:

```ts
[
  { entityType: 'pr', maxAmount: 50_000_000_00, steps: [{ role: 'pm' }] },
  { entityType: 'pr', minAmount: 50_000_000_00, maxAmount: 500_000_000_00,
    steps: [{ role: 'pm' }, { role: 'procurement' }] },
  { entityType: 'pr', minAmount: 500_000_000_00,
    steps: [{ role: 'pm' }, { role: 'procurement' }, { role: 'executive' }] },
  { entityType: 'timesheet', steps: [{ role: 'pm' }, { role: 'hr' }] },
  { entityType: 'document', steps: [{ role: 'qaqc' }, { role: 'pm' }] },
]
```

---

## 6. Data contoh (mock) yang perlu disiapkan

| Entitas | Jumlah | Catatan |
|---------|--------|---------|
| User | 12 | 1 per peran + beberapa site engineer |
| Project | 6 | 3 aktif (1 on-track, 1 at-risk, 1 delayed), 2 selesai, 1 planning |
| WBSNode | ~40 per project | 3 level, disiplin campuran |
| ProgressEntry | ~120 | campuran status draft→approved |
| Milestone | 5–8 per project | beberapa late |
| SCurvePoint | 24 per project | 2 tahun bulanan |
| Vendor | 20 | material & subcon |
| PR | 18 | 5 pending approval |
| PO | 14 | 4 partially delivered, 2 overdue |
| GRN | 10 | beberapa short/damaged |
| Document | 60 | drawing/datasheet/procedure |
| Transmittal | 12 | 4 menunggu ack, 2 overdue |
| DailyReport | 30 | 1 project punya gap untuk uji reminder |
| Observation | 25 | 6 open, 3 overdue |
| Incident | 4 | 1 major dengan CAPA |
| Employee | 80 | staff/daily/subcon |
| Timesheet | 30 | 5 submitted |
| ApprovalRequest | 20 | lintas tipe, 2 urgent |

Mock harus mendukung: pagination, filter, search, dan simulasi latency/error agar semua state UI
(loading/empty/error/offline) bisa diuji.

---

## 7. Aturan integritas (untuk backend nanti)

1. `PR.status = converted` ⇒ minimal 1 PO menunjuk PR tersebut.
2. `POItem.receivedQty ≤ qty` kecuali flag over-delivery disetujui.
3. `PO.status = delivered` ⇒ semua item `receivedQty = qty` (atau over-delivery disetujui).
4. `ApprovalRequest` unik per `(entityType, entityId)` yang masih `pending`.
5. `Timesheet` unik per `(employeeId, periodStart, periodEnd)`.
6. `DailyReport` unik per `(projectId, date)`.
7. Semua perubahan status menulis `AuditLog`.
