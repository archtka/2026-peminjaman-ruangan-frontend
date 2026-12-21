# Archtka — PENS E-Office (Sistem Peminjaman Ruangan — Frontend)

Antarmuka web berbasis **React 19 + TypeScript** untuk **Archtka**, Sistem Informasi Manajemen Peminjaman Ruangan & Prasarana di lingkungan Politeknik Elektronika Negeri Surabaya (PENS).

Repositori backend (ASP.NET Core Web API `.NET 8` + SQLite): [archtka/2026-peminjaman-ruangan-backend](https://github.com/archtka/2026-peminjaman-ruangan-backend)

---

## Fitur Utama

- **Dashboard Analitik:** Ringkasan real-time total ruangan, total pengajuan, pengajuan menunggu ACC (`Pending`), dan riwayat aktivitas.
- **Manajemen Prasarana (CRUD Ruangan):** Tambah, edit, dan hapus data ruangan beserta kapasitas & fasilitasnya dengan validasi input ketat.
- **Manajemen Pengajuan & Verifikasi:** Input pengajuan lengkap dengan validasi rentang waktu (`endTime > bookingDate`), pencegahan jadwal bentrok (`409 Conflict` dari backend), serta tombol **Approve** / **Reject**.
- **Log Riwayat Aktivitas:** Tab khusus **Riwayat** dan modal **Lihat Log Lengkap** untuk melacak setiap perubahan status pengajuan.
- **Smart Data Table:** Dilengkapi pencarian (*Search*), filter status (`Pending` / `Approved` / `Rejected`), pengurutan (*Sort* Terbaru/Terlama), dan paginasi (5, 10, 15 baris).
- **Resilient UX:** Loading state, error banner dengan tombol **Coba Lagi**, toast notifikasi sukses/error, dan dukungan tombol `Esc` pada seluruh modal.

---

## Arsitektur & Struktur Modular

```mermaid
flowchart LR
  UI["React 19 + TypeScript UI\n(src/components/*)"] -->|Typed Service Layer| Service["REST API Client\n(src/services/api.ts)"]
  Service -->|HTTP JSON /api/Rooms & /api/Bookings| Backend["ASP.NET Core Web API (.NET 8)\n(Conflict Check + StatusHistory)"]
  Backend -->|EF Core| SQLite["SQLite (app.db)"]
```

```text
src/
├── components/
│   ├── Navbar.tsx
│   ├── DashboardTab.tsx
│   ├── RoomsTab.tsx
│   ├── BookingsTab.tsx
│   ├── HistoryTab.tsx
│   ├── PaginationBar.tsx
│   ├── RoomModal.tsx
│   ├── BookingModal.tsx
│   └── HistoryModal.tsx
├── services/
│   └── api.ts          # Klien HTTP terpusat + ApiError parser
├── styles/
│   └── theme.css       # Tema pastel Archtka terpisah
├── types/
│   └── index.ts        # Interface & tipe ketat TypeScript
└── utils/
    ├── format.ts       # Helper tanggal, badge status, & log riwayat
    └── format.test.ts  # Unit test helper
```

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Bootstrap 5, Custom Pastel CSS
- **Backend (Terpisah):** ASP.NET Core Web API (.NET 8), Entity Framework Core, SQLite
- **Testing & CI:** Jest, React Testing Library, GitHub Actions CI

---

## Cara Instalasi & Menjalankan Lokal

1. **Jalankan Backend terlebih dahulu** (di repo `2026-peminjaman-ruangan-backend`):
   ```bash
   dotnet run
   ```
   Backend berjalan di `http://localhost:5157`.

2. **Clone & konfigurasi Frontend:**
   ```bash
   git clone https://github.com/archtka/2026-peminjaman-ruangan-frontend.git
   cd 2026-peminjaman-ruangan-frontend
   cp .env.example .env
   npm install
   npm start
   ```
   Frontend berjalan di `http://localhost:3000`.

### Environment Variable (`.env.example`)
```env
REACT_APP_API_URL=http://localhost:5157/api
```

---

## Automated Testing & Build

```bash
# Jalankan Unit & Component Tests (Jest + React Testing Library)
CI=true npm test

# Verifikasi TypeScript + ESLint + Production Build
CI=true npm run build
```

---

## Author

Dikembangkan oleh **Nabila Tajdida (Archtka)** — D4 Teknik Informatika, Politeknik Elektronika Negeri Surabaya (PENS).
