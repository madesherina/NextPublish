# NexPublish - Content Publishing & Management Platform

NexPublish adalah platform manajemen alur kerja penerbitan konten (Content Workflow Management) dengan sistem multi-role:
- **Administrator**: Manajemen akun, analitik sistem, konfigurasi, dan peninjauan banding akun.
- **Creator**: Pembuatan draf, pengelolaan konten media (gambar/video), dan pengajuan verifikasi.
- **Verifikator**: Peninjauan kelayakan konten (Approve, Revision, Reject).
- **Publisher**: Penjadwalan dan eksekusi penerbitan konten ke platform media sosial.

---

## 🛠️ Tech Stack
- **Backend**: Laravel 11 (PHP 8.2+), Laravel Sanctum (API Authentication), Spatie Permission (Role Management), MySQL.
- **Frontend**: Next.js 15 (App Router), React, Tailwind CSS.

---

## 🚀 Panduan Menjalankan Proyek

### 1. Setup Backend (Laravel)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

### 2. Setup Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```

Akses aplikasi di browser:
- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:8000`
