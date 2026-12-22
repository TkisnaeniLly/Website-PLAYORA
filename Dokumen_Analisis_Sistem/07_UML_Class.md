# UML Class Diagram - PLAYORA

| Atribut | Nilai |
|---|---|
| Versi | 1.0 |
| Tanggal | 2026-11-09 |
| Cakupan | Struktur kelas pada layer backend (model, service, controller, middleware) dan layer frontend (komponen, hook, lib) |
| Sumber | `backend/src/**`, `frontend/src/**` |

---

## 1. Arsitektur Lapisan

```mermaid
graph TB
    subgraph FE["Frontend (React 19 + Vite)"]
        FE1["Pages"]
        FE2["Components (ui, layout, admin, auth, community, discord)"]
        FE3["Hooks (useAuth, usePersonal, useGames, useTournaments, ...)"]
        FE4["Lib (api.ts, csrf.ts, articles.ts, personal.ts, ...)"]
        FE5["Types"]
    end
    subgraph BE["Backend (Express 5 + TypeScript)"]
        BE1["routes/index.ts"]
        BE2["middlewares<br/>(authenticate, csrfProtection, rateLimit, validate)"]
        BE3["controllers<br/>(validasi + pemanggilan service)"]
        BE4["services<br/>(aturan bisnis, transaksi)"]
        BE5["config (env, prisma)"]
        BE6["utils (ApiError, jwt, csrf, cookies)"]
    end
    DB[("MariaDB<br/>18 tabel")]

    FE1 --> FE2
    FE1 --> FE3
    FE2 --> FE4
    FE3 --> FE4
    FE4 -->|"axios + cookie + X-CSRF-Token"| BE1
    BE1 --> BE2
    BE2 --> BE3
    BE3 --> BE4
    BE4 --> BE5
    BE5 --> DB
    BE4 --> BE6
```

Aturan dependensi: `routes` -> `controller` -> `service` -> `config/prisma` ->
database. `service` tidak pernah menyentuh `request`/`response`; `controller`
tidak pernah menulis query.

---

## 2. Class Diagram - Package Backend

```mermaid
classDiagram
    class ApiRouter {
        +use(path, router)
    }

    class AuthenticateMiddleware {
        +authenticate(req, res, next) void
        +optionalAuthenticate(req, res, next) void
        +authorize(...roles) Middleware
    }

    class CsrfProtection {
        +csrfProtection(req, res, next) void
    }

    class RateLimiter {
        +loginPerAkunRateLimiter
        +loginPerIpRateLimiter
        +registerRateLimiter
    }

    class Validate {
        +validate(schema) Middleware
        +validateQuery(schema) Middleware
    }

    class AuthService {
        +daftarAkun(input) AuthSession
        +masukAkun(input) AuthSession
        +cabutSemuaSesi(userId) void
    }

    class GamesService {
        +listGames(query) PageResult
        +getGameBySlug(slug) GameDetail
        +getGameFilters() Filters
    }

    class ArticlesService {
        +listArticles(query) PageResult
        +getArticleBySlug(slug, type) ArticleDetail
        +getArticleFilters() Filters
    }

    class SubmissionsService {
        +postSubmission(userId, input) Submission
        +listMySubmissions(userId) Submission[]
        +getSubmissionDetail(userId, id) Submission
        +patchSubmission(userId, id, input) Submission
        +patchAdminDecision(adminId, id, decision, note) Submission
    }

    class ManagementService {
        +getManagedResults(userId, tournamentId) Result[]
        +upsertResults(userId, tournamentId, results) Result[]
        +reviewResults(adminId, resultId, decision, note) Result
        +publishTournament(adminId, tournamentId, publish) Tournament
    }

    class TournamentsService {
        +listTournaments(query) PageResult
        +getTournamentBySlug(slug) TournamentDetail
        +hitungStatusTurnamen(tournament) Status
    }

    class PersonalService {
        +listFavorites(userId) Game[]
        +addFavorite(userId, gameId) void
        +removeFavorite(userId, gameId) void
        +listBookmarks(userId) Bookmark[]
        +addBookmark(userId, articleId) void
        +removeBookmark(userId, articleId) void
    }

    class NotificationsService {
        +listNotifications(userId, query) PageResult
        +getUnreadCount(userId) number
        +markRead(userId, id) void
        +markAllRead(userId) void
        +kirimNotifikasi(userId, type, title, message, referenceId) void
    }

    class ProfileService {
        +getProfile(userId) Profile
        +updateProfile(userId, input) Profile
        +changePassword(userId, current, baru) void
    }

    class CommunityService {
        +listPosts(query) PageResult
        +getPost(id, viewer) PostDetail
        +postPost(userId, input) Post
        +patchPost(userId, id, input) Post
        +deletePost(userId, id) void
        +toggleLike(userId, postId) LikeState
        +postComment(userId, postId, body) Comment
        +deleteComment(userId, commentId) void
    }

    class DiscordRoomsService {
        +listRooms(query) DiscordRoom[]
        +listMyRooms(userId) DiscordRoom[]
        +postRoom(userId, input) DiscordRoom
        +patchRoom(userId, id, input) DiscordRoom
        +reviewRoom(adminId, id, decision, note) DiscordRoom
    }

    class AdminManagementService {
        +getDashboard() Dashboard
        +getReports() Reports
        +listUsers(query) PageResult
        +patchUser(adminId, id, input) User
        +createGame(input) Game
        +patchGame(id, input) Game
        +deleteGame(id) void
        +createArticle(input) Article
        +patchArticle(id, input) Article
        +deleteArticle(id) void
    }

    class UploadsService {
        +getStatus() UploadStatus
        +postAvatar(userId, dataUrl) string
        +postCover(dataUrl) string
    }

    class ApiError {
        +status number
        +code string
        +message string
        +details Detail[]
        +unauthorized() ApiError
        +forbidden() ApiError
        +notFound() ApiError
        +conflict(message) ApiError
        +validation(details) ApiError
    }

    class PrismaClient {
        +user
        +game
        +article
        +tournament
        +tournamentSubmission
        +tournamentResult
        +bookmark
        +notification
        +communityPost
        +discordRoom
    }

    ApiRouter --> AuthenticateMiddleware : pasang
    ApiRouter --> CsrfProtection : pasang
    ApiRouter --> Validate : pasang
    AuthenticateMiddleware --> PrismaClient : muat user
    CsrfProtection --> ApiError
    RateLimiter --> ApiError : 429
    Validate --> ApiError : 400

    AuthService --> PrismaClient
    GamesService --> PrismaClient
    ArticlesService --> PrismaClient
    SubmissionsService --> PrismaClient
    SubmissionsService --> NotificationsService : notifikasi
    ManagementService --> PrismaClient
    ManagementService --> NotificationsService : notifikasi
    TournamentsService --> PrismaClient
    PersonalService --> PrismaClient
    NotificationsService --> PrismaClient
    ProfileService --> PrismaClient
    ProfileService --> AuthService : cabut sesi
    CommunityService --> PrismaClient
    DiscordRoomsService --> PrismaClient
    DiscordRoomsService --> NotificationsService : notifikasi
    AdminManagementService --> PrismaClient
    UploadsService --> PrismaClient
```

---

## 3. Class Diagram - Package Frontend

```mermaid
classDiagram
    class Field {
        +label string
        +petunjuk string
        +galat string
        +tampilkanSandi boolean
        +render() JSX
    }

    class ArticleCard {
        +article ArticleListItem
        +variant standar | kompak
        +render() JSX
    }

    class GameCard {
        +game GameListItem
        +render() JSX
    }

    class TournamentCard {
        +tournament TournamentListItem
        +render() JSX
    }

    class States {
        +EmptyState
        +ErrorState
        +LoadingState
    }

    class LoginPage {
        +email string
        +sandi string
        +kirim(event) void
    }

    class RegisterPage {
        +nama string
        +username string
        +email string
        +sandi string
        +kirim(event) void
    }

    class BookmarksPage {
        +items BookmarkItem[]
        +render() JSX
    }

    class AppLayout {
        +render() JSX
    }

    class AdminLayout {
        +render() JSX
    }

    class RequireAuth {
        +children ReactNode
        +render() JSX
    }

    class RequireRole {
        +role Role
        +children ReactNode
        +render() JSX
    }

    class ApiClient {
        +baseURL string
        +withCredentials boolean
        +interceptors request
        +get(path) Promise
        +post(path, body) Promise
        +patch(path, body) Promise
        +delete(path) Promise
    }

    class CsrfHelper {
        +ensureCsrfToken() Promise
    }

    class UseAuth {
        +useLogin()
        +useRegister()
        +useLogout()
        +useAuth()
    }

    class UsePersonal {
        +useBookmarks(enabled)
        +useToggleFavorite()
        +useNotifications()
    }

    class UseGames {
        +useGames(query)
    }

    class UseTournaments {
        +useTournaments(query)
        +useTournamentDetail(slug)
    }

    LoginPage --> Field
    RegisterPage --> Field
    BookmarksPage --> ArticleCard
    BookmarksPage --> States
    LoginPage --> UseAuth
    RegisterPage --> UseAuth
    BookmarksPage --> UsePersonal
    UseAuth --> ApiClient
    UsePersonal --> ApiClient
    UseGames --> ApiClient
    UseTournaments --> ApiClient
    ApiClient --> CsrfHelper : ensureCsrfToken
    RequireAuth --> UseAuth
    RequireRole --> UseAuth
    AppLayout --> RequireAuth
    AdminLayout --> RequireRole
```

---

## 4. Domain Model (padanan entitas database)

Padanan kelas-kelas ini adalah model Prisma pada `schema.prisma`;atribut, relasi,
dan aturan referensialnya dijelaskan lengkap pada [ERD](./03_ERD_PLAYORA.md).

```mermaid
classDiagram
    class User {
        +String id
        +String name
        +String username
        +String email
        +String passwordHash
        +Role role
        +String? avatarUrl
        +String? bio
        +Boolean isActive
        +Int tokenVersion
    }

    class Game {
        +String id
        +String title
        +String slug
        +String genre
        +GameStatus status
        +Boolean isPopular
    }

    class Platform {
        +String id
        +String name
    }

    class Article {
        +String id
        +String title
        +String slug
        +ArticleCategory category
        +ArticleStatus status
        +DateTime? publishedAt
        +String authorId
        +String? gameId
    }

    class TournamentSubmission {
        +String id
        +String submittedBy
        +String gameId
        +SubmissionStatus status
        +DateTime startDate
        +DateTime endDate
    }

    class TournamentReview {
        +String id
        +String submissionId
        +String adminId
        +SubmissionStatus decision
    }

    class Tournament {
        +String id
        +String? submissionId
        +String gameId
        +String? managerId
        +Boolean isPublished
    }

    class TournamentResult {
        +String id
        +String tournamentId
        +Int position
        +ResultStatus status
    }

    class TournamentResultReview {
        +String id
        +String resultId
        +String? actorId
        +ResultAction action
    }

    class UserGame {
        +String id
        +String userId
        +String gameId
    }

    class Bookmark {
        +String id
        +String userId
        +String articleId
    }

    class Notification {
        +String id
        +String userId
        +NotificationType type
        +String? referenceId
        +Boolean isRead
    }

    class TournamentChangeRequest {
        +String id
        +String tournamentId
        +String requestedBy
        +ChangeRequestStatus status
    }

    class CommunityPost {
        +String id
        +String authorId
        +String title
        +CommunityCategory category
        +Boolean isHidden
    }

    class CommunityComment {
        +String id
        +String postId
        +String authorId
    }

    class CommunityPostLike {
        +String postId
        +String userId
    }

    class DiscordRoom {
        +String id
        +String submittedBy
        +String name
        +String inviteUrl
        +DiscordRoomStatus status
    }

    User "1" --> "*" Article : menulis
    User "1" --> "*" TournamentSubmission : mengajukan
    User "1" --> "*" TournamentReview : keputusan
    User "1" --> "*" Tournament : mengelola
    User "1" --> "*" TournamentResult : mengirim
    User "1" --> "*" UserGame : favorit
    User "1" --> "*" Bookmark : simpan
    User "1" --> "*" Notification : terima
    User "1" --> "*" CommunityPost : menulis
    User "1" --> "*" CommunityComment : menulis
    User "1" --> "*" CommunityPostLike : suka
    User "1" --> "*" DiscordRoom : mengajukan

    Game "1" --> "*" Article : dirujuk
    Game "1" --> "*" TournamentSubmission : dilompati
    Game "1" --> "*" Tournament : Tournament
    Game "1" --> "*" UserGame : difavoritkan
    Game "1" --> "*" DiscordRoom : dirujuk

    Platform "1" --> "*" Game : banyak-ke-banyak
    Article "1" --> "*" Bookmark : disimpan
    TournamentSubmission "1" --> "*" TournamentReview : riwayat
    TournamentSubmission "1" --> "0..1" Tournament : melahirkan
    Tournament "1" --> "*" TournamentResult : hasil
    TournamentResult "1" --> "*" TournamentResultReview : riwayat
    Tournament "1" --> "*" TournamentChangeRequest : perubahan
    CommunityPost "1" --> "*" CommunityComment : komentar
    CommunityPost "1" --> "*" CommunityPostLike : suka
```

---

## 5. Kontrak penting antar kelas

| Kontrak | Bentuk | Penerapan |
|---|---|---|
| Kontrak respons sukses | `{ success: true, data, meta? }` | Semua controller |
| Kontrak respons gagal | `{ success: false, error: { code, message, details? } }` | `errorHandler` |
| Kode error | `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL_ERROR` | `utils/ApiError` |
| Kontrak service | Fungsi service menerima objek domain (bukan `req`/`res`) dan mengembalikan data atau melempar `ApiError` | Semua service |
| Kontrak controller | Validasi Zod -> panggil service -> kirim JSON | Semua controller |
| Kontrak auth | `req.user` diisi oleh `authenticate`; `authorize(role)` dijalankan sesudahnya | Semua route privat |
| Kontrak validasi | `validate(schema)` untuk body, `validateQuery(schema)` untuk query | `middlewares/validate.ts` |

---

## 6. Dokumen terkait

| Dokumen | Isi |
|---|---|
| [SRS](./01_SRS_PLAYORA.md) | Persyaratan fungsional & non-fungsional |
| [ERD](./03_ERD_PLAYORA.md) | Struktur data |
| [Sequence](./06_UML_Sequence.md) | Interaksi runtime |
