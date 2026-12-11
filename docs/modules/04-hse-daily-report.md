# Modul 4 — HSE & Daily Report

**Tujuan:** mendigitalkan laporan harian site dan seluruh proses HSE (observasi, insiden,
investigasi, CAPA) sehingga data safety masuk < 24 jam dan bisa ditindaklanjuti.

**Pengguna utama:** HSE Officer, Site Engineer/Supervisor, PM, semua pekerja (lapor observasi/insiden)

---

## 1. Entitas

### DailyReport

| Field | Tipe | Catatan |
|-------|------|---------|
| `id`, `projectId` | string | |
| `date` | ISO date | satu per project per hari |
| `weather` | `clear \| rain \| storm \| hot` | |
| `manpower` | `{ discipline, count }[]` | ringkasan hadir |
| `equipment` | `{ name, count, status }[]` | alat berat/utama |
| `workDone` | string | ringkasan pekerjaan |
| `issues` | string? | kendala |
| `visitors` | string? | tamu/inspeksi |
| `photos` | Attachment[] | |
| `reportedById` | string | |
| `status` | `draft \| submitted \| approved` | |
| `approvedById` | string? | PM |

### HSEObservation

| Field | Tipe | Catatan |
|-------|------|---------|
| `id`, `projectId` | string | |
| `date`, `time` | | |
| `location` | string | area site |
| `category` | `unsafe-act \| unsafe-condition \| near-miss \| positive` | |
| `description` | string | |
| `severity` | `low \| medium \| high` | |
| `photos` | Attachment[] | |
| `reportedById` | string | |
| `status` | `open \| in-progress \| closed` | |
| `assignedToId` | string? | PIC perbaikan |
| `dueDate` | ISO date? | |
| `closedAt` | date? | |

### Incident

| Field | Tipe | Catatan |
|-------|------|---------|
| `id`, `number` | string | `INC-2026-0042` |
| `projectId` | string | |
| `occurredAt` | datetime | |
| `type` | `injury \| near-miss \| property-damage \| environmental \| vehicle` | |
| `severity` | `minor \| moderate \| major \| fatal` | |
| `location` | string | |
| `description`, `immediateAction` | string | |
| `personsInvolved` | `{ name, role, injury? }[]` | |
| `photos` | Attachment[] | |
| `reportedById` | string | |
| `status` | `reported \| investigating \| capa \| closed` | |
| `investigation` | `{ leadId, rootCause, findings, completedAt }?` | |
| `capa` | CAPA[] | |

### CAPA

`{ id, incidentId, type: 'corrective' | 'preventive', action, ownerId, dueDate, status: 'open' | 'done' | 'verified', verifiedById?, evidence: Attachment[] }`

### ToolboxMeeting

`{ id, projectId, date, topic, attendees: number, presenterId, photos, notes }`

---

## 2. Layar

### 2.1 Field Home (tab Field)

```
┌─────────────────────────────────────┐
│ Field                               │
│ Pipeline Segmen C  · 10 Des 2026    │
│ ┌───────────┬─────────────────────┐ │
│ │ Daily     │ Sudah dilaporkan ✔  │ │
│ │ report    │ 186 pekerja hadir   │ │
│ └───────────┴─────────────────────┘ │
│ Aksi cepat                          │
│ [ + Daily report ]  [ + Timesheet ] │
│ [ + Observasi HSE ] [ + Insiden   ] │
├─────────────────────────────────────┤
│ Hari ini                            │
│ 3 observasi · 1 near-miss           │
│ Toolbox 07:00 — 42 hadir            │
│                                     │
│ Tugas saya (2)                      │
│ • Tutup observasi OBS-019 (overdue) │
│ • Verifikasi CAPA INC-0042          │
└─────────────────────────────────────┘
```

### 2.2 Daily Report Form

```
┌─────────────────────────────────────┐
│ ← Daily report · 10 Des 2026        │
│ Cuaca       [ Cerah ▾ ]             │
│ Manpower    Piping    [ 48 ]        │
│             Civil     [ 62 ]        │
│             Electrical[ 31 ]        │
│             + Tambah disiplin       │
│ Alat        Crane 50T  [ 2 ] ok     │
│ Pekerjaan   [ … ]                   │
│ Kendala     [ … ]                   │
│ Foto        [+ Tambah]              │
│                                     │
│ [ Simpan draft ]   [  Submit     ]  │
└─────────────────────────────────────┘
```

- Total manpower dihitung otomatis → dipakai dashboard "manpower today".
- Satu laporan per project per hari; jika ada, buka mode edit (status draft).
- Submit offline → outbox; tampil label "menunggu sinkron".
- PM approve di modul Inbox.

### 2.3 Daily Report List & Detail

- List: tanggal, cuaca, total manpower, status, pelapor.
- Detail: semua field + foto + tombol **Setujui** (PM) / **Kembalikan** (+ alasan).
- Bisa dibagikan sebagai ringkasan teks (share sheet).

### 2.4 HSE Observation

- Form cepat (≤ 30 detik): kategori, lokasi, deskripsi, foto, severity.
- List: open/in-progress/closed, filter project & severity, overdue highlight.
- Detail: tetapkan PIC + due date; tutup dengan catatan & bukti.

### 2.5 Incident Report & Detail

```
┌─────────────────────────────────────┐
│ ← INC-2026-0042          ● reported │
│ Near-miss · Moderate                │
│ 10 Des 2026 · 09:42 · Area C-04     │
│ ●───●───●───○                       │
│ Reported Investigating CAPA Closed  │
├─────────────────────────────────────┤
│ Deskripsi …                         │
│ Tindakan langsung …                 │
│ Terlibat: 2 orang                   │
│ Foto: 3                             │
├─────────────────────────────────────┤
│ CAPA (2)                            │
│ • Pasang barikade   open  12 Des    │
│ • Toolbox refocus   done  ✔         │
│                                     │
│ [ Tambah CAPA ]   [ Tutup insiden ] │
└─────────────────────────────────────┘
```

- Lapor insiden harus bisa **tanpa memilih project dulu** (otomatis dari assignment aktif).
- Investigasi: lead, root cause, temuan; CAPA punya owner & due date.
- Insiden `major`/`fatal` memicu notifikasi segera (SMS/email di backend, fase lanjut).

### 2.6 Toolbox Meeting

- Form singkat: topik, presenter, jumlah hadir, foto, catatan.
- Daftar per project; dipakai laporan HSE bulanan.

---

## 3. Status flow

```
DailyReport:   Draft → Submitted → Approved
                              └── Returned (alasan) → Draft

Observation:   Open → In Progress → Closed

Incident:      Reported → Investigating → CAPA → Closed
                              (major: wajib investigasi & CAPA sebelum closed)

CAPA:          Open → Done → Verified
```

---

## 4. Aturan bisnis

1. Daily report wajib per hari kerja; reminder 16:00 lokal bila belum submit.
2. Total manpower = Σ count; dipakai KPI dashboard.
3. Insiden `major`/`fatal` tidak boleh closed tanpa minimal 1 CAPA `Verified`.
4. Observasi `high` wajib PIC & due date.
5. Foto adalah bukti; simpan lokal sampai upload sukses (jangan hilang saat app ditutup).
6. Semua waktu memakai zona waktu site (`Asia/Jakarta`, `Asia/Makassar`, `Asia/Jayapura`).

---

## 5. KPI

| KPI | Definisi |
|-----|----------|
| Daily report compliance | hari dengan laporan / hari kerja |
| Manpower today | Σ hadir hari ini |
| Open observations | observasi belum closed |
| Incident rate | insiden per 200.000 jam kerja (butuh data jam kerja) |
| CAPA overdue | CAPA lewat dueDate & belum verified |
| Toolbox coverage | % pekerja ikut toolbox minggu ini |

---

## 6. Acceptance criteria

- [ ] Daily report bisa dibuat, disimpan draft, submit offline, dan di-approve PM.
- [ ] Total manpower otomatis dan muncul di dashboard.
- [ ] Observasi bisa dilaporkan ≤ 30 detik dengan foto.
- [ ] Insiden punya alur status, investigasi, dan CAPA dengan owner & due date.
- [ ] Semua form punya validasi, autosave draft, dan indikator sinkronisasi.
- [ ] Foto tetap tersimpan ketika app ditutup sebelum upload selesai.
