# UML Activity Diagram - PLAYORA

| Atribut | Nilai |
|---|---|
| Versi | 1.0 |
| Tanggal | 2026-11-09 |
| Cakupan | Alur proses utama yang berjalan di server (backend) |
| Sumber | `backend/src/modules/*/*.service.ts`, `backend/src/middlewares/*` |

---

## 1. Peta Alur

| ID | Alur | Pemicu | aktor |
|---|---|---|---|
| ACT-01 | Registrasi akun | Formulir `/register` dikirim | Tamu |
| ACT-02 | Login | Formulir `/login` dikirim | Tamu |
| ACT-03 | Request terautentikasi | Setiap request ke endpoint privat | Pengguna |
| ACT-04 | Pengajuan tournament | Kirim formulir `/tournaments/submit` | Pengguna |
| ACT-05 | Tinjauan pengajuan | Admin memutuskan pengajuan | Admin |
| ACT-06 | Publikasi tournament | Admin menerbitkan | Admin |
| ACT-07 | Tinjauan hasil | Admin menyetujui/menolak hasil | Admin |
| ACT-08 | Interaksi komunitas | Suka / komentar | Pengguna |
| ACT-09 | Request yang mengubah data (CSRF) | Setiap POST/PATCH/PUT/DELETE | Sistem |

---

## 2. ACT-01 Registrasi akun

```mermaid
flowchart TD
    A([Mulai]) --> B[User mengisi form /register]
    B --> C{Sesi sudah ada?}
    C -- Ya --> Z([Selesai: arahkan ke beranda])
    C -- Tidak --> D[Ambil token CSRF]
    D --> E[POST /auth/register]
    E --> F{Validasi Zod<br/>nama, username, email, sandi}
    F -- Gagal --> G[Tampilkan pesan per field]
    G --> B
    F -- Lulus --> H{Email atau username<br/>sudah dipakai?}
    H -- Ya --> I[409 CONFLICT<br/>Email atau username sudah digunakan]
    I --> B
    H -- Tidak --> J[Hash kata sandi dengan bcrypt]
    J --> K[Buat user baru<br/>role USER, token_version 0]
    K --> L[Terbitkan cookie sesi + CSRF]
    L --> M[Redirect ke beranda]
    M --> Z
```

Catatan:
- Pendaftaran otomatis membuat sesi; pengguna tidak perlu login kedua kali.
- Batas 5 pendaftaran per IP per 15 menit (`registerRateLimiter`).

---

## 3. ACT-02 Login

```mermaid
flowchart TD
    A([Mulai]) --> B[User mengisi form /login]
    B --> C[Ambil token CSRF]
    C --> D[POST /auth/login]
    D --> E{Rate limit<br/>per IP + email}
    E -- Terlampaui --> R[429 RATE_LIMITED]
    R --> Z([Selesai])
    E -- Lolos --> F{Cari user berdasarkan email}
    F -- Tidak ada --> G[Hitung bcrypt terhadap hash tiruan]
    F -- Ada --> H{Bcrypt.compare}
    G --> I[401 Email atau kata sandi salah]
    H -- Salah --> I
    H -- Benar --> J{User is_active?}
    J -- Tidak --> I
    J -- Ya --> K[Terbitkan cookie sesi<br/>berisi token_version terbaru]
    K --> L[Redirect ke beranda]
    L --> Z
    I --> Z
```

Catatan:
- Jalur "user tidak ada" tetap menjalankan `bcrypt.compare` agar waktu respons
  tidak membocorkan keberadaan akun.
- Pesan galat identik untuk kredensial salah dan akun nonaktif.

---

## 4. ACT-03 Request terautentikasi

```mermaid
flowchart TD
    A([Mulai]) --> B[Permintaan masuk ke /api/v1]
    B --> C{Cookie playora_token ada?}
    C -- Tidak --> X[401 UNAUTHORIZED]
    X --> Z([Selesai])
    C -- Ya --> D[Verifikasi tanda tangan JWT<br/>algoritma HS256]
    D -- Gagal --> X
    D -- Berhasil --> E[Muat user dari database<br/>berdasarkan payload.sub]
    E --> F{User ada dan aktif?}
    F -- Tidak --> X
    F -- Ya --> G{Token version sama<br/>dengan database?}
    G -- Tidak --> X
    G -- Ya --> H[Pasang req.user<br/>peran dibaca dari database]
    H --> I{Endpoint admin?}
    I -- Tidak --> J[Eksekusi handler]
    I -- Ya --> K{Peran = ADMIN?}
    K -- Tidak --> Y[403 FORBIDDEN]
    K -- Ya --> J
    J --> Z([Selesai])
    Y --> Z
```

Catatan: peran **tidak** dibaca dari klaim token, sehingga perubahan peran atau
penonaktifan akun langsung berlaku.

---

## 5. ACT-04 Pengajuan tournament

```mermaid
flowchart TD
    A([Mulai]) --> B[User membuka /tournaments/submit]
    B --> C[Muat daftar game PUBLISHED]
    C --> D[User mengisi formulir]
    D --> E[POST /submissions]
    E --> F{Validasi Zod<br/>tanggal, kontak, format, tim}
    F -- Gagal --> G[Tampilkan pesan per field]
    G --> D
    F -- Lulus --> H{Game berstatus PUBLISHED?}
    H -- Tidak --> I[400 VALIDATION_ERROR]
    I --> D
    H -- Ya --> J{Game sudah punya<br/>pengajuan aktif?}
    J -- Ya --> K[409 CONFLICT]
    K --> D
    J -- Tidak --> L[Simpan pengajuan<br/>status PENDING]
    L --> M[Buat notifikasi SUBMISSION_CREATED<br/>dalam transaksi yang sama]
    M --> N[Redirect ke daftar pengajuan]
    N --> Z([Selesai])
```

---

## 6. ACT-05 Tinjauan pengajuan (admin)

```mermaid
flowchart TD
    A([Mulai]) --> B[Admin membuka /admin/submissions]
    B --> C[Ambil antrean pengajuan]
    C --> D[Admin membuka pratinjau detail]
    D --> E{Pilihan keputusan}
    E -- Minta revisi --> F[Catatan wajib diisi]
    E -- Tolak --> F
    E -- Setujui --> G[Set status APPROVED]
    F --> H{Pilihan: revisi atau tolak?}
    H -- Revisi --> I[Set status NEEDS_REVISION]
    H -- Tolak --> J[Set status REJECTED]
    I --> K[Catatan admin disimpan]
    J --> K
    G --> L[Buat record tournament<br/>dalam satu transaksi]
    K --> M[Catat tournament_reviews]
    M --> N[Buat notifikasi ke pengaju]
    L --> M
    N --> O[Perbarui antrean]
    O --> Z([Selesai])
```

Catatan: `APPROVED` dan `REJECTED` bersifat final; keputusan kedua ditolak `409`.

---

## 7. ACT-06 Publikasi tournament

```mermaid
flowchart TD
    A([Mulai]) --> B[Admin membuka tab Turnamen]
    B --> C[Pilih tournament]
    C --> D{is_published sudah true?}
    D -- Ya --> E[Batalkan publikasi]
    D -- Tidak --> F{"Pengajuan (bila ada)<br/>berstatus APPROVED?"}
    F -- Tidak --> G[409 CONFLICT<br/>Turnamen belum disetujui]
    G --> Z([Selesai])
    F -- Ya --> H[Set is_published = true<br/>catat published_at dan published_by]
    E --> H2[Set is_published = false]
    H --> I[Turnamen tampil di direktori publik]
    H2 --> J[Turnamen hilang dari direktori publik]
    I --> Z
    J --> Z
```

---

## 8. ACT-07 Tinjauan hasil pertandingan

```mermaid
flowchart TD
    A([Mulai]) --> B[Penyelenggara mengirim hasil]
    B --> C[Simpan TournamentResult<br/>status PENDING_REVIEW]
    C --> D[Catat TournamentResultReview<br/>aksi SUBMITTED]
    D --> E[Hasil tidak tampil di halaman publik]
    E --> F[Admin membuka tinjauan hasil]
    F --> G{Keputusan}
    G -- Tolak --> H[Catatan wajib diisi]
    H --> I[Set status REJECTED]
    G -- Setujui --> J[Set status APPROVED]
    I --> K[Catat audit REJECTED]
    J --> L[Catat audit APPROVED]
    K --> M[Notifikasi ke penyelenggara]
    L --> M
    M --> N[Hasil APPROVED tampil publik]
    N --> Z([Selesai])
```

Catatan: bila isi hasil `APPROVED` diubah, status kembali menjadi `PENDING_REVIEW`
dan hasil sementara hilang dari halaman publik.

---

## 9. ACT-08 Interaksi komunitas

```mermaid
flowchart TD
    A([Mulai]) --> B[Pengguna membuka /community]
    B --> C[Tampilkan postingan yang<br/>tidak disembunyikan]
    C --> D[Pengguna menekan suka]
    D --> E{Sudah suka?}
    E -- Belum --> F[INSERT community_post_likes]
    E -- Sudah --> G[DELETE community_post_likes]
    F --> H[Perbarui jumlah suka]
    G --> H
    H --> I[Pengguna menulis komentar]
    I --> J[INSERT community_comment]
    J --> K[Notifikasi / tampil di detail]
    K --> Z([Selesai])
```

---

## 10. ACT-09 Request yang mengubah data (proteksi CSRF)

```mermaid
flowchart TD
    A([Mulai]) --> B[Permintaan POST/PATCH/PUT/DELETE]
    B --> C{Header Origin ada?}
    C -- Tidak --> X[403 CSRF_ORIGIN_INVALID]
    C -- Ya --> D{Origin termasuk CORS_ORIGIN?}
    D -- Tidak --> X
    D -- Ya --> E{Header X-CSRF-Token ada?}
    E -- Tidak --> Y[403 CSRF_TOKEN_MISSING]
    E -- Ya --> F{Token sama dengan<br/>cookie playora_csrf?<br/>perbandingan waktu-konstan}
    F -- Tidak --> Z[403 CSRF_TOKEN_MISMATCH]
    F -- Ya --> G{Tanda tangan HMAC valid?}
    G -- Tidak --> W[403 CSRF_TOKEN_INVALID]
    G -- Ya --> H[Lanjut ke handler]
    H --> S([Selesai])
    X --> S
    Y --> S
    Z --> S
    W --> S
```

---

## 11. Alur gabungan: pengajuan menjadi hasil publik

```mermaid
flowchart LR
    A[Pengguna mengajukan] --> B[status PENDING]
    B --> C{Admin keputusan}
    C -- Setujui --> D[status APPROVED<br/>+ tournament dibuat]
    C -- Minta revisi --> E[status NEEDS_REVISION]
    E --> F[Pengguna memperbaiki]
    F --> B
    C -- Tolak --> G[status REJECTED<br/>final]
    D --> H{Admin publikasikan}
    H -- Ya --> I[Turnamen tampil publik]
    H -- Belum --> J[Belum tampil]
    I --> K[Penyelenggara kirim hasil]
    K --> L[status PENDING_REVIEW]
    L --> M{Admin tinjau}
    M -- Setujui --> N[status APPROVED<br/>tampil publik]
    M -- Tolak --> O[status REJECTED<br/>catatan wajib]
    O --> K
```

---

## 12. Dokumen terkait

| Dokumen | Isi |
|---|---|
| [SRS](./01_SRS_PLAYORA.md) | Persyaratan fungsional |
| [Use Case](./04_UML_Use_Case.md) | Diagram use case |
| [Sequence](./06_UML_Sequence.md) | Interaksi objek runtime |
