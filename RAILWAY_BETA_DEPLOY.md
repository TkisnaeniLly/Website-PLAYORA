# Deploy Beta Dev PLAYORA ke Railway

Panduan ini menyiapkan tiga service dalam satu project Railway: MySQL, backend Express, dan frontend React + Vite. Gunakan environment Beta Dev yang terpisah dari XAMPP lokal.

## 1. Buat project dan MySQL

1. Buat project Railway baru bernama `PLAYORA Beta Dev`.
2. Tambahkan database dari template **MySQL** dan biarkan service database memakai nama `MySQL`.
3. Jangan aktifkan TCP Proxy untuk database; backend akan memakai private networking Railway.

## 2. Deploy backend

Tambahkan service dari repository ini, branch `main`, dengan **Root Directory** `/backend`.

- Build command: `npm ci && npm run prisma:generate && npm run build`
- Start command: `npm start`
- Healthcheck path: `/api/v1/health`

Atur variables berikut pada backend:

| Variable | Nilai |
| --- | --- |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | `${{MySQL.MYSQL_URL}}` |
| `JWT_SECRET` | Rahasia acak baru, minimal 32 karakter |
| `CSRF_SECRET` | Rahasia acak berbeda dari `JWT_SECRET`, minimal 32 karakter |
| `CORS_ORIGIN` | Origin publik frontend, tanpa slash di akhir |

`PORT` disediakan Railway. Jangan salin isi `backend/.env` ke layanan produksi. Buat secret baru langsung di Railway Variables.

Setelah backend berhasil deploy, buat public domain untuk service backend dan catat alamatnya, misalnya `https://playora-api.up.railway.app`.

## 3. Siapkan schema dan data Beta

Dari folder `backend/`, hubungkan Railway CLI ke project dan environment Beta Dev, lalu jalankan:

```powershell
railway run --service Backend npx prisma db push
railway run --service Backend npm run db:seed
```

Sesuaikan `Backend` dengan nama service yang dipilih di Railway. `db:seed` membuat akun contoh dengan password pengembangan yang tercantum di `backend/prisma/seed.ts`; segera ganti password admin melalui pengaturan akun sebelum membagikan URL. Jangan gunakan database lokal yang berisi data pribadi tanpa meninjau dan membersihkannya terlebih dahulu.

## 4. Deploy frontend

Tambahkan service dari repository yang sama, branch `main`, dengan **Root Directory** `/frontend`.

- Build command: `npm ci && npm run build`
- Start command: `npm run preview -- --host 0.0.0.0`

Atur variable build frontend:

| Variable | Nilai |
| --- | --- |
| `VITE_API_BASE_URL` | `https://<domain-backend>/api/v1` |

Setelah frontend deploy, buat public domain untuk service frontend. Atur ulang `CORS_ORIGIN` pada backend ke origin frontend tersebut, lalu redeploy backend.

## 5. Verifikasi sebelum membagikan URL

1. Buka `<domain-frontend>` dan pastikan halaman utama serta halaman dalam seperti `/games` dan `/community` dapat dibuka langsung.
2. Pastikan healthcheck backend merespons dan halaman menampilkan data dari database Railway.
3. Uji register/login, logout, favorit, bookmark, komentar, dan satu alur admin. Pastikan cookie dan request CSRF bekerja dari origin frontend yang sebenarnya.
4. Ganti password admin contoh, buat akun user demo biasa, dan jangan bagikan secret Railway.
5. Bagikan hanya URL frontend kepada dosen. Jangan bagikan domain MySQL atau nilai `DATABASE_URL`.

Jika login gagal dari frontend, periksa `CORS_ORIGIN`, `VITE_API_BASE_URL`, dan apakah browser menerima cookie secure pada domain deployment. Jangan mengubah proteksi CSRF untuk mengatasi masalah CORS/cookie.
