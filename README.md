# ASTRAE — Your safety. Your voice. Your space.

ASTRAE is a calm, women-focused safety, support, and community web application built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **shadcn/ui (`base-nova`)**, **MongoDB Atlas (Mongoose)**, and **Motion**.

---

## Key Features

- **Editorial Landing Page (`/`):** Calm hero section, platform introduction, and editorial typography (`DM Sans` + `Instrument Serif`).
- **Threaded Community Forum (`/community`):**
  - Browse discussions across categories (`safety`, `wellness`, `career`, `relationships`, `general`).
  - Sort by **Popular**, **New**, or **Most Discussed** and search by topic.
  - Signed-in users can create new posts (`/community/submit`) with optional anonymity & image attachments, and reply to threads (`/community/post/[id]`).
  - Multi-user upvoting/downvoting, bookmarking/saving posts, and reporting posts or replies with custom reasons.
  - Persists posts, comments, votes, saved posts, and reports to **MongoDB Atlas**, auto-seeded on first load (`lib/seed.ts`).
- **Find Support & Appointment Booking (`/support`):**
  - Compact booking flow allowing users to schedule a `Video`, `Voice`, or `Chat` appointment with either a **Licensed Therapist** (5 seeded therapists) or an **ASTRAE Team Member** (5 seeded support workers), backed by MongoDB Atlas.
  - *(Includes permanent redirect from `/find-support` -> `/support`.)*
- **Emergency Helplines & Safety Resources (`/resources`):**
  - Verified 24/7 pan-India emergency helplines (`112`, `181`, `1091`, NCW `7827170170`, Cyber Crime `1930`, Tele-MANAS `14416`, Vandrevala Foundation, iCall TISS) with one-tap `tel:` links and immediate safety steps.
- **Staff & Therapist Desk (`/staff`):**
  - Dedicated portal for **Licensed Therapists** (`therapist`) and **ASTRAE Support Members** (`support_member`).
  - Accept (`pending` -> `confirmed`), complete (`completed`), or decline (`cancelled`) support appointments (with **All** vs **My Appointments** filter).
  - Support members can also moderate community reports; neither role can change user roles.
- **Admin Portal (`/admin`):**
  - Restricted to `admin` / `moderator` accounts.
  - Manage all appointments, moderate reported posts & replies (**Remove** or **Dismiss**), and manage user roles across two dedicated tabs (**Therapists & Support** and searchable **Members**).
- **Authentication & Privacy:**
  - Sign In / Create Account (`/login`) with `bcryptjs` password hashing and `httpOnly` JWT session cookies (`astrae_session`) via `jose`.
  - `/about` is hidden from navigation and redirects to `/community` once signed in.
  - Built-in **Quick Exit** button in the header (`https://www.google.com/search?q=weather`).

---

## Tech Stack

- **Framework:** Next.js `16.4.6` (App Router, Turbopack)
- **UI & Styling:** React `19.2.4`, Tailwind CSS v4 (`@tailwindcss/postcss`), `tw-animate-css`, `shadcn/ui` (`base-nova`), `@base-ui/react`, `lucide-react`, `motion`
- **Database & Auth:** MongoDB Atlas (`mongoose`), `bcryptjs`, `jose`
- **Analytics:** `@vercel/analytics` (production only)
- **Language:** TypeScript `5.7.3`
- **Package Manager:** `pnpm`

---

## Project Structure

```text
├── app/
│   ├── globals.css                 # Tailwind v4 theme tokens & mobile overflow-x rules
│   ├── layout.tsx                  # Root layout (DM Sans, Instrument Serif, Header/Footer, MotionProvider)
│   ├── template.tsx                # Page transition wrapper
│   ├── page.tsx                    # Home page (/)
│   ├── about/page.tsx              # About page (guests only; redirects signed-in users to /community)
│   ├── admin/page.tsx              # Admin portal (/admin)
│   ├── login/page.tsx              # Sign In / Create Account (/login)
│   ├── resources/page.tsx          # Emergency helplines & safety checklist (/resources)
│   ├── staff/page.tsx              # Therapist & ASTRAE Support Desk (/staff)
│   ├── support/page.tsx            # Appointment booking (/support)
│   ├── api/
│   │   ├── admin/route.ts          # Admin bookings, moderation, and role management API
│   │   ├── auth/                   # login, logout, register, me endpoints
│   │   ├── bookings/route.ts       # List, create, and cancel support appointments
│   │   ├── comments/route.ts       # Create replies (auth required)
│   │   ├── forum/route.ts          # Load posts, comments, aggregated votes, saved, reports
│   │   ├── health/route.ts         # MongoDB connection health check
│   │   ├── posts/route.ts          # Create posts (auth required)
│   │   ├── reports/route.ts        # Submit deduplicated post/reply reports
│   │   ├── saved/route.ts          # Toggle saved posts
│   │   ├── staff/route.ts          # Therapist & Support Desk API
│   │   └── votes/route.ts          # Upvote/downvote persistence
│   └── community/
│       ├── layout.tsx              # ForumProvider, toolbar, nav, side rail & dialogs
│       ├── page.tsx                # Main discussion feed (/community)
│       ├── submit/page.tsx         # Create post page (/community/submit)
│       └── post/[id]/page.tsx      # Thread detail & replies (/community/post/[id])
├── components/
│   ├── admin/                      # AdminDashboard (Appointments, Reports, Therapists & Support, Members)
│   ├── auth/                       # LoginForm
│   ├── community/                  # Forum UI, store, toolbar, cards, threads, dialogs
│   ├── home/                       # Hero, Introduction, ClosingCta
│   ├── motion/                     # MotionProvider & animation primitives
│   ├── staff/                      # StaffPortal (Therapist & Support Desk)
│   ├── support/                    # SupportBookingForm
│   ├── ui/                         # shadcn/ui primitives (button.tsx)
│   ├── editorial.tsx               # Editorial typography & badges
│   ├── page-intro.tsx              # PageIntro, Section, NumberedList
│   ├── site-footer.tsx             # Global footer
│   └── site-header.tsx             # Responsive header, role links, mobile drawer & Quick Exit
├── lib/
│   ├── auth.ts                     # Password hashing, JWT cookies, live DB role lookup
│   ├── community-data.ts           # Additional community circle/room data
│   ├── forum-data.ts               # Forum types, categories, sample posts & comments
│   ├── mongodb.ts                  # Cached Mongoose connection helper
│   ├── seed.ts                     # Auto-seeds sample forum data, 10 providers, and accounts
│   ├── site.ts                     # Navigation, Quick Exit URL, helplines, safety steps
│   └── utils.ts                    # cn() class-merging utility
├── models/
│   ├── Booking.ts                  # Support appointment schema
│   ├── Comment.ts                  # Threaded comment schema
│   ├── Interaction.ts              # VoteModel, SavedPostModel, ReportModel
│   ├── Post.ts                     # Community post schema
│   ├── Provider.ts                 # Therapists & ASTRAE Support Members directory
│   └── User.ts                     # User & role schema (member, support_member, therapist, admin)
├── public/                         # Static images & icons
├── components.json                 # shadcn/ui configuration
├── next.config.mjs                 # Redirects, security headers, allowedDevOrigins, TS/image config
├── package.json
├── pnpm-lock.yaml
└── tsconfig.json                   # Path alias: "@/*" -> "./*"
```

---

## Getting Started

### Prerequisites

- **Node.js:** v20+ (v22+ recommended)
- **Package Manager:** `pnpm`
- **Database:** MongoDB Atlas (or MongoDB connection string)

### Environment Variables (`.env.local`)

Create a `.env.local` file at the project root (never commit this file to Git):

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/sahara?retryWrites=true&w=majority
AUTH_SECRET=your-long-random-jwt-secret
```

### Installation & Local Development

```bash
# Install dependencies
pnpm install

# Start development server (http://localhost:3000)
pnpm dev

# Type-check manually
npx tsc --noEmit

# Build for production
pnpm run build

# Start production server
pnpm start
```

---

## Architecture & Deployment Notes

- **Vercel Deployment:** Add `MONGODB_URI` and `AUTH_SECRET` under **Vercel Project Settings -> Environment Variables**, and ensure MongoDB Atlas **Network Access** allows `0.0.0.0/0`.
- **Security Headers:** Configured in `next.config.mjs` (`X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy`).
- **Build Configuration:** `next.config.mjs` sets `typescript.ignoreBuildErrors: true` and `images.unoptimized: true`. Always run `npx tsc --noEmit` after edits.
