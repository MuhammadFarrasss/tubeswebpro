# 🚗 Sagara Daily Checkup

Sistem manajemen armada dan pemeriksaan kendaraan harian berbasis web untuk pengelolaan operasional **Admin**, **Driver**, dan **Mekanik**.

> **Tugas Besar – Web Programming | Kelompok Sagara**

---

## ✨ Pembaruan Terbaru

- **Admin Navigation Dropdown** (`AdminTopBar.jsx`):
  - Dropdown **Pengajuan**: `Pengajuan Perbaikan` dan `Pengajuan Towing`.
  - Dropdown **Laporan Biaya**: `Biaya Servis` dan `Biaya Bensin`.
- **Admin Pengajuan Perbaikan** (`/admin/pengajuan-perbaikan`):
  - UI dark burgundy terpadu dengan hero banner, empty state pengajuan masuk, approval + penugasan mekanik, bagian **Sedang Diperbaiki**, pencarian, detail collapsible, dan pagination (`3` kendaraan/halaman).
- **Admin Pengajuan Towing & Driver GPS** (`/admin/pengajuan-towing`, `/driver/towing`):
  - Driver dapat mengambil **lokasi GPS real-time** (`navigator.geolocation` + reverse geocoding alamat via OpenStreetMap Nominatim) dengan fallback koordinat.
  - Admin dapat melihat seluruh pengajuan towing, filter pencarian, link **`Lihat maps`** (Google Maps), serta memperbarui status **`Pending` → `Diproses` → `Selesai`** melalui `PATCH /api/towing/:id/status`.
- **Admin Laporan Biaya Servis** (`/admin/laporan-biaya`):
  - Daftar laporan biaya dikelompokkan per `kerusakan_id` dengan pencarian, ringkasan nominal pill, detail biaya bernomor, pratinjau bukti bill, dan tanggal lengkap.
- **Admin Laporan Biaya Bensin & Reimburse** (`/admin/laporan-biaya-bensin`, `/driver/struk-bensin`):
  - **Driver wajib** mengunggah foto resi/struk bensin (`JPEG/PNG/WebP`, maks. 1 MB) beserta opsi Bank/E-Wallet dan nomor rekening.
  - **Admin wajib** mengunggah bukti transfer reimburse sebelum menyelesaikan status (`PATCH /api/bensin/:id/reimburse` → `Selesai`), dilengkapi salin nomor rekening, pencarian, pagination (`5` data/halaman), serta pratinjau resi & bukti transfer.
- **Driver Mobile-First Shell** (`DriverShell.jsx`):
  - Menghilangkan sidebar kiri lama pada seluruh halaman Driver dan menyatukan palet visual dengan tema burgundy Sagara.
  - Desktop menggunakan floating pill top bar; mobile menggunakan header ringkas sticky + **Bottom Navigation Bar** (`Beranda`, `Lapor`, `Bensin`, `Towing`) di area *thumb zone*.
  - `DriverDashboard` menampilkan strip plat nomor kontras tinggi, status operasional kendaraan, CTA ramah jempol, strip metrik aktif, dan feed **Aktivitas Terakhir** terpadu (Kerusakan, Bensin, Towing) dengan tab filter.
- **Mekanik Workspace & Tanya AI** (`MekanikShell.jsx`):
  - Top bar desktop & bottom nav mobile: **`Dashboard`**, **`Bill`**, dan **`Tanya AI`**.
  - `MekanikDashboard` menampilkan kartu profil (Edit Profile & toggle `Mark As Full` / `Tersedia`) serta **List Kendaraan** dengan tab status (`Dalam Perbaikan`, `Selesai`, `Semua`).
  - `MekanikBill` (`/mekanik/bill`) menampilkan riwayat & total bill milik mekanik yang login (`GET /api/bills?mekanik_id=...`).
  - `MekanikTanyaAI` (`/mekanik/tanya-ai`) terhubung ke `POST /api/ai/repair-advice` (Groq AI) dengan quick prompts, validasi karakter (`10–1200`), dan pesan error HTTP informatif.
- **Pembaruan Model Groq AI**:
  - Migrasi `GROQ_MODEL` dari `llama-3.3-70b-versatile` (deprecated 16 Agustus 2026) ke **`openai/gpt-oss-120b`**.
  - Penanganan error di `api/ai.js` kini mencatat detail error provider di log backend dan mengembalikan pesan jelas sesuai kode HTTP (`401`, `429`, `400`/`404`).

---

## 📸 Daftar Halaman

| Role | Halaman | Route | Deskripsi |
|------|---------|-------|-----------|
| Publik | Landing Page | `/` | Pilih role login (Admin / Driver / Mekanik) |
| Publik | Login | `/{role}/login` | Autentikasi per role dengan validasi form |
| Admin | Dashboard | `/admin/dashboard` | Statistik sistem, aktivitas terbaru, quick actions |
| Admin | Generate Key | `/admin/generate-key` | Manajemen user & key akses |
| Admin | Kendaraan | `/admin/kendaraan` | CRUD data kendaraan + pencarian |
| Admin | Pengajuan Perbaikan | `/admin/pengajuan-perbaikan` | Approve/assign mekanik + daftar sedang diperbaiki |
| Admin | Pengajuan Towing | `/admin/pengajuan-towing` | Pantau towing GPS + update status `Pending → Diproses → Selesai` |
| Admin | Laporan Biaya Servis | `/admin/laporan-biaya` | Rekap bill perbaikan per kerusakan + pratinjau bukti |
| Admin | Laporan Biaya Bensin | `/admin/laporan-biaya-bensin` | Reimburse bensin dengan wajib upload bukti transfer |
| Driver | Dashboard | `/driver/dashboard` | Unit tugas, status, metrik aktif & aktivitas terpadu |
| Driver | Laporan Kerusakan | `/driver/report` | Buat/batal laporan kerusakan + saran awal AI |
| Driver | Struk Bensin | `/driver/struk-bensin` | Wajib upload resi BBM + rekening + lihat bukti transfer |
| Driver | Request Towing | `/driver/towing` | Ajukan derek dengan koordinat GPS real-time |
| Mekanik | Dashboard | `/mekanik/dashboard` | Profil, status `Full/Tersedia`, dan daftar kendaraan tugas |
| Mekanik | Riwayat Bill | `/mekanik/bill` | Daftar & total bill perbaikan milik mekanik |
| Mekanik | Tanya AI | `/mekanik/tanya-ai` | Chat asisten diagnosa awal via Groq AI |
| Mekanik | Detail Kerusakan | `/mekanik/detailkerusakan/:id` | Detail kendala, analisis AI, dan input bill perbaikan |

---

## 🛠️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| **Frontend** | React 19 + Vite 8 |
| **Backend API** | Node.js + Express 5 |
| **Database** | PostgreSQL (Neon) + Prisma 6 |
| **Authentication** | JWT + role authorization (`Admin`, `Driver`, `Mekanik`) |
| **AI Integration** | Groq API (`openai/gpt-oss-120b`) |
| **Validation** | Zod DTO |
| **API Docs** | Swagger UI + OpenAPI 3 |
| **Testing** | Vitest + Supertest |
| **Routing** | React Router DOM v7 |
| **UI Library** | Material UI (MUI) v9 |
| **HTTP Client** | Axios |
| **Charts** | Recharts |
| **Notifications** | React Toastify |
| **Linter** | Oxlint |

---

## 📁 Struktur Folder

```
api/
├── ai.js                   # Handler Groq AI + error status mapping
├── auth.js / auth-token.js # Login, JWT verify & RBAC middleware
├── bills.js / bills.test.js
├── config.js / dto.js / http.js / openapi.js / prisma.js
├── dashboard.js
├── fuel.js / fuel.test.js  # Reimburse BBM (wajib resi & bukti transfer)
├── repairs.js / repairs.test.js
├── towing.js / towing.test.js # Towing GPS & workflow status Admin
├── users.js / vehicles.js
prisma/
├── schema.prisma
├── migrations/
└── seed.js
src/
├── components/
│   ├── AdminTopBar.jsx     # Top bar Admin + dropdown Pengajuan & Laporan Biaya
│   ├── DriverShell.jsx     # Top bar desktop & bottom nav mobile untuk Driver
│   ├── MekanikShell.jsx    # Top bar desktop & bottom nav mobile untuk Mekanik
│   ├── AppLayout.jsx       # Wrapper layout
│   ├── AppSidebar.jsx      # Sidebar legacy (fallback)
│   ├── ProtectedRoute.jsx  # Route guard berdasarkan role
│   └── StateComponents.jsx # LoadingSkeleton, ErrorState, EmptyState
├── contexts/
│   └── AuthContext.jsx     # Global auth state (Context API)
├── data/
│   └── mockData.js
├── pages/
│   ├── Landing.jsx
│   ├── LoginPage.jsx / LoginCard.jsx
│   ├── admin/
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminGenerateKey.jsx
│   │   ├── AdminKendaraan.jsx / KendaraanDialogs.jsx
│   │   ├── AdminPengajuanPerbaikan.jsx
│   │   ├── AdminPengajuanTowing.jsx
│   │   ├── AdminLaporanBiaya.jsx
│   │   └── AdminLaporanBiayaBensin.jsx
│   ├── driver/
│   │   ├── DriverDashboard.jsx
│   │   ├── DriverReport.jsx
│   │   ├── DriverBensin.jsx
│   │   └── DriverTowing.jsx
│   └── mekanik/
│       ├── MekanikDashboard.jsx
│       ├── MekanikBill.jsx
│       ├── MekanikTanyaAI.jsx
│       └── MekanikDetailKerusakan.jsx
├── services/
│   └── api.js              # Axios service layer
├── App.jsx                 # Routes + ProtectedRoute setup
├── main.jsx                # Entry point + MUI Theme + ToastContainer
└── index.css               # Global CSS & design tokens
```

---

## 🚀 Setup & Menjalankan Proyek

### Prerequisites
- Node.js >= 20.19 atau >= 22.12
- npm >= 9

### Instalasi

```bash
# Clone repository
git clone https://github.com/[your-org]/sagara-fe.git
cd sagara-fe

# Install dependencies
npm install

# Salin template konfigurasi (JANGAN commit file .env)
Copy-Item .env.example .env

# Isi DATABASE_URL, JWT_SECRET (min. 32 karakter), GROQ_API_KEY, dan GROQ_MODEL
# Contoh membuat JWT_SECRET:
# node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"

# Siapkan Prisma Client dan jalankan migration + seed
npm run db:generate
npm run db:migrate
npm run db:seed

# Jalankan frontend dev server
npm run dev

# Di terminal terpisah, jalankan backend API
npm run api

# Jalankan unit test backend
npm test

# Build production
npm run build
```

> **Catatan:** Setiap kali mengubah `.env` atau file backend di folder `api/`, hentikan lalu jalankan ulang `npm run api` (`node api-server.js` tidak memakai auto-reload).

### Variabel Lingkungan (`.env`)

| Variabel | Keterangan |
|----------|------------|
| `API_PORT` | Port Express API (default `3001`) |
| `CORS_ORIGINS` | Origin frontend yang diizinkan (default `http://localhost:5173`) |
| `DATABASE_URL` | Connection string PostgreSQL (Neon) |
| `JWT_SECRET` | Secret acak minimal 32 karakter untuk menandatangani JWT |
| `GROQ_API_KEY` | API key Groq untuk fitur Tanya AI |
| `GROQ_MODEL` | Model Groq aktif (default `openai/gpt-oss-120b`) |
| `VITE_API_BASE_URL` | Base URL API di frontend (default `/api`) |
| `VITE_API_TARGET` | Proxy target dev Vite (default `http://localhost:3001`) |

*(File `.env.example` aman disimpan di repository sebagai template bagi anggota tim & deployment.)*

---

## 🔌 Ringkasan Endpoint API

Dokumentasi interaktif tersedia di **http://localhost:3001/api-docs** (`GET /api-docs.json`, health check di `GET /health`). Semua endpoint `/api/*` selain `POST /api/auth/login` membutuhkan header `Authorization: Bearer <token>`.

- **Auth**: `POST /api/auth/login`
- **Dashboard Admin**: `GET /api/dashboard`
- **Users**: `GET /api/users`, `POST /api/users`, `PUT /api/users/:id`, `DELETE /api/users/:id`
- **Kendaraan**: `GET /api/kendaraans`, `POST /api/kendaraans`, `PUT /api/kendaraans/:id`, `DELETE /api/kendaraans/:id`
- **Perbaikan**: `GET /api/kerusakan`, `POST /api/kerusakan`, `PATCH /api/kerusakan/:id/approve`, `PATCH /api/kerusakan/:id/complete`, `PATCH /api/kerusakan/:id/cancel`
- **Bills**: `GET /api/bills` (Mekanik otomatis terfilter ke bill miliknya), `POST /api/bills`
- **Struk Bensin & Reimburse**:
  - `GET /api/bensin` (Admin melihat semua + `?search=`, Driver hanya miliknya)
  - `POST /api/bensin` (**wajib** `gambar` resi `JPEG/PNG/WebP` ≤ 1 MB; opsional `bank` & `no_rekening`)
  - `PATCH /api/bensin/:id/reimburse` (khusus Admin, **wajib** `bukti_reimburse` → status `Selesai`)
  - `PATCH /api/bensin/:id/cancel`
- **Towing**:
  - `GET /api/towing` (Admin melihat semua + `?search=`, Driver hanya miliknya)
  - `POST /api/towing` (mendukung `latitude` & `longitude` GPS opsional yang disimpan & diparsing otomatis tanpa migrasi skema)
  - `PATCH /api/towing/:id/status` (khusus Admin: `Pending → Diproses → Selesai`)
  - `PATCH /api/towing/:id/cancel`
- **Asisten AI**: `POST /api/ai/repair-advice` (`{ "description": "..." }`, min. 10 karakter)

---

## 🔑 Akun Demo

| Role | Username | Key |
|------|----------|-----|
| Admin | `admin_sagara` | `ADM12345` |
| Driver | `budi_driver` | `DRV98765` |
| Driver | `andi_driver` | `DRV11111` |
| Mekanik | `rizki_mekanik` | `MEK22222` |
| Mekanik | `sani_mekanik` | `MEK33333` |

---

## 🌐 Deployment Production

1. Buat database PostgreSQL Neon, jalankan `npm run db:generate` dan `npm run db:deploy`.
2. Deploy backend Express ke Render menggunakan `render.yaml`; isi `DATABASE_URL`, `JWT_SECRET`, `GROQ_API_KEY`, `GROQ_MODEL`, dan `CORS_ORIGINS`.
3. Set `CORS_ORIGINS` backend ke URL frontend Vercel tanpa trailing slash.
4. Deploy frontend ke Vercel menggunakan `vercel.json`.
5. Di environment Vercel, set `VITE_API_BASE_URL=https://<nama-service>.onrender.com/api` lalu redeploy.

---

## 👥 Kontribusi Tim

| Anggota | Branch | Tanggung Jawab |
|---------|--------|----------------|
| Reza | `feature/reza` | Landing Page, Login/Auth System, API Bensin & Towing Prisma, Redesign Admin (Pengajuan Perbaikan/Towing, Laporan Biaya Servis/Bensin), DriverShell mobile-first, MekanikShell + Tanya AI & Bill |
| Nadya | `feature/nadya` | Admin Dashboard + Chart + Recent Activities |
| Bintang | `feature/bintang` | Admin Kendaraan + Admin Generate Key |
| Delvin | `feature/delvin` | Admin Pengajuan Perbaikan + Admin Laporan Biaya |
| Duhan | `feature/duhan` | Driver Dashboard + Driver Laporan Kerusakan |
| Farras | `feature/farras` | UI Driver Struk Bensin + Driver Towing + Mekanik Dashboard + Mekanik Detail Kerusakan |

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik — Tugas Besar Web Programming.

© 2025–2026 Kelompok Sagara
