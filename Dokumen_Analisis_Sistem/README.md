# Dokumen Analisis Sistem — PLAYORA

Folder ini berisi dokumen analisis sistem lengkap untuk proyek **PLAYORA** —
platform informasi game, berita & panduan, komunitas gamer, dan direktori
turnamen untuk gamer Indonesia.

| # | Dokumen | Isi |
|---|---|---|
| 01 | [SRS_PLAYORA.md](./01_SRS_PLAYORA.md) | Software Requirements Specification: tujuan, ruang lingkup, persyaratan fungsional & non-fungsional, aturan bisnis, batasan |
| 02 | [User_Story_PLAYORA.md](./02_User_Story_PLAYORA.md) | User story + acceptance criteria, diturunkan dari modul yang benar-benar diimplementasikan |
| 03 | [ERD_PLAYORA.md](./03_ERD_PLAYORA.md) | Entity Relationship Diagram (18 entitas) + kamus data & relasi |
| 04 | [UML_Use_Case.md](./04_UML_Use_Case.md) | Diagram Use Case (Tamu, Pengguna, Admin) + deskripsi use case |
| 05 | [UML_Activity.md](./05_UML_Activity.md) | Diagram Activity: daftar akun, login, pengajuan, persetujuan, hasil, komunitas |
| 06 | [UML_Sequence.md](./06_UML_Sequence.md) | Diagram Sequence: login, daftar akun, simpan artikel, pengajuan, keputusan admin, tinjauan hasil, moderasi |
| 07 | [UML_Class.md](./07_UML_Class.md) | Diagram Class + package aplikasi, atribut, metode, relasi |

## Sumber kebenaran (ground truth)

Seluruh isi dokumen ini **diturunkan dari implementasi nyata**, bukan asumsi:

| Sumber | Isi yang diambil |
|---|---|
| `backend/prisma/schema.prisma` | 18 model, 11 enum, kolom, indeks, aturan referensial |
| `backend/src/routes/index.ts` + `backend/src/modules/**/*.routes.ts` | Daftar endpoint, middleware, dan Retrieve validasi |
| `backend/src/middlewares/*` | Mekanisme autentikasi, otorisasi, CSRF, rate limit, error handling |
| `backend/src/modules/*/*.service.ts` | Aturan bisnis, transisi status, side effect |
| `frontend/src/app/router.tsx` | Peta rute, guard `RequireAuth` / `RequireRole` |
| `frontend/src/pages/**` | Perilaku antarmuka per peran |
| `backend/tests/**`, `frontend/src/**/*.test.tsx` | Bukti perilaku (182 test frontend, 304 test backend) |
| `README.md` | Kontrak API, aturan bisnis, keputusan produk |

## Cara melihat diagram

Semua diagram memakai **Mermaid**. Cara render:

- VS Code → ekstensi *Markdown Preview Mermaid Support*
- GitHub / GitLab → tampilan bawaan (render otomatis di file `.md`)
- Online → <https://mermaid.live>
- CLI → `npx @mermaid-js/mermaid-cli -i 04_UML_Use_Case.md -o use-case.svg`

## Ringkasan arsitektur

```
┌────────────────────────────┐        ┌──────────────────────────────────┐
│  Frontend (SPA)            │  HTTP  │  Backend API (Express 5)         │
│  React 19 + Vite 8 + TS    │ ─────► │  /api/v1 · JWT cookie · CSRF     │
│  React Router 7 · Query 5  │ ◄───── │  Zod · helmet · rate limit       │
└────────────────────────────┘        └───────────────┬──────────────────┘
                                                       │ Prisma 6
                                                       ▼
                                            ┌────────────────────────────┐
                                            │  MariaDB 10.4 / MySQL 8    │
                                            │  18 tabel + migrations      │
                                            └────────────────────────────┘
```

## Versi dokumen

| Versi | Tanggal | Perubahan | Penulis |
|---|---|---|---|
| 1.0 | 2026-11-09 | Dokumen analisis sistem pertama, disusun dari kode Tahap 10 | Tim Pengembangan PLAYORA |

> **Catatan cakupan**: dokumen ini mencakup **Tahap 10** (fondasi backend +
> database, autentikasi end-to-end, katalog game, berita & panduan, direktori
> turnamen, alur pengajuan, publikasi & persetujuan hasil, notifikasi &
> pengaturan akun, komunitas, dan direktori ruang Discord).
> Fitur masa depan (rating game, laporan konten, bracket otomatis) **tidak**
> termasuk karena belum ada di kode.
