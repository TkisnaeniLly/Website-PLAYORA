# ERD - PLAYORA
### Entity Relationship Diagram

| Atribut | Nilai |
|---|---|
| Versi | 1.0 |
| Tanggal | 2026-11-09 |
| Sumber | `backend/prisma/schema.prisma` (Prisma 6, MariaDB 10.4) |
| Entitas | 18 tabel aplikasi (+ `_prisma_migrations`) |

---

## 1. Konvensi

| Konvensi | Keterangan |
|---|---|
| PK | Primary key, seluruhnya `CHAR(36)` UUID |
| FK | Foreign key |
| UQ | Unik |
| 1..* | Satu atau banyak |
| 0..1 | Opsional (nullable) |
| `onDelete` | Aksi referensial saat baris induk dihapus |

Aturan referensial yang dipakai sistem:

| Aksi | Arti | Entitas yang memakainya |
|---|---|---|
| `Cascade` | Baris anak ikut terhapus | `game_platforms`, `user_games`, `bookmarks`, `notifications`, `tournament_results`, `tournament_result_reviews`, `tournament_change_requests`, `community_posts`, `community_comments`, `community_post_likes` |
| `SetNull` | FK dikosongkan, baris anak tetap ada | `articles.gameId`, `tournaments.managerId`, `tournaments.publishedBy`, `tournaments.submissionId`, `tournament_results.*By`, `tournament_submissions.reviewedBy`, `discord_rooms.gameId`, `discord_rooms.reviewedBy` |
| `Restrict` | Penghapusan induk ditolak bila masih dirujuk | `articles.authorId`, `tournament_submissions.submittedBy`, `tournament_submissions.gameId`, `tournaments.gameId`, `tournament_reviews.adminId`, `tournament_change_requests.requestedBy` |

---

## 2. Diagram Relasi Entitas

```mermaid
erDiagram
    USER ||--o{ ARTICLE : "menulis"
    USER ||--o{ TOURNAMENT_SUBMISSION : "mengajukan"
    USER ||--o{ TOURNAMENT_REVIEW : "memberi keputusan"
    USER ||--o{ TOURNAMENT : "mengelola"
    USER ||--o{ TOURNAMENT : "menerbitkan"
    USER ||--o{ TOURNAMENT_RESULT : "mengirim hasil"
    USER ||--o{ TOURNAMENT_RESULT_REVIEW : "aktor tinjauan"
    USER ||--o{ USER_GAME : "menyimpan"
    USER ||--o{ BOOKMARK : "menyimpan"
    USER ||--o{ NOTIFICATION : "menerima"
    USER ||--o{ TOURNAMENT_CHANGE_REQUEST : "mengajukan perubahan"
    USER ||--o{ COMMUNITY_POST : "menulis"
    USER ||--o{ COMMUNITY_COMMENT : "menulis"
    USER ||--o{ COMMUNITY_POST_LIKE : "menyukai"
    USER ||--o{ DISCORD_ROOM : "mengajukan"

    GAME ||--o{ GAME_PLATFORM : "memiliki"
    PLATFORM ||--o{ GAME_PLATFORM : "dipakai"
    GAME ||--o{ ARTICLE : "dirujuk"
    GAME ||--o{ TOURNAMENT_SUBMISSION : "dingin"
    GAME ||--o{ TOURNAMENT : "berisi"
    GAME ||--o{ USER_GAME : "difavoritkan"
    GAME ||--o{ DISCORD_ROOM : "dirujuk"

    ARTICLE ||--o{ BOOKMARK : "disimpan"

    TOURNAMENT_SUBMISSION ||--o{ TOURNAMENT_REVIEW : "riwayat"
    TOURNAMENT_SUBMISSION ||--o| TOURNAMENT : "melahirkan"
    TOURNAMENT ||--o{ TOURNAMENT_RESULT : "memiliki hasil"
    TOURNAMENT_RESULT ||--o{ TOURNAMENT_RESULT_REVIEW : "riwayat"
    TOURNAMENT ||--o{ TOURNAMENT_CHANGE_REQUEST : "diubah"

    COMMUNITY_POST ||--o{ COMMUNITY_COMMENT : "diberi"
    COMMUNITY_POST ||--o{ COMMUNITY_POST_LIKE : "disukai"

    USER {
        char36 id PK
        varchar100 name
        varchar50 username UK
        varchar255 email UK
        varchar255 passwordHash
        enum role "USER | ADMIN"
        varchar500 avatarUrl
        text bio
        boolean isActive
        int tokenVersion
        datetime createdAt
        datetime updatedAt
    }

    GAME {
        char36 id PK
        varchar200 title
        varchar220 slug UK
        text description
        varchar100 genre
        varchar150 developer
        varchar150 publisher
        date releaseDate
        varchar500 coverImageUrl
        boolean isPopular
        enum status "DRAFT | PUBLISHED"
        datetime createdAt
        datetime updatedAt
    }

    PLATFORM {
        char36 id PK
        varchar50 name UK
        datetime createdAt
    }

    GAME_PLATFORM {
        char36 gameId PK,FK
        char36 platformId PK,FK
    }

    ARTICLE {
        char36 id PK
        varchar250 title
        varchar270 slug UK
        varchar500 excerpt
        longtext content
        enum category "NEWS | UPDATE | TIPS | TUTORIAL | ESPORTS"
        varchar500 thumbnailUrl
        enum status "DRAFT | PUBLISHED"
        datetime publishedAt
        char36 authorId FK
        char36 gameId FK
        datetime createdAt
        datetime updatedAt
    }

    TOURNAMENT_SUBMISSION {
        char36 id PK
        char36 submittedBy FK
        char36 gameId FK
        varchar250 title
        varchar150 organizerName
        text description
        varchar500 registrationUrl
        varchar200 contact
        date startDate
        date endDate
        date registrationDeadline
        varchar100 format
        int teamCount
        varchar100 registrationMethod
        varchar200 prizePool
        text requirements
        enum status "PENDING | NEEDS_REVISION | APPROVED | REJECTED"
        text adminNote
        datetime submittedAt
        char36 reviewedBy FK
        datetime reviewedAt
        datetime createdAt
        datetime updatedAt
    }

    TOURNAMENT_REVIEW {
        char36 id PK
        char36 submissionId FK
        char36 adminId FK
        enum decision
        text note
        datetime createdAt
    }

    TOURNAMENT {
        char36 id PK
        char36 submissionId FK,UK
        char36 gameId FK
        char36 managerId FK
        varchar250 title
        varchar270 slug UK
        varchar150 organizerName
        text description
        varchar500 registrationUrl
        varchar200 contact
        date startDate
        date endDate
        date registrationDeadline
        varchar100 format
        int teamCount
        varchar100 registrationMethod
        varchar200 prizePool
        text requirements
        boolean isPublished
        datetime publishedAt
        char36 publishedBy FK
        datetime createdAt
        datetime updatedAt
    }

    TOURNAMENT_RESULT {
        char36 id PK
        char36 tournamentId FK
        int position
        varchar150 teamOrPlayer
        varchar300 note
        enum status "PENDING_REVIEW | APPROVED | REJECTED"
        char36 submittedBy FK
        char36 reviewedBy FK
        datetime reviewedAt
        text adminNote
        char36 updatedBy FK
        datetime createdAt
        datetime updatedAt
    }

    TOURNAMENT_RESULT_REVIEW {
        char36 id PK
        char36 resultId FK
        char36 actorId FK
        enum action "SUBMITTED | APPROVED | REJECTED"
        text note
        datetime createdAt
    }

    USER_GAME {
        char36 id PK
        char36 userId FK
        char36 gameId FK
        datetime createdAt
    }

    BOOKMARK {
        char36 id PK
        char36 userId FK
        char36 articleId FK
        datetime createdAt
    }

    NOTIFICATION {
        char36 id PK
        char36 userId FK
        enum type
        varchar150 title
        varchar500 message
        char36 referenceId
        boolean isRead
        datetime createdAt
    }

    TOURNAMENT_CHANGE_REQUEST {
        char36 id PK
        char36 tournamentId FK
        char36 requestedBy FK
        text payload
        text message
        enum status "PENDING | APPROVED | REJECTED"
        char36 reviewedBy FK
        datetime reviewedAt
        text adminNote
        datetime createdAt
        datetime updatedAt
    }

    COMMUNITY_POST {
        char36 id PK
        char36 authorId FK
        varchar200 title
        text body
        enum category "DISKUSI | TIPS | TURNAMEN | REKOMENDASI | EVENT"
        varchar500 imageUrl
        boolean isHidden
        datetime createdAt
        datetime updatedAt
    }

    COMMUNITY_COMMENT {
        char36 id PK
        char36 postId FK
        char36 authorId FK
        text body
        datetime createdAt
    }

    COMMUNITY_POST_LIKE {
        char36 postId PK,FK
        char36 userId PK,FK
        datetime createdAt
    }

    DISCORD_ROOM {
        char36 id PK
        char36 submittedBy FK
        varchar150 name
        varchar500 inviteUrl UK
        text description
        char36 gameId FK
        int memberCount
        enum status "PENDING | APPROVED | REJECTED"
        text adminNote
        char36 reviewedBy FK
        datetime reviewedAt
        datetime createdAt
        datetime updatedAt
    }
```

---

## 3. Kamus Data

### 3.1 `users`
| Kolom | Tipe | Constraint | Keterangan |
|---|---|---|---|
| id | CHAR(36) | PK, default uuid() | Identitas akun |
| name | VARCHAR(100) | NOT NULL | Nama tampilan |
| username | VARCHAR(50) | UNIQUE, NOT NULL | `a-z0-9_` |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Surel login |
| password_hash | VARCHAR(255) | NOT NULL | Hash bcrypt |
| role | ENUM | NOT NULL, default USER | `USER` \| `ADMIN` |
| avatar_url | VARCHAR(500) | NULL | URL avatar |
| bio | TEXT | NULL | Deskripsi singkat |
| is_active | BOOLEAN | NOT NULL, default true | Status aktif akun |
| token_version | INT | NOT NULL, default 0 | Versi token untuk pencabutan sesi |
| created_at / updated_at | DATETIME | NOT NULL | Jejak waktu |

Indeks: `role`, `username` (unique), `email` (unique).

### 3.2 `games`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | CHAR(36) | PK |
| title | VARCHAR(200) | NOT NULL |
| slug | VARCHAR(220) | UNIQUE, NOT NULL |
| description | TEXT | NOT NULL |
| genre | VARCHAR(100) | NOT NULL |
| developer / publisher | VARCHAR(150) | NULL |
| release_date | DATE | NULL |
| cover_image_url | VARCHAR(500) | NULL |
| is_popular | BOOLEAN | default false |
| status | ENUM | `DRAFT` \| `PUBLISHED`, default DRAFT |

Indeks: `title`, `genre`, `is_popular`, `status`.

### 3.3 `platforms` dan `game_platforms`
| Tabel | Kolom | Constraint |
|---|---|---|
| platforms | id, name, created_at | `name` UNIQUE |
| game_platforms | game_id, platform_id | PK komposit, FK ke `games` & `platforms`, Cascade |

### 3.4 `articles`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | CHAR(36) | PK |
| title | VARCHAR(250) | NOT NULL |
| slug | VARCHAR(270) | UNIQUE, NOT NULL |
| excerpt | VARCHAR(500) | NULL |
| content | LONGTEXT | NOT NULL |
| category | ENUM | `NEWS` \| `UPDATE` \| `TIPS` \| `TUTORIAL` \| `ESPORTS` |
| thumbnail_url | VARCHAR(500) | NULL |
| status | ENUM | `DRAFT` \| `PUBLISHED`, default DRAFT |
| published_at | DATETIME | NULL |
| author_id | CHAR(36) | FK ke `users`, Restrict |
| game_id | CHAR(36) | FK ke `games`, SetNull, NULL |

Indeks: `(status, published_at)`, `category`, `author_id`, `game_id`, `title`.

### 3.5 `tournament_submissions`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | CHAR(36) | PK |
| submitted_by | CHAR(36) | FK ke `users`, Restrict |
| game_id | CHAR(36) | FK ke `games`, Restrict |
| title | VARCHAR(250) | NOT NULL |
| organizer_name | VARCHAR(150) | NOT NULL |
| description | TEXT | NOT NULL |
| registration_url | VARCHAR(500) | NULL |
| contact | VARCHAR(200) | NULL |
| start_date / end_date | DATE | NOT NULL, `endDate >= startDate` |
| registration_deadline | DATE | NULL, `<= start_date` |
| format | VARCHAR(100) | NULL |
| team_count | INT | NULL (wajib diisi untuk pengajuan baru) |
| registration_method | VARCHAR(100) | NULL (wajib diisi untuk pengajuan baru) |
| prize_pool | VARCHAR(200) | NULL |
| requirements | TEXT | NULL |
| status | ENUM | `PENDING` \| `NEEDS_REVISION` \| `APPROVED` \| `REJECTED` |
| admin_note | TEXT | NULL |
| submitted_at | DATETIME | NOT NULL |
| reviewed_by | CHAR(36) | FK ke `users`, SetNull, NULL |
| reviewed_at | DATETIME | NULL |

Indeks: `status`, `submitted_by`, `game_id`.

### 3.6 `tournament_reviews` (audit append-only)
| Kolom | Tipe | Constraint |
|---|---|---|
| id | CHAR(36) | PK |
| submission_id | CHAR(36) | FK ke `tournament_submissions`, Cascade |
| admin_id | CHAR(36) | FK ke `users`, Restrict |
| decision | ENUM | Sama dengan status pengajuan |
| note | TEXT | NULL |
| created_at | DATETIME | NOT NULL |

Indeks: `(submission_id, created_at)`, `admin_id`.

### 3.7 `tournaments`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | CHAR(36) | PK |
| submission_id | CHAR(36) | UNIQUE, FK ke `tournament_submissions`, SetNull, NULL |
| game_id | CHAR(36) | FK ke `games`, Restrict |
| manager_id | CHAR(36) | FK ke `users`, SetNull, NULL |
| title | VARCHAR(250) | NOT NULL |
| slug | VARCHAR(270) | UNIQUE, NOT NULL |
| organizer_name | VARCHAR(150) | NOT NULL |
| description | TEXT | NOT NULL |
| registration_url / contact / format / registration_method / prize_pool / requirements | - | NULL |
| start_date / end_date | DATE | NOT NULL |
| registration_deadline | DATE | NULL |
| team_count | INT | NULL |
| is_published | BOOLEAN | default false |
| published_at | DATETIME | NULL |
| published_by | CHAR(36) | FK ke `users`, SetNull, NULL |

Indeks: `(is_published, start_date)`, `game_id`, `manager_id`, `title`.

> Catatan: `submission_id` UNIQUE menjamin satu pengajuan tidak menghasilkan dua
> dua record `tournament` (anti duplikasi di level database, bukan hanya di service).

### 3.8 `tournament_results` dan `tournament_result_reviews`
| Tabel | Kolom utama | Constraint |
|---|---|---|
| tournament_results | id, tournament_id, position, team_or_player, note, status, submitted_by, reviewed_by, reviewed_at, admin_note, updated_by | UQ `(tournament_id, position)`; status `PENDING_REVIEW` \| `APPROVED` \| `REJECTED` |
| tournament_result_reviews | id, result_id, actor_id, action, note, created_at | action `SUBMITTED` \| `APPROVED` \| `REJECTED` |

Indeks: `tournament_results(tournament_id, status)`, `tournament_result_reviews(result_id, created_at)`.

### 3.9 `user_games` dan `bookmarks`
| Tabel | Kolom | Constraint |
|---|---|---|
| user_games | id, user_id, game_id, created_at | UQ `(user_id, game_id)` |
| bookmarks | id, user_id, article_id, created_at | UQ `(user_id, article_id)` |

Kedua tabel menjadi penanda unik, sehingga penyimpanan bersifat idempoten.

### 3.10 `notifications`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | CHAR(36) | PK |
| user_id | CHAR(36) | FK ke `users`, Cascade |
| type | ENUM | 12 nilai (lihat tabel enum) |
| title | VARCHAR(150) | NOT NULL |
| message | VARCHAR(500) | NOT NULL |
| reference_id | CHAR(36) | NULL (id sumber, mis. id pengajuan) |
| is_read | BOOLEAN | default false |

Indeks: `(user_id, is_read)`, `created_at`.

### 3.11 `tournament_change_requests`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | CHAR(36) | PK |
| tournament_id | CHAR(36) | FK ke `tournaments`, Cascade |
| requested_by | CHAR(36) | FK ke `users`, Restrict |
| payload | TEXT | NOT NULL (JSON-ish TEXT, karena MariaDB tanpa kolom JSON) |
| message | TEXT | NULL |
| status | ENUM | `PENDING` \| `APPROVED` \| `REJECTED` |
| reviewed_by | CHAR(36) | FK ke `users`, SetNull, NULL |
| reviewed_at | DATETIME | NULL |
| admin_note | TEXT | NULL |

### 3.12 `community_posts`, `community_comments`, `community_post_likes`
| Tabel | Kolom | Constraint |
|---|---|---|
| community_posts | id, author_id, title, body, category, image_url, is_hidden, created_at, updated_at | category `DISKUSI` \| `TIPS` \| `TURNAMEN` \| `REKOMENDASI` \| `EVENT` |
| community_comments | id, post_id, author_id, body, created_at | FK Cascade ke post & user |
| community_post_likes | post_id, user_id, created_at | PK komposit `(post_id, user_id)` |

Indeks: `community_posts(is_hidden, created_at)`, `community_posts(category)`, `community_comments(post_id, created_at)`, `community_post_likes(user_id)`.

### 3.13 `discord_rooms`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | CHAR(36) | PK |
| submitted_by | CHAR(36) | FK ke `users`, Cascade |
| name | VARCHAR(150) | NOT NULL |
| invite_url | VARCHAR(500) | UNIQUE, NOT NULL (diformat `discord.gg/<kode>`) |
| description | TEXT | NOT NULL |
| game_id | CHAR(36) | FK ke `games`, SetNull, NULL |
| member_count | INT | NULL |
| status | ENUM | `PENDING` \| `APPROVED` \| `REJECTED` |
| admin_note | TEXT | NULL |
| reviewed_by | CHAR(36) | FK ke `users`, SetNull, NULL |
| reviewed_at | DATETIME | NULL |

Indeks: `(status, created_at)`, `submitted_by`, `game_id`.

---

## 4. Daftar Enum

| Enum | Nilai |
|---|---|
| Role | `USER`, `ADMIN` |
| GameStatus | `DRAFT`, `PUBLISHED` |
| ArticleStatus | `DRAFT`, `PUBLISHED` |
| ArticleCategory | `NEWS`, `UPDATE`, `TIPS`, `TUTORIAL`, `ESPORTS` |
| SubmissionStatus | `PENDING`, `NEEDS_REVISION`, `APPROVED`, `REJECTED` |
| ResultStatus | `PENDING_REVIEW`, `APPROVED`, `REJECTED` |
| ResultAction | `SUBMITTED`, `APPROVED`, `REJECTED` |
| ChangeRequestStatus | `PENDING`, `APPROVED`, `REJECTED` |
| CommunityCategory | `DISKUSI`, `TIPS`, `TURNAMEN`, `REKOMENDASI`, `EVENT` |
| DiscordRoomStatus | `PENDING`, `APPROVED`, `REJECTED` |
| NotificationType | `SUBMISSION_CREATED`, `SUBMISSION_STATUS_CHANGED`, `SUBMISSION_APPROVED`, `SUBMISSION_REJECTED`, `SUBMISSION_NEEDS_REVISION`, `RESULT_APPROVED`, `RESULT_REJECTED`, `CHANGE_REQUEST_APPROVED`, `CHANGE_REQUEST_REJECTED`, `DISCORD_ROOM_APPROVED`, `DISCORD_ROOM_REJECTED` |

---

## 5. Transisi Status (state machine)

### 5.1 Pengajuan
```mermaid
stateDiagram-v2
    [*] --> PENDING: pengguna mengajukan
    PENDING --> NEEDS_REVISION: admin meminta revisi
    NEEDS_REVISION --> PENDING: pengguna memperbaiki
    PENDING --> APPROVED: admin menyetujui
    PENDING --> REJECTED: admin menolak
    APPROVED --> [*]: final
    REJECTED --> [*]
```

### 5.2 Hasil pertandingan
```mermaid
stateDiagram-v2
    [*] --> PENDING_REVIEW: penyelenggara mengirim
    PENDING_REVIEW --> APPROVED: admin menyetujui
    PENDING_REVIEW --> REJECTED: admin menolak
    APPROVED --> PENDING_REVIEW: isi diubah (kembali menunggu tinjauan)
    REJECTED --> PENDING_REVIEW: diperbaiki dan dikirim ulang
```

### 5.3 Ruang Discord & permintaan perubahan
```mermaid
stateDiagram-v2
    [*] --> PENDING: diajukan pengguna
    PENDING --> APPROVED: disetujui admin
    PENDING --> REJECTED: ditolak admin
    APPROVED --> [*]
    REJECTED --> [*]
```

---

## 6. Dokumen terkait

| Dokumen | Isi |
|---|---|
| [SRS](./01_SRS_PLAYORA.md) | Persyaratan fungsional & non-fungsional |
| [User Story](./02_User_Story_PLAYORA.md) | Cerita pengguna |
| [Class Diagram](./07_UML_Class.md) | Struktur kelas aplikasi |
