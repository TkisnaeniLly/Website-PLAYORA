# UML Use Case - PLAYORA

| Atribut | Nilai |
|---|---|
| Versi | 1.0 |
| Tanggal | 2026-11-09 |
| Aktor | Tamu, Pengguna (USER), Admin (ADMIN) |
| Sumber | `frontend/src/app/router.tsx` + `backend/src/routes/index.ts` |

---

## 1. Diagram Use Case

```mermaid
graph LR
    subgraph TAMU["Tamu (belum masuk)"]
        UC1["UC-01 Lihat katalog game"]
        UC2["UC-02 Cari & filter game"]
        UC3["UC-03 Baca berita & panduan"]
        UC4["UC-04 Baca detail game / artikel"]
        UC5["UC-05 Lihat direktori tournament"]
        UC6["UC-06 Baca detail tournament & hasil"]
        UC7["UC-07 Baca feed komunitas"]
        UC8["UC-08 Daftar akun baru"]
        UC9["UC-09 Masuk ke akun"]
        UC10["UC-10 Keluar dari akun"]
    end

    subgraph PENGGUNA["Pengguna (USER)"]
        UC11["UC-11 Lihat & ubah profil"]
        UC12["UC-12 Ganti kata sandi"]
        UC13["UC-13 Unggah avatar"]
        UC14["UC-14 Simpan / hapus game favorit"]
        UC15["UC-15 Simpan / hapus artikel"]
        UC16["UC-16 Baca & tandai notifikasi"]
        UC17["UC-17 Ajukan tournament"]
        UC18["UC-18 Perbaiki pengajuan (Need Revision)"]
        UC19["UC-19 Pantau pengajuan saya"]
        UC20["UC-20 Kelola hasil tournament sendiri"]
        UC21["UC-21 Ajukan perubahan info tournament"]
        UC22["UC-22 Buat / ubah / hapus postingan"]
        UC23["UC-23 Komentar & suka postingan"]
        UC24["UC-24 Ajukan ruang Discord"]
        UC25["UC-25 Pantau pengajuan ruang Discord"]
    end

    subgraph ADMIN["Admin (ADMIN)"]
        UC26["UC-26 Tinjau pengajuan tournament"]
        UC27["UC-27 Publikasikan / batalkan tournament"]
        UC28["UC-28 Tinjau hasil tournament"]
        UC29["UC-29 Tinjau permintaan perubahan info"]
        UC30["UC-30 Kelola game & artikel"]
        UC31["UC-31 Kelola pengguna & peran"]
        UC32["UC-32 Moderasi komunitas"]
        UC33["UC-33 Validasi ruang Discord"]
        UC34["UC-34 Lihat dashboard & laporan"]
        UC35["UC-35 Unggah sampul konten"]
    end

    TAMU --> UC08
    TAMU --> UC09
    TAMU --> UC01
    TAMU --> UC02
    TAMU --> UC03
    TAMU --> UC04
    TAMU --> UC05
    TAMU --> UC06
    TAMU --> UC07
    TAMU --> UC10

    PENGGUNA --> UC11
    PENGGUNA --> UC12
    PENGGUNA --> UC13
    PENGGUNA --> UC14
    PENGGUNA --> UC15
    PENGGUNA --> UC16
    PENGGUNA --> UC17
    PENGGUNA --> UC18
    PENGGUNA --> UC19
    PENGGUNA --> UC20
    PENGGUNA --> UC21
    PENGGUNA --> UC22
    PENGGUNA --> UC23
    PENGGUNA --> UC24
    PENGGUNA --> UC25

    ADMIN --> UC26
    ADMIN --> UC27
    ADMIN --> UC28
    ADMIN --> UC29
    ADMIN --> UC30
    ADMIN --> UC31
    ADMIN --> UC32
    ADMIN --> UC33
    ADMIN --> UC34
    ADMIN --> UC35


    UC08 -.->|<<extend>>| UC09
    UC26 -.->|<<extend>>| UC27
    UC28 -.->|<<extend>>| UC27
    UC29 -.->|<<extend>>| UC26
    UC33 -.->|<<extend>>| UC32
    UC-22 -.<<include>>. UC-23
```

---

## 2. Deskripsi Use Case

Format deskripsi ringkas: **Aktor**, **Pra-kondisi**, **Alur utama**, **Alur alternatif/eksepsi**, **Post-kondisi**.

### UC-01 Lihat katalog game
| Aspek | Keterangan |
|---|---|
| Aktor | Tamu, Pengguna, Admin |
| Pra-kondisi | - |
| Alur utama | 1. Pengguna membuka `/games`. 2. Sistem menampilkan game berstatus `PUBLISHED` secara terpaginasi. |
| Eksepsi | Data kosong: sistem menampilkan state "belum ada". |
| Post-kondisi | - |
| API | `GET /api/v1/games` |

### UC-02 Cari & filter game
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna mengetik kata kunci atau memilih platform/genre. 2. Sistem memfilter judul (case-insensitive) dan mencocokkan platform/genre secara persis. |
| Eksepsi | Kata kunci > 100 karakter ditolak `400`. |
| API | `GET /api/v1/games?q=&platform=&genre=&page=&limit=` |

### UC-03 Baca berita & panduan
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna membuka `/news` (kategori `NEWS`, `UPDATE`, `ESPORTS`) atau `/guides` (`TIPS`, `TUTORIAL`). 2. Sistem menampilkan artikel `PUBLISHED` yang sudah tayang. |
| Eksepsi | Kombinasi `type` dan `category` bertentangan ditolak `400`. |
| API | `GET /api/v1/articles` |

### UC-04 Baca detail game / artikel
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna memilih kartu. 2. Sistem menampilkan detail beserta konten terkait. |
| Eksepsi | Game `DRAFT` atau artikel terjadwal/draf membalas `404`. |
| API | `GET /api/v1/games/:slug`, `GET /api/v1/articles/:slug` |

### UC-05 Lihat direktori tournament
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna membuka `/tournaments`. 2. Sistem menampilkan tournament yang terbit dan disetujui, dengan status hasil hitungan tanggal. |
| Eksepsi | Pengguna belum masuk melihat tombol "Masuk" (bukan form pengajuan). |
| API | `GET /api/v1/tournaments` |

### UC-06 Baca detail tournament & hasil
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna membuka `/tournaments/:slug`. 2. Sistem menampilkan detail dan hasil yang berstatus `APPROVED` saja. |
| Eksepsi | Belum ada hasil: sistem menampilkan "Hasil pertandingan belum tersedia". |
| API | `GET /api/v1/tournaments/:slug` |

### UC-07 Baca feed komunitas
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Tamu membuka `/community`. 2. Sistem menampilkan postingan yang tidak disembunyikan. |
| API | `GET /api/v1/community/posts` |

### UC-08 Daftar akun baru
| Aspek | Keterangan |
|---|---|
| Pra-kondisi | Belum memiliki sesi. |
| Alur utama | 1. Pengguna mengisi nama, username, email, kata sandi. 2. Sistem memvalidasi, membuat akun, menerbitkan sesi, dan mengarahkan ke beranda. |
| Eksepsi | Email/username terpakai `409`; format tidak valid `400`; melewati 5 percobaan `429`. |
| API | `POST /api/v1/auth/register` |

### UC-09 Masuk ke akun
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna mengisi email dan kata sandi. 2. Sistem memverifikasi hash, menerbitkan cookie sesi, dan mengarahkan ke beranda. |
| Eksepsi | Kredensial salah atau akun nonaktif: pesan "Email atau kata sandi salah."; melebihi rate limit: `429`. |
| API | `POST /api/v1/auth/login` |

### UC-10 Keluar dari akun
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna memilih "Keluar" pada dropdown profil. 2. Sistem menghapus cookie sesi dan CSRF. |
| API | `POST /api/v1/auth/logout` |

### UC-11 Lihat & ubah profil
| Aspek | Keterangan |
|---|---|
| Pra-kondisi | Sesi aktif. |
| Alur utama | 1. Pengguna membuka `/profile/settings`. 2. Pengguna mengubah nama/username/bio/avatar. 3. Sistem menyimpan. |
| Eksepsi | Username terpakai `409`. Email tidak dapat diubah (read-only). |
| API | `GET/PATCH /api/v1/me/profile` |

### UC-12 Ganti kata sandi
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna memasukkan kata sandi saat ini, baru, dan konfirmasi. 2. Sistem memverifikasi, meng-hash kata sandi baru, menaikkan `token_version`, dan menerbitkan cookie baru. |
| Eksepsi | Kata sandi saat ini salah `400`; konfirmasi tidak cocok `400`. |
| API | `PATCH /api/v1/me/profile/password` |

### UC-13 Unggah avatar
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna memilih gambar. 2. Frontend mengubahnya menjadi data URL. 3. Backend memvalidasi format/ukuran lalu mengunggah ke Cloudinary. |
| Eksepsi | Format tidak diizinkan atau > 2 MB `400`; konfigurasi Cloudinary kosong `400`. |
| API | `GET /api/v1/me/uploads/status`, `POST /api/v1/me/uploads/avatar` |

### UC-14 Simpan / hapus game favorit
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna menekan ikon favorit. 2. Sistem menyimpan atau menghapus (idempoten). |
| Eksepsi | Game bukan `PUBLISHED` atau tidak ada `404`. |
| API | `POST/DELETE /api/v1/me/favorites/:gameId` |

### UC-15 Simpan / hapus artikel
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna menekan "Simpan artikel". 2. Sistem menyimpan atau menghapus secara idempoten. 3. Halaman `/profile/bookmarks` menampilkan kartu ringkas. |
| API | `POST/DELETE /api/v1/me/bookmarks/:articleId`, `GET /api/v1/me/bookmarks` |

### UC-16 Baca & tandai notifikasi
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna membuka `/notifications`. 2. Sistem menampilkan daftar. 3. Pengguna menandai satu atau semua dibaca. |
| API | `GET /api/v1/me/notifications`, `PATCH .../:id/read`, `PATCH .../read-all` |

### UC-17 Ajukan tournament
| Aspek | Keterangan |
|---|---|
| Pra-kondisi | Sesi aktif. |
| Alur utama | 1. Pengguna membuka `/tournaments/submit`. 2. Mengisi formulir. 3. Sistem memvalidasi, menyimpan pengajuan berstatus `PENDING`, dan mengirim notifikasi. |
| Eksepsi | Tanggal tidak valid, game tidak `PUBLISHED`, tanpa kontak/tautan, atau game sudah punya pengajuan aktif. |
| API | `POST /api/v1/submissions` |

### UC-18 Perbaiki pengajuan (Perlu Revisi)
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Admin meminta revisi. 2. Pengguna memperbaiki di `/tournaments/submissions/:id`. 3. Status kembali `PENDING` dan catatan admin dikosongkan. |
| Eksepsi | Status bukan `NEEDS_REVISION` atau sudah `APPROVED` `409`. |
| API | `PATCH /api/v1/submissions/:id` |

### UC-19 Pantau pengajuan saya
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna membuka `/tournaments/submissions`. 2. Sistem menampilkan pengajuan miliknya beserta status dan catatan admin. |
| Eksepsi | Pengajuan milik orang lain `404`. |
| API | `GET /api/v1/submissions`, `GET /api/v1/submissions/:id` |

### UC-20 Kelola hasil tournament sendiri
| Aspek | Keterangan |
|---|---|
| Pra-kondisi | Pengguna adalah pengelola tournament (`managerId`). |
| Alur utama | 1. Pengguna membuka `/tournaments/:id/results/manage`. 2. Mengisi posisi, tim/players, catatan. 3. Sistem menyimpan dengan status `PENDING_REVIEW`. |
| Eksepsi | Bukan pengelola `404`; hasil `APPROVED` tidak dapat dihapus `409`. |
| API | `GET /api/v1/tournaments/:id/results/manage`, `PUT /api/v1/tournaments/:id/results` |

### UC-21 Ajukan perubahan info tournament
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna membuka `/tournaments/:id/change-requests`. 2. Mengisi bagian yang ingin diubah. 3. Sistem menyimpan permintaan berstatus `PENDING`. |
| API | `POST/GET /api/v1/tournaments/:id/change-requests` |

### UC-22 Buat / ubah / hapus postingan
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna membuat postingan berisi judul, isi, kategori. 2. Pengguna dapat mengubah atau menghapus postingannya sendiri. |
| Eksepsi | Admin dapat menyembunyikan posting mana pun. |
| API | `POST/PATCH/DELETE /api/v1/community/posts[/:id]` |

### UC-23 Komentar & suka postingan
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna mengetik komentar lalu mengirim. 2. Pengguna menekan ikon suka untuk memberi atau membatalkan suka. |
| Eksepsi | Tamu tidak dapat komentar/menyukai (diarahkan masuk). |
| API | `POST /api/v1/community/posts/:id/comments`, `POST /api/v1/community/posts/:id/like` |

### UC-24 Ajukan ruang Discord
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna mengisi nama, tautan undangan, deskripsi, game, jumlah anggota. 2. Sistem memvalidasi format tautan dan menyimpan berstatus `PENDING`. |
| Eksepsi | Format tautan salah `400`; tautan duplikat `409`. |
| API | `POST /api/v1/community/discord-rooms` |

### UC-25 Pantau pengajuan ruang Discord
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Pengguna membuka bagian "Ruang saya". 2. Sistem menampilkan status pengajuan dan catatan admin. |
| API | `GET /api/v1/community/discord-rooms/mine` |

### UC-26 Tinjau pengajuan tournament
| Aspek | Keterangan |
|---|---|
| Pra-kondisi | Peran ADMIN. |
| Alur utama | 1. Admin membuka `/admin/submissions`. 2. Admin melihat pratinjau detail. 3. Admin menyetujui, meminta revisi, atau menolak. 4. Sistem menyimpan keputusan + jejak audit + notifikasi. |
| Eksepsi | Penolakan tanpa catatan ditolak `400`; keputusan kedua `409`. |
| API | `GET /api/v1/admin/submissions`, `PATCH /api/v1/admin/submissions/:id/decision` |

### UC-27 Publikasikan / batalkan tournament
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Admin membuka tab Turnamen. 2. Admin memublikasikan atau membatalkan. 3. Sistem mengubah `is_published` dan mencatat penerbit. |
| Eksepsi | Pengajuan belum `APPROVED` `409`. |
| API | `PATCH /api/v1/admin/tournaments/:id/publish` |

### UC-28 Tinjau hasil tournament
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Admin membuka daftar hasil. 2. Admin menyetujui atau menolak dengan catatan. 3. Sistem mengubah status dan mencatat audit. |
| Eksepsi | Penolakan tanpa catatan ditolak `400`. |
| API | `GET /api/v1/admin/tournaments/:id/results`, `PATCH /api/v1/admin/tournaments/:id/results/review` |

### UC-29 Tinjau permintaan perubahan info
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Admin membuka tab Perubahan. 2. Admin menyetujui (perubahan langsung diterapkan) atau menolak. |
| Eksepsi | Permintaan yang sudah diputuskan `409`. |
| API | `GET /api/v1/admin/change-requests`, `PATCH /api/v1/admin/change-requests/:id/decision` |

### UC-30 Kelola game & artikel
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Admin membuat konten (draf). 2. Admin mengisi slug, lalu menerbitkan. 3. Admin dapat menghapus bila tidak dirujuk. |
| Eksepsi | Slug duplikat `409`; konten yang dirujuk tidak dapat dihapus `409`. |
| API | `GET/POST/PATCH/DELETE /api/v1/admin/games[/:id]`, `.../articles[/:id]` |

### UC-31 Kelola pengguna & peran
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Admin mencari pengguna. 2. Admin mengubah peran atau status aktif. 3. Sistem menyimpan dan menaikkan `token_version` bila dinonaktifkan. |
| Eksepsi | Admin tidak dapat menurunkan peran/menonaktifkan dirinya sendiri `409`. |
| API | `GET/PATCH /api/v1/admin/users[/:id]` |

### UC-32 Moderasi komunitas
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Admin membuka tab Postingan. 2. Admin menyembunyikan atau menampilkan kembali sebuah posting. |
| API | `GET /api/v1/admin/community/posts`, `PATCH /api/v1/admin/community/posts/:id/hide` |

### UC-33 Validasi ruang Discord
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Admin membuka tab Ruang Discord. 2. Admin menyetujui atau menolak dengan catatan. 3. Sistem mengirim notifikasi ke pengaju. |
| API | `GET /api/v1/admin/discord-rooms`, `PATCH /api/v1/admin/discord-rooms/:id/review` |

### UC-34 Lihat dashboard & laporan
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Admin membuka `/admin` untuk ringkasan. 2. Admin membuka `/admin/reports` untuk statistik 14 hari, game populer, kontributor. |
| API | `GET /api/v1/admin/dashboard`, `GET /api/v1/admin/reports` |

### UC-35 Unggah sampul konten
| Aspek | Keterangan |
|---|---|
| Alur utama | 1. Admin memilih gambar sampul. 2. Sistem mengunggah dan mengembalikan URL. |
| API | `POST /api/v1/admin/uploads` |

---

## 3. Matriks Aktor x Use Case

| Use Case | Tamu | Pengguna | Admin |
|---|:--:|:--:|:--:|
| UC-01 Lihat katalog game | x | x | x |
| UC-02 Cari & filter game | x | x | x |
| UC-03 Baca berita & panduan | x | x | x |
| UC-04 Detail game / artikel | x | x | x |
| UC-05 Direktori tournament | x | x | x |
| UC-06 Detail tournament & hasil | x | x | x |
| UC-07 Feed komunitas | x | x | x |
| UC-08 Daftar akun | x | - | - |
| UC-09 Masuk | x | - | - |
| UC-10 Keluar | - | x | x |
| UC-11 Profil | - | x | x |
| UC-12 Ganti kata sandi | - | x | x |
| UC-13 Unggah avatar | - | x | x |
| UC-14 Favorit game | - | x | x |
| UC-15 Artikel tersimpan | - | x | x |
| UC-16 Notifikasi | - | x | x |
| UC-17 Ajukan tournament | - | x | - |
| UC-18 Perbaiki pengajuan | - | x | - |
| UC-19 Pantau pengajuan | - | x | - |
| UC-20 Kelola hasil sendiri | - | x | - |
| UC-21 Permintaan perubahan | - | x | - |
| UC-22 Postingan | - | x | x |
| UC-23 Komentar & suka | - | x | x |
| UC-24 Ajukan ruang Discord | - | x | - |
| UC-25 Pantau ruang Discord | - | x | - |
| UC-26 Tinjau pengajuan | - | - | x |
| UC-27 Publikasi tournament | - | - | x |
| UC-28 Tinjau hasil | - | - | x |
| UC-29 Tinjau perubahan info | - | - | x |
| UC-30 Kelola konten | - | - | x |
| UC-31 Kelola pengguna | - | - | x |
| UC-32 Moderasi komunitas | - | - | x |
| UC-33 Validasi ruang Discord | - | - | x |
| UC-34 Dashboard & laporan | - | - | x |
| UC-35 Unggah sampul | - | - | x |

---

## 4. Hubungan antar use case

| Relasi | Pasangan | Alasan |
|---|---|---|
| `<<extend>>` | UC-09 memperluas UC-08 | Menasuk tanpa akun diperluas dengan pendaftaran lebih dulu |
| `<<extend>>` | UC-27 memperluas UC-26 | Publikasi perlu pengajuan yang disetujui lebih dulu |
| `<<extend>>` | UC-28 <- UC-27 | Tinjauan hasil dijalankan pada tournament yang sudah terbit |
| `<<extend>>` | UC-29 <- UC-26 | Permintaan perubahan berasal dari pengajuan yang disetujui |
| `<<extend>>` | UC-33 <- UC-32 | Validasi ruang punya pola moderasi yang sama dengan komunitas |
| `<<include>>` | UC-22 memuat UC-23 | interaksi posting tidak dapat tanpa konten posting |

---

## 5. Dokumen terkait

| Dokumen | Isi |
|---|---|
| [SRS](./01_SRS_PLAYORA.md) | Persyaratan fungsional |
| [User Story](./02_User_Story_PLAYORA.md) | Cerita & kriteria penerimaan |
| [Activity](./05_UML_Activity.md) | Alur proses |
| [Sequence](./06_UML_Sequence.md) | Interaksi runtime |
