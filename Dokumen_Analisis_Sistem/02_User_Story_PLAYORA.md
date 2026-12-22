# User Story - PLAYORA

Dokumen ini memuat cerita pengguna (*user story*) beserta kriteria penerimaan
(*acceptance criteria*) yang diturunkan langsung dari perilaku sistem yang
terimplementasi dan teruji. Format: **Sebagai** "peran" **saya ingin**
"kemampuan" **supaya** "nilai".

| Atribut | Nilai |
|---|---|
| Versi | 1.0 |
| Tanggal | 2026-11-09 |
| Produk | PLAYORA Tahap 10 |

> **Catatan**: setiap stories diberi penomoran `US-<epik>.<urutan>` dan ditautkan
> ke persyaratan SRS (`FR-xx`) serta artefak pengujiannya.

---

## Daftar Epik

| Epik | Prefix | Ringkasan |
|---|---|---|
| EP-1 Autentikasi & akun | US-1.x | Registrasi, login, sesi, pengaturan akun |
| EP-2 Katalog game | US-2.x | Browsing, cari, filter game |
| EP-3 Berita & panduan | US-3.x | Membaca, mencari, memfilter artikel |
| EP-4 Turnamen & pengajuan | US-4.x | Pengajuan, tinjauan, dan review admin |
| EP-5 Hasil & perubahan info | US-5.x | Submit hasil, tinjauan admin, permintaan perubahan |
| EP-6 Interaksi personal | US-6.x | Favorit, artikel tersimpan, notifikasi |
| EP-7 Komunitas & Discord | US-7.x | Postingan, komentar, suka, ruang Discord |
| EP-8 Panel admin | US-8.x | Dashboard, konten, pengguna, laporan |

---

## EP-1 Autentikasi & akun

### US-1.1 - Daftar akun baru
**Sebagai** tamu, **saya ingin** membuat akun dengan nama, username, email, dan
kata sandi, **supaya** saya dapat menyimpan favorit dan mengajukan `turnamen`.

Acceptance criteria:
1. Formulir menolak nama < 2 karakter, username < 3 karakter, username dengan
   karakter di luar `a-z0-9_`, email tidak valid, dan kata sandi < 8 karakter.
2. Username dan email bersifat unik; bila sudah dipakai, sistem membalas
   `409 CONFLICT` dengan pesan yang jelas.
3. Pendaftaran berhasil memuatkan sesi aktif (langsung masuk ke beranda).
4. Kata sandi disimpan sebagai hash bcrypt, tidak pernah sebagai teks biasa.

**Pemetaan**: FR-01.1 s.d. FR-01.6 · **Uji**: `backend/tests/api/auth-token-version.test.ts`

### US-1.2 - Masuk ke akun
**Sebagai** pengguna terdaftar, **saya ingin** masuk dengan email dan kata
sandi, **supaya** saya dapat mengakses fitur personal.

Acceptance criteria:
1. Kredensial benar -' sesi terbit dan pengguna diarahkan ke beranda.
2. Email tidak terdaftar, kata sandi salah, atau akun nonaktif -' pesan identik:
   "Email atau kata sandi salah."
3. Waktu respons login email tak terdaftar tetap setara dengan login yang gagal
   (perbandingan bcrypt dijalankan juga untuk email tak terdaftar).
4. Setelah 5 percobaan gagal untuk email yang sama dari IP yang sama, sistem
   membalas `429 RATE_LIMITED`.

**Pemetaan**: FR-01.7 s.d. FR-01.9, FR-01.14 · **Uji**: `auth:verify` (52 pemeriksaan)

### US-1.3 - Melihat ikon mata pada kata sandi
**Sebagai** pengguna, **saya ingin** menampilkan atau menyembunyikan kata sandi
yang saya ketik, **supaya** saya dapat memastikan tidak salah mengetik.

Acceptance criteria:
1. Tombol ikon mata tersedia pada halaman masuk dan halaman daftar.
2. Klik pertama mengubah kolom kata sandi dari `password` menjadi `text`.
3. Klik kedua mengembalikannya menjadi `password`.
4. Nilai yang sudah diketik tidak hilang saat tombol ditekan.
5. Tombol memiliki `type="button"` sehingga tidak mengirim formulir.
6. Label aksesibel berpindah antara "Tampilkan kata sandi" dan
   "Sembunyikan kata sandi"; `aria-pressed` ikut berubah.

**Pemetaan**: FR-17.6 · **Uji**: `frontend/src/components/ui/Field.test.tsx`

### US-1.4 - Sesi tetap hidup antar-halaman
**Sebagai** pengguna yang sudah masuk, **saya ingin** tetap masuk saat
menjelajah halaman, **supaya** saya tidak perlu masuk berulang kali.

Acceptance criteria:
1. Token disimpan pada cookie `HttpOnly` sehingga tidak dapat dibaca JavaScript.
2. Setiap request memuat ulang peran dari database, sehingga perubahan peran
   atau penonaktifan akun langsung berlaku tanpa menunggu token kedaluwarsa.
3. Halaman personal tanpa sesi mengarahkan ke `/login`.

**Pemetaan**: FR-01.10, FR-01.11, FR-17.2 · **Uji**: `auth:verify`

### US-1.5 - Mengubah profil
**Sebagai** pengguna, **saya ingin** memperbarui nama, username, bio, dan
avatar, **supaya** profil saya tetap akurat.

Acceptance criteria:
1. Perubahan valid langsung tersimpan dan tampil di header/profil.
2. Username yang sudah dipakai pengguna lain ditolak.
3. Email ditampilkan sebagai informasi (read-only) dan tidak dapat diubah.

**Pemetaan**: FR-02.1, FR-02.2, FR-02.5 · **Uji**: `backend/tests/api/profile.test.ts`

### US-1.6 - Mengganti kata sandi
**Sebagai** pengguna, **saya ingin** mengganti kata sandi, **supaya** saya dapat
memperbarui kredensial bila dikompromikan.

Acceptance criteria:
1. Kata sandi saat ini diverifikasi lebih dahulu.
2. Setelah berhasil, `token_version` naik sehingga semua token lama ditolak.
3. Perangkat yang sedang dipakai tetap login karena cookie baru diterbitkan.

**Pemetaan**: FR-02.3, FR-02.6, BR-12 · **Uji**: `profile.test.ts`

### US-1.7 - Memuat avatar
**Sebagai** pengguna, **saya ingin** mengunggah foto profil, **supaya** komunitas
dapat mengenali saya.

Acceptance criteria:
1. Hanya JPEG/PNG/WebP/GIF dengan data URL base64 dan maks 2 MB yang diterima.
2. Bila konfigurasi Cloudinary kosong, tombol unggah tidak ditampilkan dan
   endpoint membalas `400` dengan pesan konfigurasi.

**Pemetaan**: FR-02.4, FR-16.1 s.d. FR-16.4 · **Uji**: `uploads.test.ts`

### US-1.8 - Keluar dari akun
**Sebagai** pengguna, **saya ingin** keluar, **supaya** akun saya aman bila
dipakai bersama.

Acceptance criteria:
1. Cookie sesi dan cookie CSRF dihapus.
2. Halaman personal tidak dapat diakses lagi tanpa masuk.

**Pemetaan**: FR-01.16 · **Uji**: `auth:verify`

---

## EP-2 Katalog game

### US-2.1 - Melihat daftar game
**Sebagai** tamu, **saya ingin** melihat katalog game, **supaya** saya dapat
menemukan judul yang diminati.

Acceptance criteria:
1. Hanya game `PUBLISHED` yang tampil.
2. Daftar dipaginasi dan menyertakan `meta: { page, limit, total }`.
3. Game `DRAFT` tidak muncul di daftar maupun di filter.

**Pemetaan**: FR-03.1, FR-03.2, FR-03.5 · **Uji**: `backend/tests/api/games.test.ts`

### US-2.2 - Mencari dan memfilter game
**Sebagai** tamu, **saya ingin** mencari judul dan memfilter menurut platform
atau genre, **supaya** saya dapat mempersempit pilihan.

Acceptance criteria:
1. Pencarian judul tidak peka huruf besar-kecil, maks 100 karakter.
2. Filter platform dan genre cocok persis dengan data filter yang tersedia.
3. Kombinasi pencarian + filter dapat dipakai bersamaan.

**Pemetaan**: FR-03.3, FR-03.4, FR-03.6 · **Uji**: `games.test.ts`, `tests/unit/games-query.test.ts`

### US-2.3 - Melihat detail game
**Sebagai** tamu, **saya ingin** membuka detail game, **supaya** saya dapat
membaca deskripsi, platform, dan konten terkait.

Acceptance criteria:
1. Detail memuat judul, deskripsi, genre, developer, publisher, tanggal rilis,
   dan platform.
2. Game `DRAFT` membalas `404`.

**Pemetaan**: FR-03.2, FR-03.7 · **Uji**: `games.test.ts`

---

## EP-3 Berita & panduan

### US-3.1 - Membaca berita
**Sebagai** tamu, **saya ingin** membuka halaman berita, **supaya** saya
mengetahui kabar terbaru.

Acceptance criteria:
1. Kategori berita adalah `NEWS`, `UPDATE`, `ESPORTS`.
2. Artikel tayang hanya bila `PUBLISHED` dan `publishedAt <= sekarang`.

**Pemetaan**: FR-04.1, FR-04.2 · **Uji**: `backend/tests/api/articles.test.ts`

### US-3.2 - Membaca panduan
**Sebagai** tamu, **saya ingin** membuka halaman panduan, **supaya** saya
mendapatkan tips dan tutorial.

Acceptance criteria:
1. Kategori panduan adalah `TIPS` dan `TUTORIAL`.
2. URL panduan berada pada jalur `/guides/:slug`, berita pada `/news/:slug`.

**Pemetaan**: FR-04.1 · **Uji**: `articles.test.ts`

### US-3.3 - Mencari & memfilter artikel
**Sebagai** tamu, **saya ingin** mencari artikel dan memilih kategori,
**supaya** saya cepat menemukan topik yang dicari.

Acceptance criteria:
1. Pencarian maks 150 karakter.
2. Parameter `type` dan `category` yang bertentangan ditolak `400`.

**Pemetaan**: FR-04.4, FR-04.5 · **Uji**: `articles.test.ts`

### US-3.4 - Membuka detail artikel
**Sebagai** tamu, **saya ingin** membaca artikel lengkap, **supaya** saya
mendapatkan informasi penuh.

Acceptance criteria:
1. Detail menampilkan judul, konten, kategori, penulis, tanggal tayang, dan game
   terkait (bila ada).
2. Artikel terjadwal ke masa depan membalas `404` untuk publik.

**Pemetaan**: FR-04.2, FR-04.3, FR-04.6 · **Uji**: `articles.test.ts`

---

## EP-4 Turnamen & pengajuan

### US-4.1 - Melihat direktori turnamen
**Sebagai** tamu, **saya ingin** melihat daftar turnamen, **supaya** saya
mengetahui `turnamen` yang akan datang.

Acceptance criteria:
1. Hanya tournament yang terbit dan (bila berasal dari pengajuan) disetujui
   yang tampil.
2. Filter status (Mendatang/Berlangsung/Selesai) bekerja berdasarkan tanggal.
3. Tournament yang belum terbit berada di balik gerbang publik.

**Pemetaan**: FR-07.1, FR-07.2, FR-07.3, FR-07.6 · **Uji**: `tournaments.test.ts`

### US-4.2 - Mengajukan `turnamen`
**Sebagai** pengguna, **saya ingin** mengajukan `turnamen` yang saya
selenggarakan, **supaya** informasinya tayang di direktori.

Acceptance criteria:
1. Formulir memuat judul, game, penyelenggara, deskripsi, rentang tanggal, format,
   jumlah tim (2-512), cara pendaftaran, hadiah, persyaratan, dan kontak.
2. `endDate >= startDate`, `registrationDeadline <= startDate`, `endDate` belum
   lewat.
3. Minimal salah satu dari `registrationUrl` atau `contact` terisi.
4. Game yang dipilih harus berstatus `PUBLISHED`.
5. Satu game tidak boleh memiliki dua pengajuan aktif.

**Pemetaan**: FR-05.1 s.d. FR-05.7 · **Uji**: `submissions.test.ts`

### US-4.3 - Memantau pengajuan saya
**Sebagai** pengguna, **saya ingin** melihat status pengajuan saya, **supaya**
saya mengetahui proses tinjauan.

Acceptance criteria:
1. Hanya pengajuan milik sendiri yang terlihat.
2. Pengajuan orang lain dijawab `404`.
3. Status yang ditampilkan: Menunggu,Perlu Revisi, Disetujui, Ditolak.

**Pemetaan**: FR-05.8 · **Uji**: `submissions.test.ts`

### US-4.4 - Memperbaiki pengajuan yang perlu revisi
**Sebagai** pengguna, **saya ingin** memperbaiki pengajuan berstatus
"Perlu Revisi", **supaya** admin dapat meninjaunya kembali.

Acceptance criteria:
1. Perbaikan hanya bisa dilakukan saat status `NEEDS_REVISION`.
2. Setelah diperbaiki, status kembali menjadi `PENDING` dan catatan admin
   dikosongkan.
3. Pengajuan yang sudah `APPROVED` tidak dapat diubah (`409`).

**Pemetaan**: FR-05.9, FR-05.10, BR-06, BR-07 · **Uji**: `submissions.test.ts`

### US-4.5 - Meninjau pengajuan sebagai admin
**Sebagai** admin, **saya ingin** menyetujui, meminta revisi, atau menolak
pengajuan, **supaya** hanya konten yang layak tayang.

Acceptance criteria:
1. Penolakan wajib disertai catatan admin.
2. Setiap keputusan menulis jejak audit `tournament_reviews`.
3. Keputusan kedua atas pengajuan yang sama ditolak `409`.
4. Persetujuan membuat satu record `tournament` secara transaksional.
5. Notifikasi dikirim ke pengaju pada setiap perubahan status.

**Pemetaan**: FR-06.1 s.d. FR-06.8 · **Uji**: `submissions.test.ts`, `tournament-management.test.ts`

---

## EP-5 Hasil & perubahan info

### US-5.1 - Memilih status
   
**Sebagai** tamu, **saya ingin** melihat hasil `tournament` yang telah
disetujui, **supaya** saya mengetahui pemenang.

Acceptance criteria:
1. Hanya hasil berstatus `APPROVED` yang tampil di halaman publik.
2. Posisi 1 dilabeli "Juara 1", posisi lain "Peringkat N".
3. Bila belum ada hasil, sistem menampilkan "Hasil pertandingan belum tersedia".

**Pemetaan**: FR-07.5 · **Uji**: `tournaments.test.ts`

### US-5.2 - Mengirim hasil pertandingan
**Sebagai** penyelenggara, **saya ingin** mengirim hasil pertandingan, **supaya**
pemenang dapat diumumkan.

Acceptance criteria:
1. Hanya pengelola tournament (`managerId`) atau admin yang dapat mengirim.
2. Hasil baru berstatus `PENDING_REVIEW` (belum tampil publik).
3. Per posisi harus unik dalam satu `tournament`.

**Pemetaan**: FR-08.3, FR-08.4, FR-08.12 · **Uji**: `tournament-management.test.ts`

### US-5.3 - Meninjau hasil sebagai admin
**Sebagai** admin, **saya ingin** menyetujui atau menolak hasil, **supaya**
hanya hasil yang benar yang tayang.

Acceptance criteria:
1. Penolakan wajib disertai catatan.
2. Menyetujui hasil membuatnya tampil publik.
3. Mengubah isi hasil yang sudah `APPROVED` mengembalikannya ke `PENDING_REVIEW`
   sehingga sementara hilang dari halaman publik.
4. Jejak audit `tournament_result_reviews` tercatat untuk setiap tindakan.

**Pemetaan**: FR-08.5 s.d. FR-08.9, BR-09 · **Uji**: `tournament-management.test.ts`

### US-5.4 - Minta perubahan info tournament
**Sebagai** penyelenggara, **saya ingin** mengajukan perubahan info tournament
yang sudah terbit, **supaya** informasi tetap akurat.

Acceptance criteria:
1. Permintaan berstatus `PENDING` sampai ditinjau admin.
2. Penyetujuan menerapkan perubahan secara langsung.
3. Permintaan yang sudah diputuskan tidak dapat ditinjau ulang (`409`).

**Pemetaan**: FR-09.1 s.d. FR-09.4 · **Uji**: `tournament-management.test.ts`

### US-5.5 - Menerima notifikasi perubahan
**Sebagai** pengguna, **saya ingin** menerima notifikasi saat pengajuan atau
hasil saya berubah status, **supaya** saya tidak perlu memantau terus.

Acceptance criteria:
1. Notifikasi dibuat hanya saat status benar-benar berubah.
2. Notifikasi dibuat dalam transaksi yang sama dengan perubahan status.
3. Pengguna hanya melihat notifikasinya sendiri.

**Pemetaan**: FR-10.1, FR-10.2 · **Uji**: `notifications.test.ts`

---

## EP-6 Interaksi personal

### US-6.1 - Menandai game sebagai favorit
**Sebagai** pengguna, **saya ingin** menyimpan game ke daftar favorit, **supaya**
saya mudah menemukan kembali game yang saya suka.

Acceptance criteria:
1. Hanya game `PUBLISHED` yang dapat difavoritkan (lainnya `404`).
2. Menyimpan dua kali tidak menggandakan data.
3. Menghapus data yang tidak ada tetap aman.

**Pemetaan**: FR-11.1, FR-11.2 · **Uji**: `personal.test.ts`

### US-6.2 - Menyimpan artikel
**Sebagai** pengguna, **saya ingin** menyimpan artikel, **supaya** saya dapat
membacanya nanti.

Acceptance criteria:
1. Menyimpan bersifat idempoten.
2. Artikel tersimpan tampil pada halaman "Tersimpan" dalam bentuk kartu ringkas
   (grid 2-5 kolom sesuai lebar layar).
3. Kartu ringkas tidak menampilkan ringkasan artikel agar tetap ringkas.

**Pemetaan**: FR-12.1 s.d. FR-12.4, FR-17.5 · **Uji**: `personal.test.ts`, `frontend/src/pages/user/BookmarksPage.test.tsx`

### US-6.3 - Membaca pusat notifikasi
**Sebagai** pengguna, **saya ingin** melihat daftar notifikasi, **supaya** saya
tahu apa yang terjadi pada aktivitas saya.

Acceptance criteria:
1. Daftar dipaginasi dengan jumlah belum dibaca.
2. Notifikasi dapat ditandai satu per satu atau sekaligus.
3. Badge pada header menampilkan jumlah notifikasi belum dibaca.

**Pemetaan**: FR-10.3 s.d. FR-10.5 · **Uji**: `notifications.test.ts`, `Header.test.tsx`

---

## EP-7 Komunitas & Discord

### US-7.1 - Membaca feed komunitas
**Sebagai** tamu, **saya ingin** melihat diskusi komunitas, **supaya** saya dapat
berinteraksi dengan gamer lain.

Acceptance criteria:
1. Feed publik dapat diakses tanpa login.
2. Postingan tersembunyi tidak tampil.
3. Filter kategori dan urutan (terbaru/terpopuler/ter komentar) tersedia.

**Pemetaan**: FR-13.1, FR-13.2 · **Uji**: `community.test.ts`

### US-7.2 - Membuat postingan
**Sebagai** pengguna, **saya ingin** membuat postingan, **supaya** saya dapat
berkomentar soal game.

Acceptance criteria:
1. Postingan memuat judul, isi, kategori, dan gambar opsional.
2. Penulis dapat mengubah dan menghapus postingannya sendiri.
3. Admin dapat menyembunyikan posting mana pun.

**Pemetaan**: FR-13.3, FR-13.4 · **Uji**: `community.test.ts`

### US-7.3 - Berkomentar & menyukai
**Sebagai** pengguna, **saya ingin** mengomentari dan menyukai posting, **supaya**
saya dapat menunjukkan dukungan.

Acceptance criteria:
1. Komentar dan suka memerlukan sesi.
2. Suka bersifat idempoten (tombol toggle).
3. Komentar hanya dapat dihapus oleh penulisnya atau admin.

**Pemetaan**: FR-13.5 s.d. FR-13.7 · **Uji**: `community.test.ts`

### US-7.4 - Mengajukan ruang Discord
**Sebagai** pengguna, **saya ingin** mengajukan ruang Discord komunitas, **supaya**
ruang saya tayang di direktori.

Acceptance criteria:
1. Tautan wajib `https://discord.gg/<kode>` atau
   `https://discord.com/invite/<kode>`; format lain ditolak `400`.
2. Tautan dinormalisasi dan unik; duplikat `409`.
3. Hanya ruang `APPROVED` yang tampil di rekomendasi.
4. Rekomendasi hanya tersedia bagi anggota; tamu mendapat ajakan masuk.

**Pemetaan**: FR-14.1 s.d. FR-14.8 · **Uji**: `discord-rooms.test.ts`

### US-7.5 - Memvalidasi ruang Discord sebagai admin
**Sebagai** admin, **saya ingin** menyetujui atau menolak ruang, **supaya**
direktori tetap relevan.

Acceptance criteria:
1. Penolakan wajib disertai catatan.
2. Notifikasi dikirim ke pengaju.
3. Rekomendasi tidak membocorkan identitas pengaju maupun catatan admin.

**Pemetaan**: FR-14.6, FR-14.8 · **Uji**: `discord-rooms.test.ts`

---

## EP-8 Panel admin

### US-8.1 - Melihat dashboard
**Sebagai** admin, **saya ingin** melihat ringkasan sistem, **supaya** saya
memahami kondisi konten.

Acceptance criteria:
1. Dashboard menampilkan jumlah game, artikel, pengguna, `tournament`, pengajuan,
   dan komunitas.
2. Pengajuan terbaru ditampilkan.

**Pemetaan**: FR-15.8 · **Uji**: `admin-management.test.ts`

### US-8.2 - Mengelola game & artikel
**Sebagai** admin, **saya ingin** membuat, mengubah, dan menghapus konten,
**supaya** katalog selalu mutakhir.

Acceptance criteria:
1. Slug wajib unik.
2. Konten baru dapat disimpan sebagai `DRAFT` lalu diterbitkan.
3. Game/artikel yang masih dirujuk (artikel/tournament/pengajuan) tidak dapat
   dihapus dan sistem memberi `409` dengan alasan jelas.

**Pemetaan**: FR-15.2, FR-15.3, FR-15.4 · **Uji**: `admin-management.test.ts`

### US-8.3 - Mengelola pengguna
**Sebagai** admin, **saya ingin** mengubah peran dan status aktif pengguna,
**supaya** saya dapat mengatur akses.

Acceptance criteria:
1. Hanya peran `USER` dan `ADMIN` yang tersedia.
2. Admin tidak dapat menurunkan peran atau menonaktifkan akunnya sendiri.
3. Menonaktifkan pengguna langsung mengeluarkan semua sesinya.

**Pemetaan**: FR-15.5 s.d. FR-15.7, BR-01, BR-02 · **Uji**: `admin-management.test.ts`

### US-8.4 - Membaca laporan
**Sebagai** admin, **saya ingin** melihat laporan konten dan aktivitas,
**supaya** saya dapat mengambil keputusan berbasis data.

Acceptance criteria:
1. Laporan memuat ringkasan konten, ringkasan pengguna, seri aktivitas 14 hari,
   game populer, dan kontributor teratas.
2. Tombol unduh laporan tersedia untuk mengekspor ringkasan.

**Pemetaan**: FR-15.9 · **Uji**: `admin-reports.test.ts`

---

## Ringkasan cakupan

| Metrik | Nilai |
|---|---|
| Jumlah epik | 8 |
| Jumlah user story | 40 |
| Persyaratan fungsional SRS | 120 |
| Persyaratan non-fungsional SRS | 30 |
| Aturan bisnis | 15 |
| Test otomatis yang memverifikasi | 304 test backend + 182 test frontend |

---

## Dokumen terkait

| Dokumen | Isi |
|---|---|
| [SRS](./01_SRS_PLAYORA.md) | Persyaratan lengkap |
| [ERD](./03_ERD_PLAYORA.md) | Struktur data |
| [Use Case](./04_UML_Use_Case.md) | Diagram use case |
| [Activity](./05_UML_Activity.md) | Alur proses |
| [Sequence](./06_UML_Sequence.md) | Interaksi runtime |
| [Class](./07_UML_Class.md) | Struktur kelas |
