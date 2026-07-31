# Lumina Learning

Turn **YouTube playlists** into structured **courses**: modules, lessons, progress, and AI-generated quizzes. Built with **React**, **Vite**, **TypeScript**, **Tailwind**, and **Supabase** (Auth, Postgres, Storage, Edge Functions).

## Features

- Sign in with Supabase Auth (email / magic link, depending on your project settings)
- Import a playlist URL; background job processes videos via **YouTube Data API** and structures the course with **OpenRouter**
- Dashboard, course catalog, course detail with syllabus, and **lesson player** with optional quiz side panel
- Row-level security (RLS) for user-scoped data
- Responsive layout (sidebar, search, import modals)

## Tech stack

| Area        | Choice |
|------------|--------|
| UI         | React 18, React Router, TanStack Query |
| Styling    | Tailwind CSS, shadcn/ui (Radix) |
| Backend    | Supabase (Postgres, Auth, Storage, Realtime) |
| Serverless | Supabase Edge Function `process-playlist` (Deno) |
| Tooling    | Vite, TypeScript, ESLint, Vitest, Playwright |

## Prerequisites

- **Node.js** 18+ (20+ recommended)
- A **Supabase** project (cloud or [local](https://supabase.com/docs/guides/cli))
- **YouTube Data API v3** key (playlist import)
- **OpenRouter** API key (course structure + quizzes)

## Quick start

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

| Variable | Purpose |
|----------|---------|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase **anon** public key (safe in the browser) |
| `VITE_SITE_URL` | Public site URL **without** trailing slash (SEO / Open Graph; defaults to `http://localhost:8080` at build time) |

### 3. Database & Storage

From the repo root, with the [Supabase CLI](https://supabase.com/docs/guides/cli) logged in and linked to your project:

```bash
# Push migrations to your remote project (or use supabase db reset for local)
supabase db push

# Optional: seed sample data (if you use seed.sql)
supabase db reset   # local only; applies migrations + seed
```

Migrations live in `supabase/migrations/`. Storage bucket policies are included there.

### 4. Edge Function: `process-playlist`

Deploy the function and set **secrets** (never commit these):

```bash
supabase functions deploy process-playlist
```

Required function secrets (Supabase Dashboard → **Edge Functions** → **Secrets**, or CLI):

| Secret | Purpose |
|--------|---------|
| `YOUTUBE_API_KEY` | YouTube Data API v3 |
| `OPENROUTER_API_KEY` | OpenRouter |
| `SUPABASE_URL` | Usually auto-provided when deployed |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (server-side only) |

Locally, you can use `supabase functions serve` with a `.env` file as described in the [Supabase docs](https://supabase.com/docs/guides/functions/secrets).

### 5. Run the app

```bash
npm run dev
```

Dev server defaults to **http://localhost:8080** (see `vite.config.ts`).  
In `supabase/config.toml`, `auth.site_url` is set to the same host for local auth redirects.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest (once) |
| `npm run test:watch` | Vitest watch mode |

End-to-end tests (Playwright), if configured:

```bash
npx playwright test
```

## Project layout

```
src/
  components/     # UI, layout (Sidebar, TopBar, modals, shadcn)
  contexts/       # AuthProvider
  pages/          # Routes: Index, Courses, Course, Lesson, Settings, Login, Processing
  lib/            # Supabase client & helpers
public/           # Static assets, web manifest, OG image
supabase/
  migrations/     # SQL schema, RLS, storage
  functions/
    process-playlist/   # Playlist → course pipeline
  seed/           # Optional seed data
```

## Main routes

| Path | Notes |
|------|--------|
| `/login` | Public |
| `/` | Dashboard (protected) |
| `/courses` | Course list |
| `/courses/:id` | Course detail |
| `/lesson/:id` | Lesson player |
| `/processing` | Import job status |
| `/settings` | User settings |

## Deploy on Vercel

This repo includes **`vercel.json`** so a Vite SPA deploys correctly (deep links like `/courses` rewrite to `index.html`).

1. Push the project to GitHub/GitLab/Bitbucket.
2. In [Vercel](https://vercel.com) → **Add New Project** → import the repo.
3. Framework is detected as **Vite**; build is **`npm run build`**, output **`dist`** (also set in `vercel.json`).
4. Add **Environment Variables** (Production / Preview as needed):

   | Name | Value |
   |------|--------|
   | `VITE_SUPABASE_URL` | Your Supabase project URL |
   | `VITE_SUPABASE_ANON_KEY` | Supabase anon key |
   | `VITE_SITE_URL` | *(Recommended for production)* Your canonical URL **without** trailing slash, e.g. `https://www.example.com`. If omitted on Vercel, the build uses `https://$VERCEL_URL` for Open Graph / canonical (fine for previews; use `VITE_SITE_URL` when you add a **custom domain**). |

5. **Supabase Auth** (required for OAuth / email links to return to your app):

   Open [Supabase Dashboard](https://supabase.com/dashboard) → your project → **Authentication** → **URL Configuration**:

   - **Site URL:** your deployed origin, e.g. `https://lumina-ai-ga2d.vercel.app` (no path)
   - **Redirect URLs:** add `https://<your-app>.vercel.app/**` and, for local dev, `http://localhost:8080/**`

   Set **`VITE_SITE_URL`** on Vercel to that same origin (no trailing slash) so OAuth and signup confirmation redirects match the allow list.

Edge Functions and DB stay on Supabase; only the static frontend is on Vercel.

## Production notes

- Set **`VITE_SITE_URL`** to your real domain before `npm run build` (or in Vercel env) so canonical and social (`og:*`, Twitter) meta tags are correct.
- Configure **Supabase Auth** redirect URLs for your production domain.
- Restrict CORS on the Edge Function if you move off the default `*` (see `process-playlist` CORS headers).

## License

Private / unlicensed unless you add a `LICENSE` file.
