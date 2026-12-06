# CLAUDE.md

See [AGENTS.md](./AGENTS.md) for full project architecture, conventions, design tokens, and agent rules.

## Quick Reference

- **Stack:** Next.js `16.4.6` (App Router), React `19.2.4`, Tailwind CSS v4, `shadcn/ui` (`base-nova` + `@base-ui/react`), `motion`, TypeScript `5.7.3`.
- **Root Layout:** `app/`, `components/`, `lib/`, `public/` at repo root (no `src/` folder). Alias `@/*` -> `./*`.
- **Commands:** `pnpm install`, `pnpm dev`, `pnpm build`, `npx tsc --noEmit`.
- **State:** Community forum state is currently client-side (`components/community/forum-store.tsx` + `localStorage`), seeded from `lib/forum-data.ts`.
- **Safety:** Preserve Quick Exit (`lib/site.ts`), anonymous posting, and emergency disclaimers on `/support`.
