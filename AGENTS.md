# AGENTS.md

Instructions and repository context for AI coding agents working in this codebase.

---

## Project Overview

**ASTRAE** is a women's safety, support, and community web application built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **shadcn/ui (`base-nova`)**, **MongoDB Atlas (Mongoose)**, and **Motion**.

---

## Commands

```bash
pnpm install        # Install dependencies
pnpm dev            # Run Next.js dev server on http://localhost:3000
pnpm build          # Production build
pnpm start          # Start production server
npx tsc --noEmit    # Type-check manually (next.config.mjs ignores TS build errors)
```

---

## Directory & Routing Conventions

- **No `src/` directory:** Source files live directly at the repository root (`app/`, `components/`, `lib/`, `models/`, `public/`).
- **Path Alias:** `@/*` maps to `./*` (defined in `tsconfig.json`).
- **App Router Pages (`app/`):**
  - `/` -> `app/page.tsx`
  - `/community` -> `app/community/page.tsx` (wrapped by `app/community/layout.tsx`)
  - `/community/submit` -> `app/community/submit/page.tsx`
  - `/community/post/[id]` -> `app/community/post/[id]/page.tsx`
  - `/support` -> `app/support/page.tsx` (`/find-support` permanently redirects here via `next.config.mjs`)
  - `/resources` -> `app/resources/page.tsx` (emergency helplines & safety steps)
  - `/about` -> `app/about/page.tsx` (guests only; redirects signed-in users to `/community`)
  - `/login` -> `app/login/page.tsx`
  - `/staff` -> `app/staff/page.tsx` (Therapist & ASTRAE Support Desk; no role-changing access)
  - `/admin` -> `app/admin/page.tsx` (Admin Portal: Appointments, Reports, Therapists & Support, Members)

---

## Architecture & State Management

- **Database & Models (`lib/mongodb.ts`, `models/`):**
  - Connects to **MongoDB Atlas** via Mongoose (`MONGODB_URI` in `.env.local`).
  - Models: `User` (`models/User.ts`), `Post` (`models/Post.ts`), `Comment` (`models/Comment.ts`), `Booking` (`models/Booking.ts`), `Provider` (`models/Provider.ts`), and `Vote`, `SavedPost`, `Report` (`models/Interaction.ts`).
  - Auto-seeds sample discussions, 5 therapists, 5 ASTRAE support members, and role accounts via `lib/seed.ts`.
- **Authentication & RBAC (`lib/auth.ts`, `app/api/auth/*`):**
  - Passwords hashed with `bcryptjs`; JWT session cookies (`astrae_session`) signed with `jose` (`AUTH_SECRET` in `.env.local`).
  - `getCurrentUser()` checks live user `role` in MongoDB so admin role updates apply immediately.
  - Roles: `'member' | 'support_member' | 'therapist' | 'moderator' | 'admin'`. Only `admin` may change user roles (`/api/admin`).
  - Creating posts (`POST /api/posts`) and comments (`POST /api/comments`) requires authentication (`401` otherwise).
- **Forum Store (`components/community/forum-store.tsx`):**
  - `ForumProvider` wraps all `/community/*` routes in `app/community/layout.tsx`.
  - Loads posts, comments, multi-user aggregated vote counts, saved items, and reports from `GET /api/forum` and persists mutations via `/api/posts`, `/api/comments`, `/api/votes`, `/api/saved`, and `/api/reports`.

---

## Design System & Styling (`app/globals.css`)

- **Fonts:** `DM Sans` (`--font-dm-sans` / `font-sans`) and `Instrument Serif` (`--font-instrument-serif` / `font-serif`), loaded in `app/layout.tsx`.
- **Theme Colors (Tailwind v4 `@theme inline`):**
  - `ivory`: `#faf7f2` (primary background)
  - `plum`: `#43243a` (primary text & primary accent)
  - `plum-deep`: `#2e1828`
  - `rose`: `#d8a6b1` (soft highlight / emergency banner)
  - `lavender`: `#eae3ef` (secondary surface)
- **UI Primitives:** `shadcn/ui` configured with `base-nova` style and `@base-ui/react` (`components.json`). Add new UI components to `components/ui/`.
- **Animations:** Use `Reveal` and `MaskedLines` from `components/motion/primitives.tsx` inside `<MotionProvider>`.

---

## Gotchas & Rules for Agents

1. **Preserve Privacy & Safety UX:** Never remove the Quick Exit mechanism (`QUICK_EXIT_URL` in `lib/site.ts`), anonymous posting option, or emergency disclaimer ("ASTRAE is not an emergency service").
2. **Role Boundaries:** Support members and therapists (`/staff`, `/api/staff`) must **never** be given access to change user roles; role management stays strictly `admin`-only in `/admin` and `/api/admin`.
3. **`next.config.mjs` Settings:** `typescript.ignoreBuildErrors` and `images.unoptimized` are `true`. Always run `npx tsc --noEmit` after TypeScript edits so type errors don't hide behind `pnpm build`.
4. **Suspense Boundaries:** Components under `/community` using `useSearchParams()` must remain wrapped in `<Suspense>` (as done in `app/community/page.tsx` and `app/community/layout.tsx`).
5. **Mobile Inputs & Overflow:** Keep `overflow-x: clip` on `html, body` and `text-base sm:text-sm` on mobile form inputs to prevent iOS/Android auto-zoom.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
