# Modul 5 — HR & Timesheet

**Tujuan:** mencatat kehadiran dan jam kerja pekerja/site crew per hari, memungkinkan supervisor
menyetujui, dan memberi data manpower bersih untuk payroll & cost control.

**Pengguna utama:** Supervisor/Mandor, HR Admin, PM, Finance

---

## 1. Entitas

### Employee

| Field | Tipe | Catatan |
|-------|------|---------|
| `id`, `employeeNo` | string | |
| `name` | string | |
| `role` | string | mis. "Pipe Fitter", "Welder 6G" |
| `discipline` | string | |
| `type` | `staff \| daily \| contract \| subcon` | menentukan tarif |
| `vendorId` | string? | bila subcon |
| `projectIds` | string[] | penempatan |
| `active` | boolean | |
| `photoUrl` | string? | |

### Timesheet

Satu per employee per periode (mingguan/bulanan sesuai kebijakan).

| Field | Tipe | Catatan |
|-------|------|---------|
| `id`, `employeeId`, `projectId` | string | |
| `periodStart`, `periodEnd` | ISO date | |
| `status` | `draft \| submitted \| approved \| rejected \| locked` | |
| `totalHours` | number | dihitung |
| `totalOvertime` | number | |
| `submittedById`, `submittedAt` | | |
| `approvedById`, `approvedAt` | | |
| `rejectReason` | string? | |

### TimesheetEntry

| Field | Tipe |
|-------|------|
| `id`, `timesheetId` | string |
| `date` | ISO date |
| `workCode` | `normal \| overtime \| standby \| leave \| sick \| holiday` |
| `hours` | number |
| `shift` | `day \| night` |
| `note` | string? |

### Attendance (ringkas, opsional di v1)

`{ employeeId, projectId, date, checkIn, checkOut, source: 'manual' | 'device' | 'biometric' }`

---

## 2. Layar

### 2.1 HR Home

```
┌─────────────────────────────────────┐
│ ← HR                                │
│ ┌───────────┬───────────┬─────────┐ │
│ │ Hadir     │ Timesheet │ Subcon  │ │
│ │   186     │ 12 draft  │   74    │ │
│ └───────────┴───────────┴─────────┘ │
│ [Timesheet][Manpower][Karyawan]     │
├─────────────────────────────────────┤
│ Timesheet perlu approval (5)        │
│ ▸ Budi S. · Piping · 48 j · submit  │
│ ▸ Rian H. · Civil · 44 j · submit   │
│                                     │
│ Manpower hari ini                   │
│ Piping 48 · Civil 62 · Elec 31      │
│ Subcon 74 · Staff 21                │
└─────────────────────────────────────┘
```

### 2.2 Timesheet Form (isi cepat per minggu)

```
┌─────────────────────────────────────┐
│ ← Timesheet · Budi Santoso          │
│ Piping · 8–14 Des 2026              │
│ ┌─────┬─────┬─────┬─────┬─────┐     │
│ │ Sen │ Sel │ Rab │ Kam │ Jum │     │
│ │ 8h  │ 8h  │ 10h │ 8h  │ 8h  │     │
│ └─────┴─────┴─────┴─────┴─────┘     │
│ Sab [ 4h ]  Minggu [ 0h ]           │
│                                     │
│ Total 46 j · Overtime 6 j           │
│ [ Salin minggu lalu ]               │
│                                     │
│ [ Simpan draft ]   [  Submit ]      │
└─────────────────────────────────────┘
```

- Grid 7 hari, input angka cepat, `workCode` per hari (default `normal`).
- Tombol **Salin minggu lalu** — fitur paling sering dipakai.
- Validasi: 0–24 jam/hari, total ≤ 168 jam/minggu, overtime dihitung > 8 jam/hari atau > 40 jam/minggu
  (dapat dikonfigurasi).
- Draft autosave.

### 2.3 Timesheet Approval (Supervisor)

- Daftar per tim/project, filter status & periode.
- Detail: grid jam + total, aksi **Approve** / **Reject** (+ alasan).
- Bulk approve untuk periode? Fase 2 (butuh konfirmasi per item tetap).

### 2.4 Manpower Board

```
┌─────────────────────────────────────┐
│ ← Manpower · 10 Des 2026            │
│ Total hadir 186                     │
│ ▓▓▓▓▓▓▓▓▓▓▓▓░░░  78% dari rencana  │
│                                     │
│ Per disiplin                        │
│ Civil       ▓▓▓▓▓▓▓▓ 62            │
│ Piping      ▓▓▓▓▓▓   48            │
│ Electrical  ▓▓▓▓     31            │
│ Mechanical  ▓▓▓      24            │
│ Subcon      ▓▓▓▓▓▓▓▓ 74            │
├─────────────────────────────────────┤
│ Trend 7 hari   ▁▃▅▆▆▇█             │
└─────────────────────────────────────┘
```

- Data dari daily report + timesheet; read-only bagi PM.
- Tap disiplin → daftar nama (fase 2).

### 2.5 Employee List & Detail

- List: nama, peran, tipe, project, status aktif.
- Detail (read-only di mobile): profil, penempatan project, timesheet terakhir, dokumen (sertifikat
  welder dll.) — status berlaku/kadaluarsa.

---

## 3. Status flow

```
Timesheet: Draft → Submitted → Approved → Locked (payroll)
                        └── Rejected (alasan) → Draft
```

- **Locked** setelah payroll diproses (server-side); koreksi via adjustment periode berikutnya.
- Employee & tarif adalah master data (web), mobile hanya membaca.

---

## 4. Aturan bisnis

1. Timesheet mengikuti kalender site (Senin–Sabtu kerja, Minggu/libur sesuai project).
2. Overtime butuh approval terpisah pada beberapa perusahaan → flag `needsOvertimeApproval` dapat
   diaktifkan.
3. Satu employee hanya boleh punya satu timesheet aktif per periode.
4. Approval hanya oleh atasan langsung atau HR (scope project).
5. Jam kerja tidak boleh melebihi batas keselamatan (mis. 14 jam/hari) tanpa flag khusus.
6. Data timesheet approved menjadi sumber manpower cost (finance).

---

## 5. KPI

| KPI | Definisi |
|-----|----------|
| Timesheet submission rate | submitted / total karyawan periode |
| Approval backlog | submitted > 2 hari |
| Overtime ratio | overtime hours / total hours |
| Manpower utilization | hadir / rencana |
| Absence rate | leave + sick / hari kerja |

---

## 6. Acceptance criteria

- [ ] Grid timesheet 7 hari dengan input cepat dan total otomatis.
- [ ] "Salin minggu lalu" mengisi 7 hari sekaligus, tetap bisa diedit.
- [ ] Draft autosave & submit offline.
- [ ] Supervisor bisa approve/reject dengan alasan; status terkunci setelah approved.
- [ ] Manpower board konsisten dengan daily report & timesheet.
- [ ] Format tanggal mengikuti locale; nama istilah (overtime, standby) diterjemahkan.
