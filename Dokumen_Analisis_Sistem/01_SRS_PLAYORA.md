# SRS - PLAYORA
### Software Requirements Specification

| Atribut | Nilai |
|---|---|
| Nama proyek | PLAYORA |
| Versi dokumen | 1.0 |
| Tanggal | 2026-11-09 |
| Tahap produk | Tahap 10 - Komunitas & direktori ruang Discord |
| Sumber | Implementasi `backend/` + `frontend/` (commit `8ebd2f0`) |

---

## 1. Pendahuluan

### 1.1 Tujuan dokumen

Dokumen ini menyatakan kebutuhan sistem PLAYORA secara formal: apa yang harus
disediakan sistem (persyaratan fungsional), seberapa baik sistem itu harus
bekerja (persyaratan non-fungsional), dan aturan bisnis yang mengikat
implementasi. Dokumen ini menjadi acuan untuk verifikasi, pemeliharaan, dan
pengembangan tahap berikutnya.

### 1.2 Gambaran umum produk

PLAYORA adalah **platform informasi game, berita & panduan, komunitas gamer,
dan direktori turnamen** untuk gamer Indonesia. Situs adalah SPA
(React 19 + Vite) yang berkomunikasi dengan API REST (Express 5) di atas MariaDB.

Posisi produk: PLAYORA **bukan penyelenggara**. Turnamenarningregistrasi
peserta, pembayaran, dan bracket dikelola penyelenggara di luar platform;
PLAYORA menyediakan informasi, pengajuan, review admin, dan hasil yang
sudah disetujui.

### 1.3 Definisi istilah

| Istilah | Definisi |
|---|---|
| Tamu | Pengunjung tanpa sesi (bisa melihat konten publik) |
| Pengguna | Akun terdaftar dengan peran `USER` |
| Admin | Akun dengan peran `ADMIN` (dibaca ulang dari database tiap request) |
| Pengajuan | Record `tournament_submissions` (permintaan-made tournament) |
| Turnamen | Record `tournaments` (hasil pandas yang sudah disetujui admin) |
| Hasil | Record `tournament_results` per posisi |
| ruang Discord | Record `discord_rooms` (ruang komunitas yang divalidasi admin) |
| Artifact | Bukti perilaku yang dapat diuji otomatis (test) atau manual (browser/curl) |

---

## 2. Ruang lingkup

### 2.1 Yang termasuk (Tahap 10)

| # | Modul | Ringkas |
|---|---|---|
| F-01 | Autentikasi & sesi | Registrasi, login, logout, profil sesi, JWT HttpOnly cookie, CSRF, rate limit, pencabutan token |
| F-02 | Pengaturan akun | Ubah profil, ganti kata sandi, unggah avatar |
| F-03 | Katalog game | Daftar, cari, filter platform/genre, detail, status terbit |
| F-04 | Berita & panduan | Daftar, cari, filter kategori, detail, jadwal tayang |
| F-05 | Pengajuan turnamen | Buat, perbaiki, lihat milik sendiri, detail |
| F-06 | Tinjauan pengajuan | Setujui / minta revisi / tolak, jejak audit, notifikasi |
| F-07 | Turnamen publik | Direktori, filter status & tanggal, detail, hasil publik |
| F-08 | Publikasi &management hasil | Publish tournament, submit hasil, tinjauan hasil admin, audit |
| F-09 | Permintaan perubahan info | Pengguna mengajukan perubahan; admin menyetujui/menolak |
| F-10 | Notifikasi | Pusat notifikasi, tandai dibaca, badge belum dibaca |
| F-11 | Favorit game | Tambah/hapus game favorit |
| F-12 | Artikel tersimpan | Tambah/hapus bookmark artikel |
| F-13 | Komunitas | Postingan, komentar, suka, moderasiadmin |
| F-14 | Direktori ruang Discord | Pengajuan ruang, validasi admin, hanya yang disetujui yang publik |
| F-15 | Panel admin | Dashboard, kelola game/artikel/pengguna, laporan & statistik |
| F-16 | Unggah gambar | Avatar & sampul konten via Cloudinary REST (dapat dimatikan) |

### 2.2 Di luar ruang lingkup

Fitur berikut **tidak** ada di kode dan tidak boleh diasumsikan:

- Rating/review game, laporan konten pengguna
- Bracket otomatis, pembayaran, pendaftaran peserta
- Verifikasi email, pemulihan kata sandi, login sosial
- Chat langsung, moderasi otomatis berbasis AI
- Aplikasi mobile native

---

## 3. Persyaratan Fungsional

Setiap persyaratan diberi nomor `FR-xx` dan diidhuyai endpoint/perilaku nyata.

### FR-01 Autentikasi

| ID | Persyaratan | Bukti implementasi |
|---|---|---|
| FR-01.1 | Sistem menyediakan registrasi akun dengan nama, username, email, dan kata sandi | `POST /auth/register` |
| FR-01.2 | Username unik, huruf kecil-kecil, hanya `a-z0-9_`, panjang 3-50 | `registerSchema` (Zod) |
| FR-01.3 | Email unik, valid, panjang maksimal 255 | `registerSchema` |
| FR-01.4 | Kata sandi 8-72 karakter (bcrypt hanya memproses 72 byte pertama) | `registerSchema`, `auth.service.ts` |
| FR-01.5 | Registrasi langsung membuat sesi (cookie sesi diterbitkan) | `auth.service.ts` -' `daftarAkun` |
| FR-01.6 | Sistem menolak email/username yang sudah terdaftar dengan `409 CONFLICT`, termasuk saat dua pendaftaran bersamaan | `isPelanggaranUnik` (Prisma `P2002`) |
| FR-01.7 | Sistem menyediakan login dengan email + kata sandi | `POST /auth/login` |
| FR-01.8 | Respon login gagal selalu sama ("Email atau kata sandi salah.") untuk email tak terdaftar, kata sandi salah, dan akun nonaktif | `auth.service.ts` |
| FR-01.9 | Login ke email tak terdaftar tetap menjalankan `bcrypt.compare` terhadap hash tiruan agar waktu respons tidak membocorkan keberadaan akun | `HASH_TIRUAN` |
| FR-01.10 | Peran **tidak** diambil dari klaim token, melainkan dibaca ulang dari database setiap request | `authenticate.ts` |
| FR-01.11 | Akun nonaktif langsung kehilangan akses (sesi ditolak walau token masih valid) | `authenticate.ts` |
| FR-01.12 | Sesi dicabut otomatis bila `token_version` pada token tidak sama dengan versi di database | `authenticate.ts` (`payload.ver !== user.tokenVersion`) |
| FR-01.13 | Setiap request yang mengubah data memerlukan header `Origin` yang terdaftar, header `X-CSRF-Token` yang sama dengan cookie, dan tanda tangan HMAC valid | `csrfProtection.ts` |
| FR-01.14 | Login dibatasi 5 percobaan per (IP + email) per 15 menit, dan 30 percobaan per IP | `loginPerAkunRateLimiter`, `loginPerIpRateLimiter` |
| FR-01.15 | Registrasi dibatasi 5 percobaan per IP per 15 menit | `registerRateLimiter` |
| FR-01.16 | Logout menghapus cookie sesi dan cookie CSRF | `POST /auth/logout` |
| FR-01.17 | Pengguna dapat melihat profil sesi sendiri | `GET /auth/me` |

### FR-02 Pengaturan akun

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-02.1 | Pengguna dapat mengubah nama, username, bio, dan URL avatar | `PATCH /me/profile` |
| FR-02.2 | Perubahan username divalidasi (unik, pola, panjang) | `updateProfileSchema` |
| FR-02.3 | Pengguna dapat mengganti kata sandi dengan memverifikasi kata sandi saat ini | `PATCH /me/profile/password` |
| FR-02.4 | Pengguna dapat mengunggah avatar sebagai data URL (JPEG/PNG/WebP/GIF, maks 2 MB) | `POST /me/uploads/avatar` |
| FR-02.5 | Email **tidak** dapat diubah (alur verifikasi email belum dibangun) | UI menampilkan email sebagai informasi |
| FR-02.6 | Ganti kata sandi menaikkan `token_version` sehingga semua JWT lama ditolak, namun perangkat yang sedang dipakai tetap login | `cabutSemuaSesi` + penerbitan cookie baru |

### FR-03 Katalog game

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-03.1 | Tamu dapat melihat daftar game yang berstatus `PUBLISHED` | `GET /games` |
| FR-03.2 | Game `DRAFT` tidak muncul di daftar maupun filter, dan `404` di halaman detail | `game.service.ts` |
| FR-03.3 | Pengguna dapat mencari judul (maks 100 karakter, tidak peka huruf besar-kecil) | parameter `q` |
| FR-03.4 | Pengguna dapat memfilter berdasarkan platform dan genre (kategori cocok persis) | parameter `platform`, `genre` |
| FR-03.5 | Daftar_game dipaginasi dengan `page` (min 1) dan `limit` (1-48), disertai `meta` | `meta: { page, limit, total }` |
| FR-03.6 | Metadata filter menampilkan platform dan genre yang tersedia | `GET /games/meta/filters` |
| FR-03.7 | Detail game memuat artikel terkait dan tournament terkait | `GET /games/:slug` |

### FR-04 Berita & panduan

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-04.1 | Konten dibagi dua kelompok: **Berita** (`NEWS`, `UPDATE`, `ESPORTS`) dan **Panduan** (`TIPS`, `TUTORIAL`) | `articlePath()` |
| FR-04.2 | Artikel tayang hanya bila `status = PUBLISHED` **dan** `publishedAt <= sekarang` | `articles.service.ts` |
| FR-04.3 | Artikel `DRAFT` maupun terjadwal ke masa depan tidak dapat diakses publik (`404`) | `articles.service.ts` |
| FR-04.4 | Pencarian artikel maks 150 karakter | parameter `q` |
| FR-04.5 | Parameter `type` dan `category` yang bertentangan ditolak `400 VALIDATION_ERROR` | `listArticlesQuerySchema` |
| FR-04.6 | Parameter `type` opsional pada detail; bila tipe tidak cocok -' `404` | `articleDetailQuerySchema` |
| FR-04.7 | Jumlah artikel per kategori tersedia untuk filter | `GET /articles/meta/filters` |

### FR-05 Pengajuan turnamen

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-05.1 | Pengguna terautentikasi dapat mengajukan turnamen | `POST /submissions` |
| FR-05.2 | Pengajuan memuat judul, game, penyelenggara, deskripsi, tanggal, format, jumlah tim, cara pendaftaran, dan kontak | `createSubmissionSchema` |
| FR-05.3 | Validasi: `endDate >= startDate`, `registrationDeadline <= startDate`, `endDate` tidak boleh sudah lewat | `submissions.service.ts` |
| FR-05.4 | Minimal salah satu dari `registrationUrl` atau `contact` harus diisi | `createSubmissionSchema` |
| FR-05.5 | `gameId` harus menunjuk game berstatus `PUBLISHED` | `submissions.service.ts` |
| FR-05.6 | `teamCount` (2-512) dan `registrationMethod` wajib diisi untuk pengajuan baru | `createSubmissionSchema` |
| FR-05.7 | Satu game tidak boleh memiliki lebih dari satu pengajuan aktif | `submissions.service.ts` |
| FR-05.8 | Pengguna hanya dapat melihat pengajuan miliknya; pengajuan orang lain `404` (bukan `403`) | `submissions.service.ts` |
| FR-05.9 | Pengajuan hanya dapat diperbaiki bila status `NEEDS_REVISION`; setelah perbaikan status kembali `PENDING` | `PATCH /submissions/:id` |
| FR-05.10 | Setelah pengajuan `APPROVED`, data tidak dapat diubah lagi (`409 CONFLICT`) | `submissions.service.ts` |

### FR-06 Tinjauan pengajuan (admin)

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-06.1 | Admin dapat melihat seluruh pengajuan dengan filter & paginasi | `GET /admin/submissions` |
| FR-06.2 | Admin dapat menyetujui, meminta revisi, atau menolak satu pengajuan | `PATCH /admin/submissions/:id/decision` |
| FR-06.3 | Admin dapat memutuskan banyak pengajuan sekaligus | endpoint keputusan massal |
| FR-06.4 | Setiap keputusan menulis baris audit `tournament_reviews` (append-only) | `TournamentReview` |
| FR-06.5 | Penolakan wajib disertai catatan admin | `decisionSchema` |
| FR-06.6 | `APPROVED` dan `REJECTED` bersifat final; keputusan kedua ditolak `409` | `submissions.service.ts` |
| FR-06.7 | Persetujuan membuat record `tournaments` dalam **satu transaksi**; `submission_id` UNIQUE mencegah turnamen ganda | `tournaments.service.ts` |
| FR-06.8 | Notifikasi dikirim hanya saat status benar-benar berubah, dalam transaksi yang sama | `notifikasi.service.ts` |

### FR-07 Turnamen publik

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-07.1 | Turnamen tampil hanya bila `is_published = true` **dan** (bila berasal dari pengajuan) pengajuannya `APPROVED` | `tournaments.service.ts` |
| FR-07.2 | Turnamen dibuat admin tanpa pengajuan (`submission_id` NULL) tetap dapat tampil | `tournaments.service.ts` |
| FR-07.3 | Status ("Mendatang", "Berlangsung", "Selesai") dihitung dari tanggal, bukan kolom tersimpan | `hitungStatusTurnamen` |
| FR-07.4 | Pengguna dapat memfilter status, rentang tanggal, dan game | `listTournamentsQuerySchema` |
| FR-07.5 | Detail tournament memuat hasil **hanya** yang berstatus `APPROVED` | `tournaments.service.ts` |
| FR-07.6 | Turnamen yang belum terbit / pengajuan `PENDING` atau `REJECTED` berada di balik gerbang publik | `tournaments.service.ts` |

### FR-08 Publikasi & manajemen hasil

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-08.1 | Admin dapat menerbitkan atau membatalkan publikasi turnamen | `PATCH /admin/tournaments/:id/publish` |
| FR-08.2 | Turnamen yang belum punya pengajuan `APPROVED` tidak dapat dipublikasikan | `tournaments.service.ts` |
| FR-08.3 | Penyelenggara (pemilik otoois `managerId`) dapat mengirim dan mengubah hasil | `PUT /tournaments/:id/results` |
| FR-08.4 | Setiap hasil baru atau hasil yang isinya berubah berstatus `PENDING_REVIEW` | `tournament-management` |
| FR-08.5 | Hanya admin yang dapat menyetujui hasil; penyelenggara mendapat `403` | `authorize("ADMIN")` |
| FR-08.6 | Admin dapat menyetujui atau menolak hasil dengan catatan | `PATCH /admin/tournaments/:id/results/review` |
| FR-08.7 | Menolak hasil wajib menyertakan catatan | `resultReviewSchema` |
| FR-08.8 | Mengubah isi hasil yang sudah `APPROVED` mengembalikannya ke `PENDING_REVIEW` (hasil sementara tidak tampil publik) | `management.service.ts` |
| FR-08.9 | Baris `APPROVED` yang tidak diubah tetap `APPROVED` dan tetap tampil publik | `management.service.ts` |
| FR-08.10 | Penyelenggara **tidak** dapat menghapus hasil `APPROVED` (`409`); admin dapat menghapus hasil berstatus apa pun | `management.service.ts` |
| FR-08.11 | Setiap pengiriman/perubahan/decision mencatatkan `tournament_result_reviews` sebagai jejak audit | `TournamentResultReview` |
| FR-08.12 | Posisi hasil unik perournament; nomor posisi otomatis dirapikan | `@unique([tournamentId, position])` |
| FR-08.13 | Turnamen milik orang lain dijawab `404`, bukan `403` (tidak membocorkan keberadaan) | `management.service.ts` |

### FR-09 Permintaan perubahan infoecución

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-09.1 | Pengguna dapat mengajukan perubahan info tournament yang sudah terbit | `POST /tournaments/:id/change-requests` |
| FR-09.2 | Permintaan berstatus `PENDING` sampai ditinjau admin | `ChangeRequestStatus` |
| FR-09.3 | Admin dapat menyetujui (perubahan langsung diterapkan) atau menolak dengan catatan | `PATCH /admin/change-requests/:id/decision` |
| FR-09.4 | Permintaan yang sudah diputuskan tidak dapat ditinjau ulang (`409`) | `change-requests.service.ts` |

### FR-10 Notifikasi

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-10.1 | Notifikasi dibuat di dalam transaksi yang sama dengan perubahan status | `notifikasi.service.ts` |
| FR-10.2 | Notifikasi hanya untuk penerima yang terdampak | `Notification.userId` |
| FR-10.3 | Pengguna dapat melihat daftar notifikasi dengan paginasi | `GET /me/notifications` |
| FR-10.4 | Pengguna dapat melihat jumlah notifikasi belum dibaca | `GET /me/notifications/unread-count` |
| FR-10.5 | Pengguna dapat menandai satu notifikasi dibaca dan menandai semua dibaca | `PATCH .../:id/read`, `.../read-all` |

### FR-11 & FR-12 Favorit dan artikel tersimpan

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-11.1 | Pengguna dapat menyimpan/membuang game favorit | `POST/DELETE /me/favorites/:gameId` |
| FR-11.2 | Hanya game `PUBLISHED` yang bisa difavoritkan; selain itu `404` | `favorites.service.ts` |
| FR-12.1 | Pengguna dapat menyimpan/membuang artikel | `POST/DELETE /me/bookmarks/:articleId` |
| FR-12.2 | Menyimpan dua kali tidak menggandakan data (idempoten) | `favorites/bookmarks.service.ts` |
| FR-12.3 | Menghapus data yang tidak ada tetap aman (`200`, `dihapus: 0`) | `bookmarks.service.ts` |
| FR-12.4 | Pengguna hanya melihat dan mengubah miliknya sendiri | `where: { userId }` |

### FR-13 Komunitas

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-13.1 | Tamu dapat melihat daftar postings dan detailnya | `optionalAuthenticate` |
| FR-13.2 | Postingan tersembunyi tidak tampil di daftar publik | `isHidden = false` |
| FR-13.3 | Pengguna terautentikasi dapat membuat, mengubah, dan menghapus postingannya sendiri | `community.service.ts` |
| FR-13.4 | Admin dapat menyembunyikan/menampilkan posting mana pun | `PATCH /admin/community/posts/:id/hide` |
| FR-13.5 | Pengguna dapat komentar dan likes pada posting | `POST /community/posts/:id/comments`, `.../like` |
| FR-13.6 | Komentar hanya dapat dihapus oleh penulisnya atau admin | `community.service.ts` |
| FR-13.7 | Suka bersifat idempoten (tombol toggle) | `CommunityPostLike` PK komposit |
| FR-13.8 | Moderasi admin dicatat sebagai perubahan status tampilan | `isHidden` |

### FR-14 Direktori ruang Discord

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-14.1 | Rekomendasi ruang hanya untuk anggota; tamu mendapat `401` + ajakan masuk | `discord-rooms.routes.ts` |
| FR-14.2 | Hanya ruang `APPROVED` yang tampil pada rekomendasi | `status = APPROVED` |
| FR-14.3 | Pengguna dapat mengajukan ruang dengan tautan `https://discord.gg/<kode>` atau `https://discord.com/invite/<kode>`; format lain `400` | `discordRoomSchema` |
| FR-14.4 | Tautan inviteddinormalisasi dan unik; duplikat `409 CONFLICT` | `discord-rooms.service.ts` |
| FR-14.5 | Pengguna dapat melihat dan memperbaiki pengajuannya yang masih `PENDING` | `GET /community/discord-rooms/mine`, `PATCH /:id` |
| FR-14.6 | Admin dapat menyetujui atau menolak dengan catatan | `PATCH /admin/discord-rooms/:id/review` |
| FR-14.7 | Ruang `PENDING`/`REJECTED` tidak pernah tampil di rekomendasi | `discord-rooms.service.ts` |
| FR-14.8 | Respons rekomendasi tidak memuat identitas pengaju maupun catatan admin | pemilihan field select |

### FR-15 Panel admin

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-15.1 | Panel admin terpisah dari tata letak publik (8 menu) | `AdminLayout.tsx` |
| FR-15.2 | Admin dapat menambah, mengubah, dan menghapus game | `admin-management.routes.ts` |
| FR-15.3 | Admin dapat menambah, mengubah, dan menghapus artikel | `admin-management.routes.ts` |
| FR-15.4 | Slug harus unik; duplikat ditolak | `adminGameSchema`, `adminArticleSchema` |
| FR-15.5 | Admin dapat mengubah peran pengguna (`USER`/`ADMIN`) dan status aktif | `PATCH /admin/users/:id` |
| FR-15.6 | Admin tidak dapat menurunkan peran atau menonaktifkan akunnya sendiri (`409`) | `admin-management.service.ts` |
| FR-15.7 | Menonaktifkan pengguna menaikkan `token_version` -' semua sesinya keluar | `admin-management.service.ts` |
| FR-15.8 | Dashboard menampilkan ringkasan jumlah data dan pengajuan terbaru | `GET /admin/dashboard` |
| FR-15.9 | Laporan menampilkan ringkasan konten, pengguna, seri aktivitas 14 hari, game populer, kontributor | `GET /admin/reports` |

### FR-16 Unggah gambar

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-16.1 | Unggahan memakai REST API Cloudinary (tanpa SDK baru) | `uploads.service.ts` |
| FR-16.2 | Format diizinkan: JPEG, PNG, WebP, GIF | `uploads.service.ts` |
| FR-16.3 | Batas ukuran 2 MB, format data URL base64 | `uploads.service.ts` |
| FR-16.4 | Bila `CLOUDINARY_*` kosong, endpoint membalas `400` dan tombol unggah tidak ditampilkan | `GET /me/uploads/status` |

### FR-17 Antarmuka & navigasi (frontend)

| ID | Persyaratan | Bukti |
|---|---|---|
| FR-17.1 | Halaman admin hanya dapat diakses peran `ADMIN`; peran lain melihat "Akses ditolak" | `RequireRole` |
| FR-17.2 | Halaman personal (notifikasi, favorit, tersimpan, pengaturan, pengajuan) memerlukan sesi; tanpa sesi -' `/login` | `RequireAuth` |
| FR-17.3 | Rute admin memakai tata letak `AdminLayout` yang terpisah | `router.tsx` |
| FR-17.4 | Halaman Turnamen menampilkan tombol "Ajukan turnamen"/"Pengajuan saya" untuk anggota, ajakan masuk untuk tamu | `TournamentsPage.tsx` |
| FR-17.5 | Halaman "Tersimpan" menampilkan kartu ringkas dalam grid 2/3/4/5 kolom sesuai lebar layar | `BookmarksPage.tsx` |
| FR-17.6 | Formulir kata sandi pada halaman masuk & daftar menyediakan tombol ikon mata untuk menampilkan/menyembunyikan sandi | `Field.tsx` (`tampilkanSandi`) |

---

## 4. Persyaratan Non-Fungsional

### 4.1 Kinerja & scalability

| ID | Persyaratan | Ukuran |
|---|---|---|
| NFR-01 | Halaman daftar merespons dalam waktu wajar pada katalog/normal | Batas query timeout axios 15 detik |
| NFR-02 | Pagination wajib pada seluruh endpoint daftar | `limit` dibatasi (mis. 1-48) |
| NFR-03 | Batas ukuran body request 1 MB | `express.json({ limit: "1mb" })` |
| NFR-04 | Batas ukuran unggahan 2 MB | validasi `uploads.service.ts` |

### 4.2 Keamanan

| ID | Persyaratan | Implementasi |
|---|---|---|
| NFR-05 | Kata sandi tidak pernah disimpan sebagai teks biasa | bcrypt (`bcryptjs`), cost 8-15 (default 10) |
| NFR-06 | Sesi memakai JWT HS256 di cookie `HttpOnly` | `playora_token` |
| NFR-07 | Cookie `SameSite=Lax`, `Path=/`, `Secure` otomatis saat `NODE_ENV=production` | `utils/cookies.ts` |
| NFR-08 | Proteksi CSRF signed double-submit pada semua request non-safe | `csrfProtection.ts` |
| NFR-09 | Perbandingan token CSRF dilakukan waktu-konstan | `utils/csrf.ts` |
| NFR-10 | Header `X-Powered-By` dimatikan; header keamanan dasar aktif | `helmet()` |
| NFR-11 | CORS hanya mengizinkan origin terdaftar, dengan kredensial | `config/env.ts` (`CORS_ORIGIN`) |
| NFR-12 | Rate limit pada login & registrasi | `middlewares/rateLimit.ts` |
| NFR-13 | `NODE_ENV=production` mewajibkan HTTPS (server menolak start bila konfigurasi tidak valid) | `config/env.ts` (Zod) |
| NFR-14 | Kegagalan API tidak membocorkan keberadaan sumber daya | `404` (bukan `403`) untuk milik orang lain |
| NFR-15 | Password hash tiruan dipakai agar waktu respons login seragam | `HASH_TIRUAN` |

### 4.3 Keandalan & integritas data

| ID | Persyaratan | Implementasi |
|---|---|---|
| NFR-16 | Perubahan status dan notifikasi terjadi dalam satu transaksi | `prisma.$transaction` |
| NFR-17 | Jejak audit append-only untuk keputusan pengajuan, hasil, dan ruang Discord | 3 tabel review |
| NFR-18 | Aturan referensial database dijaga (cascade/set null/restrict) | `schema.prisma` |
| NFR-19 | Skema diverifikasi otomatis: 96 pemeriksaan struktur + 48 pemeriksaan seed | `npm run db:verify`, `db:verify-seed` |
| NFR-20 | Alur autentikasi diverifikasi E2E: 52 pemeriksaan | `npm run auth:verify` |

### 4.4 Maintainability

| ID | Persyaratan | Implementasi |
|---|---|---|
| NFR-21 | TypeScript strict tanpa `any` yang di-suppress | `tsc --noEmit` bersih |
| NFR-22 | Validasi input terpusat di lapisan API (Zod) | `middlewares/validate.ts` |
| NFR-23 | Nama variabel/field berbahasa Indonesia, konsisten | konvensi repo |
| NFR-24 | Error API memakai satu bentuk envelope | `success/data/meta` dan `success/error` |
| NFR-25 | Pengujian otomatis tersedia untuk unit, API, dan UI | 304 test backend, 182 test frontend |

### 4.5 Kompatibilitas & lingkungan

| ID | Persyaratan |
|---|---|
| NFR-26 | Node.js minimal 20.19 (diuji pada v24.12.0) |
| NFR-27 | MariaDB 10.4+ atau MySQL 8 di `localhost:3306` |
| NFR-28 | Browser modern (ES2022+, `line-clamp`, `:has`) |
| NFR-29 | Seluruh UI berbahasa Indonesia |
| NFR-30 | Antarmuka responsif dari 390 px hingga 1920 px |

---

## 5. Aturan bisnis (ringkasan)

| ID | Aturan |
|---|---|
| BR-01 | Peran hanya `USER` dan `ADMIN` - tidak ada peran baru, tidak ada penugasan manager terpisah. |
| BR-02 | Perubahan peran/nonaktif berlaku seketika karena peran dibaca ulang dari database. |
| BR-03 | Turnamen publik iff `is_published = true` AND pengajuan (bila ada) `APPROVED`. |
| BR-04 | Status tournament = hitungan tanggal (bukan kolom). |
| BR-05 | Artikel publik iff `PUBLISHED` AND `publishedAt <= now`. |
| BR-06 | Pengajuan: `PENDING -' NEEDS_REVISION -' PENDING`; `APPROVED`/`REJECTED` final. |
| BR-07 | Setelah `APPROVED`, isi pengajuan tidak dapat diubah. |
| BR-08 | Persetujuan pengajuan membuat 1 tournament (unik via `submission_id` UNIQUE). |
| BR-09 | Perubahan isi hasil `APPROVED` -' kembali `PENDING_REVIEW` (dan hilang sementara dari publik). |
| BR-10 | Penyelenggara tidak dapat menghapus hasil `APPROVED`; admin dapat menghapus hasil mana pun. |
| BR-11 | Notifikasi hanya dibuat saat status benar-benar berubah, dalam transaksi yang sama. |
| BR-12 | Ganti kata sandi / nonaktifkan akun menaikkan `token_version` -' semua JWT lama ditolak. |
| BR-13 | Resource milik orang lain dijawab `404`, bukan `403` (tidak membocorkan keberadaan). |
| BR-14 | PLAYORA bukan penyelenggara; pendaftaran peserta & pembayaran di luar platform. |
| BR-15 | Rekomendasi ruang Discord hanya untuk anggota dan hanya ruang `APPROVED`. |

---

## 6. Model use case ringkas

```mermaid
graph LR
  T[Tamu] --> UC1[Lihat katalog game]
  T --> UC2[Baca berita & panduan]
  T --> UC3[Lihat direktori turnamen]
  T --> UC4[Baca komunitas]
  P[Pengguna] --> UC5[Kelola akun]
  P --> UC6[Favorit & simpan artikel]
  P --> UC7[Ajukan turnamen]
  P --> UC8[Posting & komentar]
  P --> UC9[Ajukan ruang Discord]
  A[Admin] --> UC10[Review pengajuan]
  A --> UC11[Review hasil]
  A --> UC12[Kelola konten & pengguna]
  A --> UC13[Moderasi komunitas]
  A --> UC14[Lihat laporan]
```

Detail lengkap: [04_UML_Use_Case.md](./04_UML_Use_Case.md)

---

## 7. Antarmuka API (kontrak ringkas)

Basis URL: `http://localhost:5000/api/v1`

### Publik

| Method | Path | Keterangan |
|---|---|---|
| GET | `/health` | Status layanan + koneksi database |
| GET | `/auth/csrf` | Terbitkan cookie + token CSRF |
| POST | `/auth/register` | Daftar akun + buat sesi |
| POST | `/auth/login` | Masuk + buat sesi |
| POST | `/auth/logout` | Hapus sesi |
| GET | `/auth/me` | Profil sesi (wajib sesi) |
| GET | `/games`, `/games/:slug`, `/games/meta/filters` | Katalog game |
| GET | `/articles`, `/articles/:slug`, `/articles/meta/filters` | Berita & panduan |
| GET | `/tournaments`, `/tournaments/:slug` | Direktori turnamen & hasil |
| GET | `/community/posts`, `/community/posts/:id` | Feed komunitas (tamu boleh) |

### Member

| Method | Path | Keterangan |
|---|---|---|
| GET/POST/DELETE | `/me/favorites[/:gameId]` | Game favorit |
| GET/POST/DELETE | `/me/bookmarks[/:articleId]` | Artikel tersimpan |
| GET | `/me/notifications`, `/me/notifications/unread-count` | Notifikasi |
| PATCH | `/me/notifications/:id/read`, `/me/notifications/read-all` | Tandai dibaca |
| GET/PATCH | `/me/profile`, `/me/profile/password` | Profil & kata sandi |
| GET/POST | `/me/uploads/status`, `/me/uploads/avatar` | Unggah avatar |
| POST/GET/PATCH | `/submissions[/:id]` | Pengajuanournament |
| POST/GET | `/tournaments/:id/change-requests` | Permintaan perubahan |
| POST/PATCH/DELETE | `/community/posts[/:id]`, `/community/posts/:id/comments`, `/community/posts/:id/like` | Komunitas |
| GET/POST/PATCH | `/community/discord-rooms[/:id]`, `/community/discord-rooms/mine` | Ruang Discord |

### Admin

| Method | Path | Keterangan |
|---|---|---|
| GET/POST/PATCH/DELETE | `/admin/games[/:id]`, `/admin/articles[/:id]` | Kelola konten |
| GET/PATCH | `/admin/users[/:id]` | Kelola pengguna |
| GET | `/admin/dashboard`, `/admin/reports` | Ringkasan & laporan |
| GET/PATCH | `/admin/tournaments[/:id/publish]` | Publikasi tournament |
| GET/PATCH | `/admin/tournaments/:id/results[.../review]` | Tinjauan hasil |
| GET/PATCH | `/admin/submissions[/:id/decision]` | Tinjauan pengajuan |
| GET/PATCH | `/admin/change-requests[/:id/decision]` | Tinjauan perubahan |
| GET/PATCH | `/admin/community/posts[/:id/hide]` | Moderasi |
| GET/PATCH | `/admin/discord-rooms[/:id/review]` | Validasi ruang Discord |
| POST | `/admin/uploads` | Unggah sampul konten |

---

## 8. Batasan & asumsi

### 8.1 Batasan imposed

| ID | Batasan |
|---|---|
| LIM-01 | Database dibatasi MariaDB 10.4: tanpa `@@fulltext`, tanpa kolom JSON, tanpa generated column, tanpa `CHECK` deklaratif - validasi nilai di lapisan aplikasi (Zod). |
| LIM-02 | Primary key berupa UUID `CHAR(36)` (bukan auto-increment) agar aman untuk replikasi & impor. |
| LIM-03 | Cloudinary belum diaktifkan secara bawaan (`CLOUDINARY_*` kosong di `.env` pengembangan). |
| LIM-04 | `team_count` & `registration_method` nullable di database untuk kompatibilitas baris lama. |
| LIM-05 | `db_turnamen` di server lokal bukan milik PLAYORA - tidak boleh dipakai/diubah. |

### 8.2 Asumsi

| ID | Asumsi |
|---|---|
| ASM-01 | Database `playora_db` tersedia di `localhost:3306` dengan user root. |
| ASM-02 | Frontend dan backend dijalankan pada development (`NODE_ENV=development`). |
| ASM-03 | Deployment production memakai HTTPS dan `JWT_SECRET`/`CSRF_SECRET` acak yang berbeda. |
| ASM-04 | Admin konten adalah subset dari peran `ADMIN` (tidak ada role khusus moderator konten). |

---

## 9. Kriteria penerimaan produk

Sistem dianggap selesai bila:

1. `npm run db:verify` -' 96/96 lolos, `db:verify-seed` -' 48/48 lolos
2. `npm run auth:verify` -' 52/52 lolos (server berjalan)
3. `cd backend && npm test` -' seluruh test lolos (unit + API/Supertest)
4. `cd frontend && npm test` -' 182 test lolos (utilitas + komponen/Testing Library)
5. `npm run typecheck` (frontend & backend) -' exit 0
6. Tidak ada endpoint publik yang membocorkan draft, pengajuan yang belum disetujui, atau hasil yang belum ditinjau
7. Tidak ada fitur di luar MVP yang terimplementasi tanpa persetujuan pemilik proyek

---

## 10. Traceability

| Persyaratan | Implementasi | Bukti uji |
|---|---|---|
| FR-01.1 s.d. FR-01.17 | `backend/src/modules/auth/*`, `backend/src/middlewares/authenticate.ts`, `csrfProtection.ts`, `rateLimit.ts` | `backend/tests/api/auth-token-version.test.ts`, `auth:verify` (52) |
| FR-02.x | `backend/src/modules/profile/*`, `uploads/*` | `backend/tests/api/profile.test.ts`, `uploads.test.ts` |
| FR-03.x | `backend/src/modules/games/*` | `backend/tests/api/games.test.ts`, `tests/unit/games-query.test.ts` |
| FR-04.x | `backend/src/modules/articles/*` | `backend/tests/api/articles.test.ts` |
| FR-05.x, FR-06.x | `backend/src/modules/submissions/*`, `tournament-management/*` | `submissions.test.ts`, `tournament-management.test.ts` |
| FR-07.x, FR-08.x | `backend/src/modules/tournaments/*` | `tournaments.test.ts`, `tournament-management.test.ts` |
| FR-09.x | `backend/src/modules/change-requests/*` | `tournament-management.test.ts` |
| FR-10.x | `backend/src/modules/notifications/*` | `notifications.test.ts` |
| FR-11.x, FR-12.x | `backend/src/modules/favorites/*`, `bookmarks/*` | `personal.test.ts` |
| FR-13.x | `backend/src/modules/community/*` | `community.test.ts` |
| FR-14.x | `backend/src/modules/discord-rooms/*` | `discord-rooms.test.ts` |
| FR-15.x | `backend/src/modules/admin-management/*`, `admin/*` | `admin-management.test.ts`, `admin-reports.test.ts` |
| FR-16.x | `backend/src/modules/uploads/*` | `uploads.test.ts` |
| FR-17.x | `frontend/src/app/router.tsx`, `components/auth/Guards.tsx` | `frontend/src/**/*.test.tsx` (182) |

---

## 11. Dokumen terkait

| Dokumen | Isi |
|---|---|
| [User Story](./02_User_Story_PLAYORA.md) | Cerita pengguna + acceptance criteria |
| [ERD](./03_ERD_PLAYORA.md) | Struktur data |
| [Use Case](./04_UML_Use_Case.md) | Diagram use case |
| [Activity](./05_UML_Activity.md) | Alur kerja proses |
| [Sequence](./06_UML_Sequence.md) | Interaksi objek runtime |
| [Class](./07_UML_Class.md) | Struktur kelas aplikasi |
