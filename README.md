# SPECTER — Project Nightfall

A dark, cinematic OSINT/investigation platform: a public site for submitting
leads and hypotheses and browsing verified findings, plus a fully
authenticated owner console for reviewing and publishing them.

## Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** for styling
- **Prisma** + SQLite by default (swap `provider` to `postgresql` for production)
- **NextAuth** (Credentials provider, JWT sessions) for owner authentication
- **Zod** for server-side validation on every API route

## Project structure

```
src/
  app/
    page.tsx                 Home
    submit/                  Submit a Lead (public)
    hypotheses/               Hypotheses (public list + submission)
    evidence/                 Evidence Board (public, VERIFIED only)
    timeline/                 Investigation Timeline (public)
    updates/                  Latest Updates (public)
    owner/
      login/                  Owner sign-in (NOT linked from public nav)
      (protected)/            Everything else under /owner — auth-gated
        page.tsx               Dashboard
        leads/ hypotheses/ evidence/ timeline/ updates/
    api/
      leads/ hypotheses/ evidence/ timeline/ updates/   Public routes
      owner/                                             Owner-only routes
      auth/[...nextauth]/                                 NextAuth handler
  components/                 Shared UI
  lib/                        auth.ts, db.ts, rateLimit.ts, validation.ts,
                               uploads.ts, hash.ts
  middleware.ts                Gates /owner/** and /api/owner/**
prisma/
  schema.prisma
  seed.ts                     Seeds the single Owner account from env vars
```

## Local setup

```bash
npm install
cp .env.example .env
# edit .env: set NEXTAUTH_SECRET (openssl rand -base64 32),
# OWNER_EMAIL, and a strong OWNER_PASSWORD (12+ chars)

npm run db:push     # creates the SQLite database from the schema
npm run db:seed      # creates the Owner account + a couple of sample public records
npm run dev
```

Visit `http://localhost:3000` for the public site and
`http://localhost:3000/owner/login` to sign in as the investigator.

## How verification states work

Every record (`Lead` uses its own `status`; `Hypothesis`, `EvidenceCard`,
`TimelineEvent`, `Update` use a shared `RecordState`) moves through:

```
INTERNAL → UNDER_REVIEW → PUBLIC / VERIFIED
```

Public API routes and public pages **only ever query for `PUBLIC` or
`VERIFIED`** records — this is enforced in the Prisma query itself
(`where: { state: { in: ["PUBLIC", "VERIFIED"] } }`), not just hidden in the
UI, so there's no code path that leaks an internal record publicly.
Evidence Board cards specifically require `VERIFIED` (not just `PUBLIC`),
matching the brief's "only VERIFIED information can appear publicly" rule
for findings.

## Owner security

- **Real authentication, not a hidden URL.** `/owner/login` is unlinked from
  public navigation, but nothing about the dashboard's security depends on
  that — `src/middleware.ts` intercepts every request under `/owner/**`
  (except `/owner/login` itself) and `/api/owner/**`, and requires a valid
  signed session before the request is allowed to continue. `owner/(protected)/layout.tsx`
  re-checks the session server-side as a second, independent guard, and every
  owner API route calls `requireOwner()` again before touching the database —
  three independent layers, not "security by obscurity."
- **Password hashing** via bcrypt (cost factor 12), never stored or compared
  in plaintext.
- **Secure sessions** — NextAuth JWT sessions in signed, httpOnly cookies,
  8-hour expiry.
- **CSRF protection** — NextAuth issues and verifies a CSRF token on the
  credentials sign-in flow automatically.
- **Rate limiting** on login attempts and public submission endpoints
  (`src/lib/rateLimit.ts`) to blunt brute-force and spam.
- **Server-side validation** with Zod schemas on every write route —
  client-side checks are UX only and are never trusted.
- **File upload restrictions** (`src/lib/uploads.ts`): MIME type must be on
  an allowlist *and* match the file extension, size is capped
  (`MAX_UPLOAD_MB`), and files are written to disk under a randomly
  generated name — never the client-supplied filename.
- **No secrets in frontend code.** `OWNER_EMAIL` / `OWNER_PASSWORD` exist
  only in `.env` and are used once, at seed time, to create a hashed
  credential in the database — they're never read at request time and never
  shipped to the client. `NEXTAUTH_SECRET` is server-only.
- **Security headers** (`next.config.js`): `X-Frame-Options`,
  `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.

## Investigation ethics, enforced in the data model

- A `Hypothesis` has its own `status` (`UNVERIFIED` / `INVESTIGATING` /
  `SUPPORTED` / `DISPROVED`) *independent* of its publish `state` — a
  hypothesis can be published while still clearly labeled `UNVERIFIED`.
- Public pages always render confidence and verification status next to any
  claim; nothing is presented as fact without a `VERIFIED` state.
- Owner-authored content defaults to `INTERNAL` on creation — publishing is
  always a deliberate, separate action.
- Internal investigator `Note`s are a distinct model attachable to leads,
  hypotheses, or evidence, and are never returned by any public route.

## Deploying

1. Point `DATABASE_URL` at a managed Postgres instance and switch
   `provider = "postgresql"` in `prisma/schema.prisma`.
2. Set `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `OWNER_EMAIL`, `OWNER_PASSWORD` as
   platform environment variables (never in source).
3. Run `prisma migrate deploy` (or `db push` for simple setups) and
   `npm run db:seed` once against production to create the Owner account.
4. For multi-instance hosting, replace the in-memory rate limiter in
   `src/lib/rateLimit.ts` with a shared store (e.g. Redis/Upstash) behind
   the same function signature.
5. Point file uploads at object storage (S3-compatible) instead of the local
   `public/uploads` directory for anything beyond a single-instance deploy.
