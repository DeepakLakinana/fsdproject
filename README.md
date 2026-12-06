# ASTRAE — Your safety. Your voice. Your space.

ASTRAE is a calm, women-focused safety, support, and community platform built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, and **shadcn/ui (`base-nova`)**.

---

## Key Features

- **Editorial Landing Page (`/`):** Hero section, platform introduction, and calm editorial typography (`DM Sans` + `Instrument Serif`).
- **Threaded Community Forum (`/community`):**
  - Browse discussions across categories (`safety`, `wellness`, `career`, `relationships`, `general`).
  - Sort by **Popular**, **New**, or **Most Discussed** and search by topic.
  - Create new posts (`/community/submit`) with optional anonymity and image attachments.
  - View threaded replies (`/community/post/[id]`), upvote/downvote posts & comments, bookmark/save posts, and report content.
  - Persists posts, comments, votes, saved posts, and reports to MongoDB Atlas (with local profile preference in `astrae.community.profile.v1`), seeded with sample discussions (`lib/forum-data.ts`).
- **Find Support (`/support`):** Emergency notice banner, four support pathways, and a gentle step-by-step safety planning guide. *(Includes permanent redirect from `/find-support` -> `/support`.)*
- **Resources (`/resources`):** Curated library of guides, checklists, essays, conversations, and digital safety articles.
- **About (`/about`):** Mission statement and platform commitments.
- **Quick Exit:** Built-in quick-exit URL (`https://www.google.com/search?q=weather`) defined in `lib/site.ts`.

---

## Tech Stack

- **Framework:** Next.js `16.4.6` (App Router)
- **UI & Styling:** React `19.2.4`, Tailwind CSS v4 (`@tailwindcss/postcss`), `tw-animate-css`, `shadcn/ui` (`base-nova` style), `@base-ui/react`, `lucide-react`
- **Animation:** `motion` (`components/motion/motion-provider.tsx`, `components/motion/primitives.tsx`)
- **Analytics:** `@vercel/analytics` (production only)
- **Language:** TypeScript `5.7.3`
- **Package Manager:** `pnpm`

---

## Project Structure

```text
├── app/
│   ├── globals.css                 # Tailwind v4 theme tokens & CSS variables
│   ├── layout.tsx                  # Root layout (DM Sans, Instrument Serif, Header/Footer, MotionProvider)
│   ├── template.tsx                # Page transition wrapper
│   ├── page.tsx                    # Home page (/)
│   ├── about/page.tsx              # About page (/about)
│   ├── resources/page.tsx          # Resources library (/resources)
│   ├── support/page.tsx            # Find Support & safety planning (/support)
│   └── community/
│       ├── layout.tsx              # ForumProvider, toolbar, nav, side rail & dialogs
│       ├── page.tsx                # Main discussion feed (/community)
│       ├── submit/page.tsx         # Create post page (/community/submit)
│       └── post/[id]/page.tsx      # Thread detail & replies (/community/post/[id])
├── components/
│   ├── community/                  # Forum UI, store, toolbar, cards, threads, dialogs
│   ├── home/                       # Hero, Introduction, ClosingCta
│   ├── motion/                     # MotionProvider & animation primitives (Reveal, MaskedLines)
│   ├── ui/                         # shadcn/ui primitives (button.tsx)
│   ├── editorial.tsx               # Editorial badges/tags (SampleTag)
│   ├── page-intro.tsx              # PageIntro, Section, NumberedList
│   ├── site-footer.tsx             # Global footer
│   └── site-header.tsx             # Global navigation header + Quick Exit
├── lib/
│   ├── community-data.ts           # Additional community circle/room data
│   ├── forum-data.ts               # Forum types, categories, sample posts & comments
│   ├── site.ts                     # Navigation items, Quick Exit URL, support pathways, resources
│   └── utils.ts                    # cn() class-merging utility
├── public/
│   └── images/                     # Static editorial photography & icons
├── components.json                 # shadcn/ui configuration
├── next.config.mjs                 # Redirects, security headers, image & TS settings
├── package.json
├── pnpm-lock.yaml
└── tsconfig.json                   # Path alias: "@/*" -> "./*"
```

---

## Getting Started

### Prerequisites

- **Node.js:** v20+ (v22+ recommended)
- **Package Manager:** `pnpm`

### Installation & Local Development

```bash
# Install dependencies
pnpm install

# Start development server (http://localhost:3000)
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

---

## Current Architecture Notes

- **No Backend / Database Yet:** All community posts, comments, votes, saved items, reports, and user profile state currently live in browser `localStorage` via `ForumProvider` (`components/community/forum-store.tsx`). There is no authentication or server-side database configured yet.
- **Security Headers:** Configured in `next.config.mjs` (`X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy`).
- **Build Configuration:** `next.config.mjs` currently sets `typescript.ignoreBuildErrors: true` and `images.unoptimized: true`. Run `npx tsc --noEmit` separately if you want strict type-checking before committing.
