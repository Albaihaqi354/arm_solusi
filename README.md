# Aplikasi Pengajuan Bantuan Pendidikan

Solusi digitalisasi proses pengajuan bantuan biaya pendidikan berbasis web untuk menggantikan alur manual menggunakan Microsoft Excel.

---

## Pemahaman Terhadap Permasalahan

Sekolah dengan 1.000+ siswa menjalankan program bantuan pendidikan secara manual melalui 6 tahap: pengumpulan dokumen siswa → penyerahan ke operator → input Excel → penilaian asesor → survei rumah → keputusan akhir.

**Tiga masalah utama:**
1. **Risiko kesalahan** — input manual ke Excel rawan typo dan data hilang
2. **Inkonsistensi penilaian** — asesor menilai tanpa standar terkomputasi
3. **Tidak ada visibilitas** — siswa dan sekolah tidak bisa memantau status

---

## Pendekatan Penyelesaian

### Auto-Scoring Engine
Komponen inti yang membedakan solusi ini dari CRUD biasa. Setiap pengajuan otomatis dihitung skornya (0–100) berdasarkan 6 kriteria berbobot:

| Kriteria | Bobot |
|---|---|
| Penghasilan keluarga | 35% |
| Jumlah tanggungan | 20% |
| Kepemilikan aset | 15% |
| Kondisi bangunan | 15% |
| Sumber air | 10% |
| Kepemilikan SKTM | 5% |

Skor ≥70 → Prioritas Tinggi (otomatis direkomendasikan survei), 40–69 → Perlu Review, <40 → Prioritas Rendah.

### Multi-Role Workflow
Alur status yang ketat: `draft → submitted → under_review → recommended → approved/rejected`

Setiap transisi dijaga di backend sehingga tidak ada lompatan status yang tidak valid.

---

## Asumsi dan Keputusan Teknis

| Keputusan | Alasan |
|---|---|
| **Go + Gin** untuk backend | Performa tinggi, kode eksplisit dan mudah dibaca reviewer |
| **React + Vite + TypeScript** untuk frontend | Type safety, build tool modern |
| **PostgreSQL** bukan SQLite | Lebih proper untuk data relasional, mendukung JSONB untuk score details |
| **GORM** bukan raw SQL | Mempercepat development, AutoMigrate memudahkan setup |
| **JWT stateless** (24 jam) | Cukup untuk kebutuhan demo, tidak perlu refresh token |
| **Satu pengajuan per periode** | Mencegah duplikasi, enforce di service layer |
| **Upload file lokal** (`/uploads`) | Simulasi storage tanpa integrasi S3/MinIO |
| **Seed via service layer** | Seed melewati service yang sama dengan production, memastikan konsistensi skor |

---

## Cara Menjalankan Aplikasi

### Prasyarat
- Go 1.21+
- Node.js 18+
- PostgreSQL 15+ (atau Docker)

### Setup Database
Buat database PostgreSQL:
```sql
CREATE DATABASE take_home_test;
```

Atau gunakan Docker:
```bash
docker run -d --name mydb -p 5433:5432 \
  -e POSTGRES_PASSWORD=yourpassword \
  -e POSTGRES_USER=superuser \
  postgres:15-alpine
```

### Backend

```bash
cd backend

# Salin dan sesuaikan konfigurasi
cp .env.example .env
# Edit .env sesuai kredensial database Anda

# Jalankan server (auto-migrate + mulai server)
go run ./cmd/server/main.go

# Jalankan dengan seed data dummy (25 siswa)
go run ./cmd/server/main.go --seed
```

Backend berjalan di `http://localhost:8080`

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Jalankan development server
npm run dev
```

Frontend berjalan di `http://localhost:5173`

### Dengan Docker Compose (semua sekaligus)

```bash
# Production mode
docker compose up --build

# Frontend: http://localhost:3000
# Backend:  http://localhost:8080
```

---

## Akun Demo

Jalankan backend dengan `--seed` terlebih dahulu, lalu gunakan akun berikut:

| Role | Email | Password |
|---|---|---|
| Admin | admin@sekolah.id | password123 |
| Operator | operator@sekolah.id | password123 |
| Asesor | asesor@sekolah.id | password123 |
| Siswa (contoh) | budi@student.id | password123 |
| Siswa (contoh) | dewi@student.id | password123 |

Seed menghasilkan **25 siswa** dengan distribusi status:
- 4 Draft, 4 Submitted, 5 Under Review
- 4 Recommended (menunggu survei)
- 3 Approved, 5 Rejected

---

## Fitur yang Diimplementasikan

### Siswa
- Form pengajuan multi-step (5 langkah): identitas → data orang tua → kondisi ekonomi → upload dokumen → konfirmasi
- Simpan sebagai draft, lanjutkan kapan saja
- Pantau status pengajuan dari dashboard

### Operator
- Daftar pengajuan yang masuk (status `submitted`)
- Verifikasi kelengkapan dokumen (approve/reject) langsung dari tabel
- Filter dan search by nama siswa

### Asesor
- Daftar pengajuan dengan status `under_review`
- Detail lengkap data siswa + skor otomatis beserta rincian per komponen
- Form penilaian: catatan + keputusan (rekomendasikan survei / tolak)

### Admin
- Dashboard statistik: total, per-status, distribusi prioritas, tingkat penerimaan
- Daftar semua pengajuan dengan filter lengkap
- Input hasil survei lapangan + keputusan akhir
- Daftar pengajuan yang menunggu survei

---

## API Endpoints

```
POST   /api/v1/auth/login
GET    /api/v1/auth/me

GET    /api/v1/applications
POST   /api/v1/applications
GET    /api/v1/applications/:id
PUT    /api/v1/applications/:id
POST   /api/v1/applications/:id/submit
POST   /api/v1/applications/:id/verify     (operator)
POST   /api/v1/applications/:id/assess     (asesor)
POST   /api/v1/applications/:id/survey     (admin)

POST   /api/v1/applications/:id/documents
GET    /api/v1/applications/:id/documents
DELETE /api/v1/applications/:id/documents/:docId

GET    /api/v1/dashboard/stats
GET    /api/v1/dashboard/applications
```

---

## Keterbatasan dan Potensi Pengembangan

| Keterbatasan Saat Ini | Potensi Pengembangan |
|---|---|
| Dokumen tidak diverifikasi keasliannya | Integrasi e-KTP atau Dukcapil API |
| Skoring hanya dari data yang diinput siswa | ML model berbasis data historis penerimaan |
| Tidak ada notifikasi status | Push notification / email via SMTP |
| File disimpan di folder lokal | Object storage (MinIO / AWS S3) |
| JWT tanpa refresh token | Refresh token + revocation list |
| Tidak ada audit trail | Event sourcing untuk riwayat perubahan |
| Single server | Kubernetes + HPA untuk skala besar |
| Tidak ada export data | Export ke CSV/Excel untuk pelaporan |

---

## Struktur Project

```
ARM_Solusi/
├── backend/
│   ├── cmd/server/main.go          ← entry point
│   ├── internal/
│   │   ├── config/                 ← konfigurasi & koneksi DB
│   │   ├── middleware/             ← JWT auth & CORS
│   │   ├── models/                 ← GORM models
│   │   ├── handlers/               ← HTTP handlers
│   │   ├── services/               ← business logic + scoring engine
│   │   └── routes/                 ← route registration
│   ├── seeds/seed.go               ← data dummy 25 siswa
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/             ← reusable UI components
│   │   ├── pages/                  ← halaman per role
│   │   ├── services/api.ts         ← axios + API calls
│   │   ├── context/AuthContext.tsx ← global auth state
│   │   ├── hooks/                  ← custom React hooks
│   │   ├── types/                  ← TypeScript interfaces
│   │   └── utils/helpers.ts        ← formatting utilities
│   └── .env.example
├── docker-compose.yml
├── SYSTEM_DESIGN.md
└── README.md
```
