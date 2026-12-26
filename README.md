# Metallum 8.0

Official website for **Metallum 8.0**, the Annual Technical Fest of the Department of Metallurgy and Materials Engineering, IIEST Shibpur.

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict)
- **Styling:** Tailwind CSS 4 with shared Dark/Light theme tokens (`app/globals.css`) and a zero-dependency UI kit (`components/ui/`)
- **3D & Motion:** Three.js (interactive particle stage with WebGL/reduced-motion/low-bandwidth fallbacks) and Lenis smooth scrolling
- **Auth & Database:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`) with Google OAuth, `getClaims()` server verification, Row Level Security, and private Storage (`work-proofs`)

## Routes

### Public
- `/` — Interactive stage hub with slide-in section panels (`About`, `Events`, `Sponsors`, `Team`, `Accommodation`)
- `/about` — Event overview, highlights, and FAQs
- `/events` and `/events/[slug]` — Event catalog, detail pages, and registration
- `/merch` — Official merchandise showcase
- `/sponsors` — Current and past sponsors plus sponsorship brochure link
- `/team` — Organising team directory
- `/accommodation` — Campus stay details and request form
- `/privacy` — Privacy policy

### Authenticated & Internal
- `/profile` — Participant profile, event registrations, and accommodation status
- `/workspace` — Role-scoped team portal (work timer, proof uploads, tasks, review queue, presence board, notifications)
- `/admin-login` — Two-layer admin sign-in (Google account + passcode)
- `/admin` — Admin Control Panel (overview, events & CMS, registrations, team & departments, system health)

## Project Structure

- `app/` — App Router pages, Server Actions (`app/actions/`), and API routes (`app/api/`)
- `components/` — Shared UI (`ui/`), stage hub (`home/`), 3D scene (`scene/`), events, admin, and workspace components
- `content/` — Static copy and fallback data (`site.ts`, `events.ts`, `merch.ts`, `sponsors.ts`, `team.ts`, `social.ts`, `admin.ts`, `workspace.ts`)
- `lib/` — Supabase clients, validation, auth/session helpers, caching, file inspection, and notifications
- `supabase/` — Canonical idempotent database schema (`supabase/schema.sql`)

## Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your values:
   - `NEXT_PUBLIC_SITE_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY`
   - `ADMIN_EMAILS`
   - `ADMIN_PASSCODE`
   - `ADMIN_SESSION_SECRET`
   - `GMAIL_RELAY_URL` *(optional)*
   - `GMAIL_RELAY_SECRET` *(optional)*
3. Set up the database by running `supabase/schema.sql` in the Supabase SQL Editor (and ensure a private Storage bucket named `work-proofs` exists for team work uploads).
4. Start the dev server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000`.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Notes

- All secret keys stay strictly server-side; never commit `.env.local`.
- Unconfirmed event dates, fees, prizes, and contacts remain `TBA` until updated in `/admin` or `content/`.
