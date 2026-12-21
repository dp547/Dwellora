# DWELLORA — AI-Powered Real Estate Co-Buying Platform

**Tagline:** *Buy Together. Own Together.*  
**Pilot Location:** India (OMR, Sholinganallur, Velachery, Porur, Tambaram, Medavakkam, Pallikaranai, Central Bengaluru, Mumbai, Pune & more)

---

## Overview

DWELLORA is a full-stack real estate co-buying technology platform designed for India. It enables compatible individuals, friends, and families to combine financial visibility, model joint affordability in Indian Rupees (INR), form private co-buying groups, calculate proposed ownership shares, track legal readiness checklists, and plan structured exit options.

> **Important Platform Governance Rule**  
> DWELLORA is strictly a technology platform that facilitates co-buying coordination. DWELLORA **does not** purchase properties, collect or pool investment funds, underwrite or guarantee home loans, promise financial returns, or guarantee property resale. All ownership, financing, legal documentation, and Sub-Registrar registrations must be completed directly through independent licensed professionals and regulated institutions.

---

## Technology Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Shadcn/UI primitives, Lucide React icons, Recharts, Framer Motion
- **Backend:** Next.js Server-Side Route Handlers (`/api/*`), Zod validation, sliding-window rate limiting
- **Database & Auth:** Supabase (PostgreSQL, Supabase Authentication, Supabase Storage, Row-Level Security)
- **State & Forms:** React Hook Form, TanStack Query, Context-backed Demo Mode fallback
- **Testing:** Vitest unit & API integration tests

---

## Application Modules & Routes

### Public Routes
- `/` — Landing Page (Hero, How It Works, Benefits, Featured Demo Properties, Demo Metrics, Sample Testimonials, FAQ, Footer)
- `/how-it-works` — Step-by-step co-buying workflow
- `/explore-properties` — Search & filter Bengaluru, Mumbai, Pune & more demo listings by locality, budget, type, bedrooms, and price sort
- `/properties/[id]` — Property detail view, verification status badge, amenities, nearby facilities, interactive EMI split preview, and optional Google Maps embed
- `/about` — Mission & platform boundaries
- `/faq` — Frequently asked questions
- `/login`, `/register`, `/forgot-password`, `/reset-password` — Complete auth flow

### Authenticated Workspace Routes
- `/onboarding` & `/profile` — Personal, Private Financial (INR), and Co-Buying Preference setup
- `/dashboard` — Personalized workspace summary, active groups, top matches, and saved properties
- `/find-co-buyers` — Transparent deterministic 0–100% compatibility scoring across 7 weighted criteria, connect/save/block/report
- `/connections` — Manage incoming, outgoing, accepted, and saved co-buyer connections
- `/groups` & `/groups/create` — Create private co-buying groups & accept/reject invitations
- `/groups/[id]` — Group hub: combined annual income, declared contributions, funding gap, readiness progress, and private group messaging
- `/groups/[id]/members` — Authorized member list, invitations, member removal, and creator settings
- `/groups/[id]/finances` — Group Financial Dashboard with Recharts visualizations and contribution tracking (`planned`, `pending`, `verified_paid`)
- `/groups/[id]/ownership` — Contribution-based & custom agreed ownership share modeling
- `/groups/[id]/documents` — 15-item Legal Readiness Checklist, downloadable `.txt` checklist, and role-restricted document vault
- `/groups/[id]/exit` — Exit & Ownership Transfer Request management
- `/calculator` — Standalone Property Affordability, Reducing-Balance EMI, and Ownership Share Calculators
- `/saved-properties` — Saved property shortlist
- `/notifications` — In-app notification center
- `/settings` — Personal JSON data export & account deletion

### Admin Routes (`role = 'admin'`)
- `/admin` — Overview KPIs, Audit Log, FAQ management
- `/admin/users` — Registered user management & suspension controls
- `/admin/properties` — Property verification workflow (`unverified`, `verification_pending`, `verified`)
- `/admin/groups` — Platform group monitor
- `/admin/reports` — Moderation queue for reported profiles and listings

---

## Local Development Setup

### 1. Prerequisites
- **Node.js 18.18+ or 20+ LTS** and **npm**
- (Optional) A **Supabase** project for live PostgreSQL & Authentication

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

When `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are omitted (or `NEXT_PUBLIC_DEMO_MODE=true`), DWELLORA automatically runs in **clearly marked Demo Mode** with 15 Bengaluru, Mumbai, Pune & more demo profiles, 10 demo properties, and 5 demo co-buying groups persisted in browser storage.

### 4. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 5. Run Typecheck, Lint, Build, and Tests
```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

---

## Supabase Database & Storage Setup

To connect a live PostgreSQL database and Supabase Auth:

1. Create a new project in [Supabase](https://supabase.com/dashboard).
2. Open the **SQL Editor** and run the migration scripts in order:
   - [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) — Creates all 22 normalized tables, foreign keys, indexes, `updated_at` triggers, and `auth.users` sync trigger.
   - [`supabase/migrations/002_rls_policies.sql`](supabase/migrations/002_rls_policies.sql) — Enables Row-Level Security (RLS) across all 22 tables and creates storage buckets (`documents`, `avatars`, `property-images`).
   - [`supabase/migrations/003_seed_data.sql`](supabase/migrations/003_seed_data.sql) — *(Optional)* Seeds 15 demo users, 10 Bengaluru, Mumbai, Pune & more demo properties, and 5 sample co-buying groups.
3. In **Project Settings → API**, copy your Project URL and `anon` public key into `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   NEXT_PUBLIC_DEMO_MODE=false
   ```
4. *(Optional)* Enable **Google OAuth** under **Authentication → Providers → Google** and set `NEXT_PUBLIC_ENABLE_GOOGLE_AUTH=true`.
5. *(Optional)* Add `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` to enable interactive Google Maps embeds on property detail pages.

---

## Deployment (Vercel + Supabase)

1. Push the repository to GitHub/GitLab.
2. Import the repository into **Vercel**.
3. Set the environment variables from `.env.example` in Vercel Project Settings (keep `SUPABASE_SERVICE_ROLE_KEY` server-only).
4. Set `NEXT_PUBLIC_APP_URL` to your production domain and add it to Supabase **Authentication → URL Configuration → Redirect URLs**.
5. Deploy!
