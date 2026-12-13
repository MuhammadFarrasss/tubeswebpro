# 🚗 Sagara Daily Checkup

Sistem manajemen kendaraan harian berbasis web untuk pengelolaan operasional kendaraan, driver, dan mekanik.

> **Tugas Besar UTS – Web Programming | Kelompok Sagara**

---

## 📸 Screenshots

| Halaman | Deskripsi |
|---------|-----------|
| Landing Page | Pilih role login (Admin / Driver / Mekanik) |
| Login | Autentikasi per role dengan validasi form |
| Admin Dashboard | Statistik sistem, chart perbaikan, aktivitas terbaru |
| Admin Kendaraan | CRUD data kendaraan + pencarian |
| Admin Generate Key | Manajemen user & key akses |
| Admin Pengajuan Perbaikan | Approve/assign mekanik ke pengajuan |
| Admin Laporan Biaya | Rekap bill perbaikan |
| Driver Dashboard | Status kendaraan & menu cepat |
| Driver Laporan Kerusakan | Buat & lihat laporan kerusakan |
| Driver Struk Bensin | Upload & manage struk BBM |
| Driver Request Towing | Ajukan permintaan derek |
| Mekanik Dashboard | Daftar pekerjaan perbaikan |
| Mekanik Detail Kerusakan | Detail + submit bill perbaikan |

---

## 🛠️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| **Framework** | React 19 + Vite |
| **Backend API** | Node.js + Express |
| **Database target** | PostgreSQL (Neon) + Prisma |
| **Authentication** | JWT + role authorization |
| **Validation** | Zod DTO |
| **API documentation** | Swagger UI + OpenAPI 3 |
| **Backend testing** | Vitest + Supertest |
| **Routing** | React Router DOM v7 |
| **UI Library** | Material UI (MUI) v9 |
| **HTTP Client** | Axios (Dummy API) + Mock data |
| **Charts** | Recharts |
| **Notifications** | React Toastify |
| **Styling** | MUI + Custom CSS (Flexbox, Grid, Media Queries) |
| **State** | React Context API + useState/useEffect |
| **Linter** | Oxlint |

---

## 📁 Struktur Folder

```
src/
├── components/
│   ├── AppLayout.jsx       # Sidebar + AppBar layout (responsive)
│   ├── ProtectedRoute.jsx  # Route guard berdasarkan role
│   └── StateComponents.jsx # LoadingSkeleton, ErrorState, EmptyState
├── contexts/
│   └── AuthContext.jsx     # Global auth state (Context API)
├── data/
│   └── mockData.js         # Mock data (di-fetch via service layer)
├── pages/
│   ├── Landing.jsx         # Role selection page
│   ├── LoginPage.jsx       # Login form (dengan validasi)
│   ├── admin/
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminKendaraan.jsx
│   │   ├── AdminGenerateKey.jsx
│   │   ├── AdminPengajuanPerbaikan.jsx
│   │   └── AdminLaporanBiaya.jsx
│   ├── driver/
│   │   ├── DriverDashboard.jsx
│   │   ├── DriverReport.jsx
│   │   ├── DriverBensin.jsx
│   │   └── DriverTowing.jsx
│   └── mekanik/
│       ├── MekanikDashboard.jsx
│       └── MekanikDetailKerusakan.jsx
├── services/
│   └── api.js              # Service layer (semua data di-fetch)
├── App.jsx                 # Routes + ProtectedRoute setup
├── main.jsx                # Entry point + MUI Theme + ToastContainer
└── index.css               # Global CSS, design tokens, animasi
```

---

## 🚀 Setup & Menjalankan Proyek

### Prerequisites
- Node.js >= 20.19 or >= 22.12
- npm >= 9

### Instalasi

```bash
# Clone repository
git clone https://github.com/[your-org]/sagara-fe.git
cd sagara-fe

# Install dependencies
npm install

# Salin template konfigurasi; jangan commit file .env
Copy-Item .env.example .env

# Isi DATABASE_URL dari Neon dan buat JWT_SECRET acak minimal 32 karakter.
# Contoh untuk membuat secret: node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"

# Siapkan Prisma Client dan terapkan migration ke Neon
npm run db:generate
npm run db:migrate
npm run db:seed

# Jalankan development server
npm run dev

# Di terminal terpisah, jalankan API
npm run api

# Jalankan test backend
npm test
```

Aplikasi akan berjalan di: **http://localhost:5173**
API autentikasi berjalan di **http://localhost:3001/api/auth/login**, dashboard di **http://localhost:3001/api/dashboard**, akun di **http://localhost:3001/api/users**, kendaraan di **http://localhost:3001/api/kendaraans**, laporan kerusakan di **http://localhost:3001/api/kerusakan**, bill perbaikan di **http://localhost:3001/api/bills**, struk bensin di **http://localhost:3001/api/bensin**, dan towing di **http://localhost:3001/api/towing**. Login, akun, kendaraan, laporan kerusakan, dan bill memakai PostgreSQL melalui Prisma. Dashboard, bensin, dan towing masih memakai `db.json` dan akan dimigrasikan bertahap.
Endpoint saran awal AI menerima `POST /api/ai/repair-advice` dengan body `{ "description": "..." }`. Endpoint ini memerlukan JWT dan `GROQ_API_KEY`; hasilnya hanya saran awal, bukan diagnosis atau keputusan perbaikan.

Swagger UI tersedia di **http://localhost:3001/api-docs** dan spesifikasi OpenAPI JSON di **http://localhost:3001/api-docs.json**. Health check tersedia di **http://localhost:3001/health**.
Express server dan middleware ada di `api-server.js`; konfigurasi port/CORS ada di `api/config.js`; Prisma schema dan migration awal ada di `prisma/`. Handler endpoint dipisah di folder `api/`.
Prisma schema, migration awal PostgreSQL, dan script impor data demo sudah disiapkan. Jalankan `npm run db:seed` untuk menyalin data contoh dari `db.json` ke PostgreSQL; key akun disimpan sebagai hash. Endpoint manajemen akun hanya menampilkan key baru satu kali dan tidak pernah mengembalikan hash. Endpoint laporan kerusakan dan bill juga sudah memakai Prisma; dashboard, bensin, dan towing masih memakai `db.json`.
Endpoint struk bensin: `GET /api/bensin?driver_id=<id>`, `POST /api/bensin`, dan `PATCH /api/bensin/<id>/cancel?driver_id=<id>`. Foto struk menerima JPEG, PNG, atau WebP hingga 1 MB.
Endpoint towing: `GET /api/towing?driver_id=<id>`, `POST /api/towing`, dan `PATCH /api/towing/<id>/cancel?driver_id=<id>`. Lokasi harus 10–300 karakter dan catatan maksimal 250 karakter.
Workflow perbaikan: `GET /api/kerusakan` (opsional `driver_id`, `mekanik_id`, `status`), `POST /api/kerusakan`, `PATCH /api/kerusakan/<id>/approve`, dan `PATCH /api/kerusakan/<id>/complete?mekanik_id=<id>`. Laporan Pending dapat dibatalkan dengan `PATCH /api/kerusakan/<id>/cancel`. Untuk Driver, server mengambil identitas dari JWT saat membaca, membuat, dan membatalkan laporan; klien tidak perlu mengirim `driver_id`. Bill menggunakan `GET /api/bills` dan `POST /api/bills`.
Manajemen akun menggunakan `GET /api/users` (opsional `search` dan `role`), `POST /api/users`, `PUT /api/users/<id>`, dan `DELETE /api/users/<id>`. Username harus unik (3–32 karakter), role harus Admin/Driver/Mekanik, dan key harus unik dengan 8 karakter alfanumerik. User yang masih terhubung dengan data operasional tidak dapat dihapus atau berpindah role.
Login menggunakan `POST /api/auth/login` dengan body `{ "role": "Driver", "username": "budi_driver", "key": "DRV98765" }`. Login berhasil mengembalikan access token JWT; kirim token tersebut sebagai `Authorization: Bearer <token>` untuk endpoint API. JWT_SECRET harus diisi di `.env`.
Dashboard admin menggunakan `GET /api/dashboard` yang mengembalikan ringkasan statistik, tren pengajuan enam bulan terakhir, dan lima aktivitas operasional terbaru dari data di `db.json`.

Isi `.env` dengan `DATABASE_URL` dari Neon, `JWT_SECRET` acak minimal 32 karakter, `GROQ_API_KEY`, `CORS_ORIGINS`, dan pengaturan frontend bila perlu. File `.env` berisi konfigurasi lokal dan tidak boleh di-commit; `.env.example` hanya berisi nama variabel dan petunjuk.

### Build Production

```bash
npm run build
npm run preview
```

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

## ✅ Fitur & Spesifikasi

### Halaman (13 halaman terkoneksi)
- ✅ Landing page dengan role selector
- ✅ Login page per role (Admin, Driver, Mekanik)
- ✅ 5 halaman Admin (Dashboard, Kendaraan, Generate Key, Pengajuan Perbaikan, Laporan Biaya)
- ✅ 4 halaman Driver (Dashboard, Laporan Kerusakan, Struk Bensin, Towing)
- ✅ 2 halaman Mekanik (Dashboard, Detail Kerusakan)

### Technical Requirements
- ✅ React 19 + Vite (modern JS framework)
- ✅ React Router DOM v7 (navigasi antar halaman)
- ✅ Axios + Mock Fetch (semua data di-fetch, tidak hardcoded langsung di render)
- ✅ Material UI v9 (modern CSS component library)
- ✅ Custom CSS: Flexbox, Grid, Media Queries, CSS Variables
- ✅ Responsive Design (mobile-first, breakpoints xs/sm/md/lg)
- ✅ Semantic HTML5 (section, main, nav, article, ul/li, form, label)
- ✅ Accessibility: aria-label, aria-current, aria-live, role="alert", keyboard navigation
- ✅ Form validation client-side (login, tambah kendaraan, dll.)
- ✅ Loading state (Skeleton, Spinner)
- ✅ Error state (ErrorState component + try-catch di semua fetch)
- ✅ Empty state (EmptyState component)
- ✅ Protected routes berdasarkan role
- ✅ Toast notifications (react-toastify)
- ✅ Context API untuk global auth state
- ✅ Recharts untuk visualisasi data

---

## 👥 Kontribusi Tim

| Anggota | Branch | Tanggung Jawab |
|---------|--------|----------------|
| Reza | `feature/reza` | Landing Page + Login Page + Auth System |
| Nadya | `feature/nadya` | Admin Dashboard + Chart + Recent Activities |
| Bintang | `feature/bintang` | Admin Kendaraan + Admin Generate Key |
| Delvin | `feature/delvin` | Admin Pengajuan Perbaikan + Admin Laporan Biaya |
| Duhan | `feature/duhan` | Driver Dashboard + Driver Laporan Kerusakan |
| Farras | `feature/farras` | Driver Struk Bensin + Driver Towing + Mekanik Dashboard + Mekanik Detail Kerusakan |

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik — Tugas Besar UTS Web Programming.

© 2025 Kelompok Sagara
