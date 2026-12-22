# UML Sequence Diagram - PLAYORA

| Atribut | Nilai |
|---|---|
| Versi | 1.0 |
| Tanggal | 2026-11-09 |
| Partisipan | Browser (React SPA), API (Express 5), Middleware, Service, Prisma, MariaDB, Cloudinary |
| Sumber | `backend/src/modules/*`, `frontend/src/lib/api.ts`, `frontend/src/lib/csrf.ts` |

---

## 1. SEQ-01 Login pengguna

```mermaid
sequenceDiagram
    autonumber
    actor U as Pengguna
    participant UI as LoginPage (React)
    participant API as api.ts (axios)
    participant CSRF as csrf.ts
    participant MW as Middleware (CSRF, rate limit)
    participant S as auth.service.ts
    participant DB as MariaDB

    U->>UI: Isi email + kata sandi, klik "Masuk"
    UI->>API: POST /auth/login
    API->>CSRF: ensureCsrfToken()
    CSRF-->>API: token CSRF (dari cookie playora_csrf)
    API->>MW: POST /auth/login + Origin + X-CSRF-Token
    MW->>MW: Validasi Origin, token, tanda tangan HMAC
    MW->>MW: Rate limit per IP + email
    MW->>S: masukAkun({ email, password })
    S->>DB: SELECT user WHERE email = ?
    alt email tidak ditemukan
        DB-->>S: null
        S->>S: bcrypt.compare(hashTiruan)
        S-->>MW: ApiError 401 UNAUTHORIZED
    else user ditemukan
        DB-->>S: user + passwordHash + isActive + tokenVersion
        S->>S: bcrypt.compare(passwordHash)
        alt kata sandi salah atau akun nonaktif
            S-->>MW: ApiError 401 (pesan identik)
        else kredensial benar
            S-->>MW: AuthSession { user, tokenVersion }
            MW->>MW: Terbitkan cookie playora_token (HttpOnly) + playora_csrf
            MW-->>API: 200 { success, data }
        end
    end
    API-->>UI: data sesi
    UI-->>U: Navigate ke beranda
```

---

## 2. SEQ-02 Registrasi akun

```mermaid
sequenceDiagram
    autonumber
    actor U as Tamu
    participant UI as RegisterPage (React)
    participant API as api.ts
    participant MW as Middleware (CSRF, rate limit)
    participant S as auth.service.ts
    participant DB as MariaDB

    U->>UI: Isi nama, username, email, kata sandi
    UI->>UI: Validasi klien ( Field + tampilkanSandi )
    UI->>API: POST /auth/register
    API->>MW: Request + Origin + X-CSRF-Token
    MW->>MW: Validasi CSRF, rate limit pendaftaran
    MW->>S: daftarAkun(input)
    S->>DB: SELECT id FROM users WHERE email OR username
    alt email atau username sudah ada
        DB-->>S: data ditemukan
        S-->>MW: ApiError 409 CONFLICT
    else belum dipakai
        DB-->>S: null
        S->>S: bcrypt.hash(password, saltRounds)
        S->>DB: INSERT users (role USER, token_version 0)
        alt Keterbatasan unik dilanggar (P2002)
            DB-->>S: P2002
            S-->>MW: ApiError 409 CONFLICT
        else insert berhasil
            DB-->>S: user tersimpan
            S-->>MW: AuthSession
            MW->>MW: Terbitkan cookie sesi + CSRF
            MW-->>API: 201 { success, data }
        end
    end
    API-->>UI: data pengguna
    UI-->>U: Navigate ke beranda
```

---

## 3. SEQ-03 Menyimpan artikel (bookmark)

```mermaid
sequenceDiagram
    autonumber
    actor U as Pengguna
    participant UI as ArticleDetailPage
    participant API as api.ts
    participant MW as Middleware (authenticate)
    participant S as bookmarks.service.ts
    participant DB as MariaDB

    U->>UI: Tekan tombol "Simpan artikel"
    UI->>API: POST /me/bookmarks/:articleId
    API->>MW: Request + cookie sesi + X-CSRF-Token
    MW->>MW: authenticate (JWT, user aktif, token_version)
    MW->>S: postBookmark(userId, articleId)
    S->>DB: SELECT article (status PUBLISHED)
    alt artikel tidak tersedia
        DB-->>S: null
        S-->>MW: ApiError 404
    else artikel tersedia
        DB-->>S: article
        S->>DB: INSERT IGNORE bookmarks (userId, articleId)
        DB-->>S: ok (idempoten bila sudah ada)
        S-->>MW: { tersimpan: true }
        MW-->>API: 200 { success, data }
    end
    API-->>UI: status
    UI-->>U: Ikon berubah menjadi "Tersimpan"
```

---

## 4. SEQ-04 Pengajuan tournament oleh pengguna

```mermaid
sequenceDiagram
    autonumber
    actor U as Pengguna
    participant UI as SubmitTournamentPage
    participant API as api.ts
    participant MW as Middleware (authenticate)
    participant S as submissions.service.ts
    participant N as notifications.service.ts
    participant DB as MariaDB

    U->>UI: Isi formulir pengajuan
    UI->>API: POST /submissions
    API->>MW: Request + cookie + CSRF
    MW->>MW: authenticate
    MW->>S: postSubmission(userId, input)
    S->>S: Validasi tanggal, kontak, format, teamCount
    S->>DB: SELECT game WHERE id = ? AND status = PUBLISHED
    S->>DB: SELECT pengajuan aktif untuk game yang sama
    alt validasi gagal atau game duplikat
        S-->>MW: ApiError 400 / 409
    else valid
        S->>DB: INSERT tournament_submissions (status PENDING)
        S->>DB: INSERT notifications (SUBMISSION_CREATED)
        DB-->>S: commit
        S-->>MW: { submissionId }
        MW-->>API: 201 { success, data }
    end
    API-->>UI: data pengajuan
    UI-->>U: Redirect ke daftar pengajuan
```

---

## 5. SEQ-05 Keputusan admin atas pengajuan

```mermaid
sequenceDiagram
    autonumber
    actor A as Admin
    participant UI as AdminSubmissionsPage
    participant API as api.ts
    participant MW as Middleware (authenticate + authorize ADMIN)
    participant S as submissions.service.ts
    participant T as management.service.ts (turnamen)
    participant N as notifications.service.ts
    participant DB as MariaDB

    A->>UI: Buka pratinjau pengajuan, pilih keputusan
    UI->>API: PATCH /admin/submissions/:id/decision
    API->>MW: Request + cookie + CSRF
    MW->>MW: authenticate, authorize("ADMIN")
    MW->>S: patchAdminDecision(adminId, submissionId, decision, note)
    S->>DB: SELECT status pengajuan saat ini
    alt sudah final (APPROVED / REJECTED)
        S-->>MW: ApiError 409 CONFLICT
    else belum final
        S->>DB: UPDATE tournament_submissions (status, admin_note, reviewed_by, reviewed_at)
        S->>DB: INSERT tournament_reviews (audit)
        opt decision = APPROVED
            S->>T: buatTurnamenDariPengajuan()
            T->>DB: INSERT tournaments (is_published false)
        end
        S->>N: kirimNotifikasiKePengaju()
        N->>DB: INSERT notifications
        DB-->>S: commit
        S-->>MW: { status baru }
        MW-->>API: 200 { success, data }
    end
    API-->>UI: status baru
    UI-->>A: Antrean diperbarui
```

---

## 6. SEQ-06 Tinjauan hasil pertandingan

```mermaid
sequenceDiagram
    autonumber
    actor P as Penyelenggara
    actor A as Admin
    participant UI as ManageResultsPage / AdminTournamentsPage
    participant API as api.ts
    participant MW as Middleware
    participant S as management.service.ts
    participant DB as MariaDB

    P->>UI: Isi hasil: posisi, tim/players, catatan
    UI->>API: PUT /tournaments/:id/results
    API->>MW: Request + cookie + CSRF
    MW->>MW: authenticate, cek managerId
    MW->>S: upsertResults(managerId, tournamentId, hasil)
    S->>DB: SELECT hasil lama (status, position)
    alt hasil lama APPROVED dan isi berubah
        S->>DB: UPDATE tournament_results SET status = PENDING_REVIEW
    else hasil baru
        S->>DB: INSERT tournament_results (status PENDING_REVIEW)
    end
    S->>DB: INSERT tournament_result_reviews (SUBMITTED)
    S-->>MW: hasil
    MW-->>API: 200 { success, data }

    A->>UI: Tinjau hasil, pilih Setujui / Tolak
    UI->>API: PATCH /admin/tournaments/:id/results/review
    API->>MW: Request + cookie + CSRF
    MW->>MW: authenticate, authorize("ADMIN")
    MW->>S: reviewResults(adminId, hasilId, keputusan, catatan)
    S->>DB: UPDATE tournament_results (status, reviewed_by, admin_note)
    S->>DB: INSERT tournament_result_reviews (APPROVED / REJECTED)
    S-->>MW: hasil
    MW-->>API: 200 { success, data }
    API-->>UI: status baru
    UI-->>A: Hasil APPROVED tampil di halaman publik
```

---

## 7. SEQ-07 Memuat katalog game (publik, dengan caching klien)

```mermaid
sequenceDiagram
    autonumber
    actor U as Tamu
    participant UI as GamesPage (React Query)
    participant API as api.ts
    participant S as games.service.ts
    participant DB as MariaDB

    U->>UI: Buka /games, ketik kata kunci, pilih filter
    UI->>UI: useQuery (cache key: games + query)
    alt data ada di cache dan masih segar
        UI-->>U: Tampilkan daftar (tanpa request baru)
    else perlu request
        UI->>API: GET /games?q=&platform=&genre=&page=&limit=
        API->>S: listGames(query)
        S->>S: Validasi & normalisasi query (Zod)
        S->>DB: SELECT games WHERE status = PUBLISHED ...
        DB-->>S: baris + total
        S-->>API: { items, meta }
        API-->>UI: { success, data, meta }
        UI-->>U: Render kartu game
    end
```

---

## 8. SEQ-08 Moderasi komunitas oleh admin

```mermaid
sequenceDiagram
    autonumber
    actor A as Admin
    participant UI as AdminCommunityPage
    participant API as api.ts
    participant MW as Middleware (authorize ADMIN)
    participant S as community.service.ts
    participant DB as MariaDB

    A->>UI: Buka tab "Postingan", pilih sembunyikan/tampilkan
    UI->>API: PATCH /admin/community/posts/:id/hide
    API->>MW: Request + cookie + CSRF
    MW->>MW: authenticate, authorize("ADMIN")
    MW->>S: patchAdminHide(adminId, postId, isHidden)
    S->>DB: UPDATE community_posts SET is_hidden = ?
    DB-->>S: ok
    S-->>MW: { postId, isHidden }
    MW-->>API: 200 { success, data }
    API-->>UI: status baru
    UI-->>A: Postingan hilang dari feed publik
```

---

## 9. SEQ-09 Mengunggah avatar

```mermaid
sequenceDiagram
    autonumber
    actor U as Pengguna
    participant UI as AccountSettingsPage
    participant API as api.ts
    participant MW as Middleware (authenticate)
    participant S as uploads.service.ts
    participant CL as Cloudinary REST API
    participant DB as MariaDB

    U->>UI: Pilih gambar, klik "Simpan avatar"
    UI->>UI: Baca file, ubah ke data URL base64, cek ukuran 2 MB
    UI->>API: POST /me/uploads/avatar (data URL)
    API->>MW: Request + cookie + CSRF
    MW->>MW: authenticate
    MW->>S: postAvatar(userId, dataUrl)
    S->>S: Validasi format (JPEG/PNG/WebP/GIF) dan ukuran
    alt konfigurasi Cloudinary kosong
        S-->>MW: ApiError 400 (konfigurasi belum aktif)
    else konfigurasi tersedia
        S->>CL: POST image upload (base64)
        CL-->>S: { secure_url }
        S->>DB: UPDATE users SET avatar_url = ?
        S-->>MW: { avatarUrl }
        MW-->>API: 200 { success, data }
    end
    API-->>UI: URL avatar
    UI-->>U: Avatar tampil di header
```

---

## 10. SEQ-10 Ganti kata sandi dan pencabutan sesi

```mermaid
sequenceDiagram
    autonumber
    actor U as Pengguna
    participant UI as AccountSettingsPage
    participant API as api.ts
    participant MW as Middleware (authenticate)
    participant S as profile.service.ts
    participant DB as MariaDB

    U->>UI: Isi sandi saat ini, sandi baru, konfirmasi
    UI->>API: PATCH /me/profile/password
    API->>MW: Request + cookie + CSRF
    MW->>MW: authenticate
    MW->>S: changePassword(userId, current, baru)
    S->>DB: SELECT password_hash, token_version
    S->>S: bcrypt.compare(current, passwordHash)
    alt kata sandi saat ini salah
        S-->>MW: ApiError 400
    else benar
        S->>S: bcrypt.hash(sandiBaru)
        S->>DB: UPDATE users SET password_hash, token_version = token_version + 1
        S->>DB: Terbitkan cookie sesi baru (token_version terbaru)
        S-->>MW: { ok: true }
        MW-->>API: 200 { success, data }
    end
    API-->>UI: konfirmasi
    UI-->>U: Pesan berhasil
    Note over DB: Semua JWT lama ditolak karena token_version naik
```

---

## 11. Dokumen terkait

| Dokumen | Isi |
|---|---|
| [SRS](./01_SRS_PLAYORA.md) | Persyaratan fungsional |
| [Activity](./05_UML_Activity.md) | Alur proses |
| [Class](./07_UML_Class.md) | Struktur kelas aplikasi |
