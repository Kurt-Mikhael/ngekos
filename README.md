# NgeKos

Sistem manajemen kos-kosan — owner dashboard, tenant dashboard, dan chat
komunal real-time.

## Stack

- **Next.js 16** (App Router, RSC, Server Actions)
- **Tailwind CSS v4**
- **Supabase** (Postgres, Auth, Realtime, Storage)
- **Drizzle ORM** + `postgres`
- **Recharts** (grafik pendapatan)
- **Zod** (validasi input)

## Arsitektur

```
app/                    # Next.js App Router
  actions/              # Server Actions (satu modul = satu domain)
  _components/          # Komponen bersama
  api/                  # (kosong — sengaja tidak dipake, pakai Server Actions)
  chat/                 # Group chat + Supabase Realtime observer
  dashboard/
    owner/              # Dashboard pemilik
    tenant/             # Dashboard penghuni
  login/, register/     # Auth pages
db/
  schema.ts             # Drizzle schema
  index.ts              # Drizzle client
  repositories/         # Repository Pattern (UI tidak tahu Drizzle)
lib/
  auth/                 # Session + RBAC helpers
  supabase/             # 3 klien: server (cookie) / browser / service
  sanitize.ts           # XSS / prompt-injection guard
  upload.ts             # Validasi gambar (type + magic bytes + size)
  card.ts               # Masking + HMAC kartu debit
  storage.ts            # Upload ke Supabase Storage
  format.ts             # Format IDR / tanggal
supabase/
  rls.sql               # Row Level Security policies
scripts/seed.ts         # Seed data (rooms + sample users)
```

Prinsip yang dipakai:

- **SRP** — UI components tidak query database. Server Actions
  (`app/actions/*`) adalah satu-satunya pintu keluar dari form. Di belakang
  Server Actions, repository layer memegang query.
- **Dependency Inversion** — semua server component / server action
  berinteraksi dengan `db/repositories/*` lewat interface (`UserRepository`,
  dll). UI tidak pernah import dari `drizzle-orm`.
- **Observer Pattern** — `app/chat/_components/ChatRoom.tsx` subscribe ke
  `postgres_changes` dari `chats` lewat Supabase Realtime dan render ulang
  saat ada `INSERT`. Tidak ada polling.

## Setup

### 1. Install

```bash
npm install
cp .env.example .env
```

### 2. Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Settings → API: salin `URL` dan `anon` key ke `.env`.
3. Settings → API: salin `service_role` key ke `SUPABASE_SERVICE_ROLE_KEY`.
   **Jangan pernah expose ini ke browser.**
4. Settings → Database: salin connection string ke `DATABASE_URL`.
5. Buat storage bucket bernama `payment-proofs` (otomatis dibuat oleh
   `supabase/rls.sql` — jalankan step 4 dulu).

### 3. Schema + RLS

```bash
npm run db:push        # apply Drizzle schema
# Lalu buka Supabase SQL Editor, paste & run: supabase/rls.sql
```

### 4. Seed (opsional)

```bash
npm run db:seed
```

Membuat tiga akun demo (password `password123`):

| Email             | Role     |
| ----------------- | -------- |
| owner@ngekos.test | owner    |
| andi@ngekos.test  | tenant   |
| sari@ngekos.test  | tenant   |

### 5. Run

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Security

Mitigasi yang sudah diimplementasikan (lihat `AGENTS.md` untuk detail):

| # | Threat            | Lokasi                                                                              |
| - | ----------------- | ----------------------------------------------------------------------------------- |
| 1 | IDOR              | `lib/auth/session.ts` (`requireRole`) + semua server action menerima `tenantId` dari session, bukan dari form |
| 2 | XSS               | `lib/sanitize.ts` (chat & complaint dipotong saat masuk DB) + render sebagai plain text |
| 3 | Card exposure     | `lib/card.ts` (HMAC + masking) + kolom DB `card_hash` (bukan PAN)                    |
| 4 | File upload abuse | `lib/upload.ts` (JPEG/PNG only, magic bytes, 2MB cap) + Supabase Storage policies   |
| 5 | Missing RLS       | `supabase/rls.sql` — policy per tabel + storage object policy                       |

## Scripts

| Script              | Apa                                                                |
| ------------------- | ------------------------------------------------------------------ |
| `npm run dev`       | Dev server                                                         |
| `npm run build`     | Production build                                                   |
| `npm run lint`      | ESLint                                                             |
| `npm run db:push`   | Drizzle push schema ke database                                    |
| `npm run db:studio` | Drizzle Studio                                                     |
| `npm run db:seed`   | Seed rooms + 3 demo users                                          |
