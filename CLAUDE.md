# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the dev server (Turbopack) at http://localhost:3000
- `npm run build` — production build
- `npm run start` — run the production build
- `npm run lint` — run ESLint (flat config via `eslint.config.mjs`)
- `npx prisma generate` — regenerate the Prisma client after any `prisma/schema.prisma` change (output goes to `lib/generated/prisma`, gitignored)
- `npx prisma migrate dev` — create/apply a migration against `DATABASE_URL` and run the seed
- `npx prisma db seed` — re-run just the seed (`prisma/seed.ts`, invoked via `tsx`) — creates one `ADMIN` user if none exists (`SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD`/`SEED_ADMIN_NAME` env vars override the defaults)
- `npx prisma studio` — browse the database

There is no test runner configured yet.

Requires `.env` with `DATABASE_URL` (Neon Postgres), `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `HEALTH_DATA_ENCRYPTION_KEY` — see `.env.example`.

## Architecture

Pharmacy inventory + patient management app: customers, medicine inventory, sales, and clinical records ("Health Hub": vitals, CBC, malaria, Widal). Next.js 16 App Router, TypeScript, Tailwind v4, Prisma 7 (driver adapters, no Rust engine) against Neon Postgres, Better Auth for staff login.

**Auth & roles** — three staff roles: `ADMIN`, `PHARMACIST`, `CASHIER` (`Role` enum in `prisma/schema.prisma`, stored as a Better Auth `additionalFields` column on `User`). No public sign-up; staff accounts are created by an Admin via `/admin/users`. Two layers of enforcement:
- `proxy.ts` (Next 16's renamed `middleware.ts`) does a cheap cookie-presence check only, redirecting anonymous requests to `/login`.
- `lib/session.ts`'s `requireUser(allowedRoles?)` does the real check (DB-verified session + `isActive` + role) and is called at the top of every protected page/layout/Server Action. Clinical Records routes are gated to `[Role.ADMIN, Role.PHARMACIST]`; Sales/Customers/Inventory allow any authenticated staff; `/admin/**` requires `Role.ADMIN`.

**Data layer** — `lib/prisma.ts` is the Prisma client singleton, wired to Neon's serverless driver via `@prisma/adapter-neon` (needs `ws` for the WebSocket constructor in Node). Generated client output lives at `lib/generated/prisma` (gitignored, regenerate after schema changes — don't hand-edit).

**Schema shape** (`prisma/schema.prisma`):
- `User`/`Session`/`Account`/`Verification` — Better Auth's required tables (don't hand-edit the shape; if it needs to change, edit `lib/auth.ts` and re-run `npx @better-auth/cli generate` to keep them in sync, then reconcile).
- `Customer` — `mobileNumber` is indexed but **not unique** (households share phones); duplicate mobile numbers get a soft warning at creation (`app/(dashboard)/customers/actions.ts`), not a hard block.
- `Medicine` — inventory master with `stockQuantity`/`reorderLevel`; `isActive` soft-discontinues rather than deleting (preserves FK integrity for historical sales).
- `Purchase` (header) + `PurchaseItem` (lines) — a sale can have multiple items. `PurchaseItem` snapshots `medicineNameSnapshot`/`unitPriceSnapshot` at sale time so later renames/price changes never rewrite historical receipts. `createPurchase` (`app/(dashboard)/sales/actions.ts`) wraps the insert and the `Medicine.stockQuantity` decrement in one `prisma.$transaction`, and blocks the sale if it would take stock negative.
- `HealthRecord` (encounter, **append-only** — no edit/delete UI, corrections are new encounters) + optional 1:1 children `CBCResult`, `MalariaTest`, `WidalTest`. Malaria result and Widal titres are Postgres enums (dropdown-enforced in the UI, no free text) so they stay plain/queryable; individual lab *values* (hemoglobin, WBC, platelets, parasite density) and free-text notes are encrypted instead — see below. `bpAlert` is a boolean computed and stored at write time via `lib/bp.ts`'s `isHighBP()` (>140/90), so list views can flag at-risk patients without decrypting anything.

**Encryption** — `lib/crypto.ts` (`encryptField`/`decryptField`) does AES-256-GCM using `HEALTH_DATA_ENCRYPTION_KEY` (32-byte, base64, env var). Only lab values and notes are encrypted; decryption only ever happens in server-side code (e.g. the read-only health record detail page), never shipped to the client as ciphertext-to-decrypt-in-browser.

**Route structure** — App Router route groups: `app/(auth)/login` (public), `app/(dashboard)/**` (everything else, gated by the `(dashboard)/layout.tsx` calling `requireUser()`). Route groups don't add URL segments, so `(dashboard)/page.tsx` owns `/` directly — there's no separate marketing page since `proxy.ts` already bounces anonymous visitors of `/` to `/login`. Each entity module follows the same pattern: `page.tsx` (list), `new/page.tsx`, `[id]/page.tsx` or `[id]/edit/page.tsx`, and a colocated `actions.ts` with `"use server"` Server Actions.

**Forms** — two deliberate patterns depending on complexity:
- Simple CRUD (Customer, Medicine, Health Record, Staff): native `<form action={formAction}>` + React's `useActionState`, FormData parsed server-side with a zod schema from `lib/validations/*`. Errors come back as part of the action's return state, not client-side validation.
- Dynamic multi-row forms (Sales — variable line items with live-computed totals): react-hook-form (`useFieldArray`) on the client, calling the Server Action directly as an async function (not via `action=`) since the payload is a structured object rather than flat FormData.

**Shared UI** — `components/ui/` has plain Tailwind primitives (`Button`, `Input`, `Select`, `Table`/`Thead`/`Tbody`/`Tr`/`Th`/`Td`) — no component library dependency. Domain-specific display components (`bp-alert-badge`, `malaria-result-badge`, `widal-titre-select`) live directly under `components/`.
