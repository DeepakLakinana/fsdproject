# CLAUDE.md

See [AGENTS.md](./AGENTS.md) for full project architecture, conventions, design tokens, and agent rules.

## Quick Reference

- **Stack:** Next.js `16.4.6` (App Router), React `19.2.4`, Tailwind CSS v4, `shadcn/ui` (`base-nova` + `@base-ui/react`), MongoDB Atlas (`mongoose`), `bcryptjs`, `jose`, `motion`, TypeScript `5.7.3`.
- **Root Layout:** `app/`, `components/`, `lib/`, `models/`, `public/` at repo root (no `src/` folder). Alias `@/*` -> `./*`.
- **Commands:** `pnpm install`, `pnpm dev`, `pnpm build`, `npx tsc --noEmit`.
- **Backend & State:** MongoDB Atlas via `lib/mongodb.ts` + Mongoose schemas in `models/`. Community forum state syncs via `/api/forum`, `/api/posts`, `/api/comments`, `/api/votes`, `/api/saved`, and `/api/reports`; bookings sync via `/api/bookings`, `/api/staff`, and `/api/admin`.
- **Safety:** Preserve Quick Exit (`lib/site.ts`), anonymous posting, emergency disclaimers on `/support` & `/resources`, and strict RBAC between `/staff` and `/admin`.
