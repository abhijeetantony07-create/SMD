# HabitFlow

HabitFlow is a modern personal habit intelligence web app that lets people log cigarettes, water intake, gym sessions, to-dos, and "happy me" moments in one dashboard. It ships with Supabase authentication, personalized onboarding, interactive charts, and responsive UI built with Vite + React + Tailwind.

## ✨ Features

- **Authentication** – email or mobile + password login, signup, and forgot-password powered by Supabase Auth.
- **Secure profiles** – each user has a Supabase `profiles` record with onboarding state and metadata.
- **Five trackers** – cigarettes, water, gym, to-dos, and happy moments with modal-based forms and CRUD actions.
- **Timeline + dashboard** – daily summaries, quick actions, and combined timeline of everything logged today.
- **Analytics** – interactive charts (Recharts) covering cigarette reduction, hydration, gym consistency, productivity, and mood.
- **History view** – date-range selector with presets (7/14/30/90 days) and aggregated insights.
- **Responsive UI** – Tailwind-based design optimized for desktop and mobile with accessible components.

## 🧱 Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **Auth + Database:** Supabase (Postgres + Row Level Security)
- **Data Viz:** Recharts
- **Forms & UX:** React Hook Form, Zod validation, React Router, React Hot Toast

## 🚀 Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment variables** – create a `.env` file in the project root:
   ```bash
   VITE_SUPABASE_URL=your-supabase-project-url
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

3. **Supabase setup** – run the SQL below inside your Supabase project (SQL editor) to create all required tables:

   ```sql
   -- profiles table mirrors auth.users rows
   create table if not exists public.profiles (
     id uuid primary key references auth.users on delete cascade,
     full_name text,
     email text not null unique,
     phone text unique,
     onboarding_complete boolean default false,
     created_at timestamptz default now()
   );

   create table if not exists public.cigarette_logs (
     id uuid primary key default gen_random_uuid(),
     user_id uuid references auth.users on delete cascade,
     timestamp timestamptz not null,
     count int not null default 1,
     comment text,
     created_at timestamptz default now()
   );

   create table if not exists public.water_logs (
     id uuid primary key default gen_random_uuid(),
     user_id uuid references auth.users on delete cascade,
     timestamp timestamptz not null,
     amount_ml int not null,
     comment text,
     created_at timestamptz default now()
   );

   create table if not exists public.gym_logs (
     id uuid primary key default gen_random_uuid(),
     user_id uuid references auth.users on delete cascade,
     timestamp timestamptz not null,
     duration_minutes int not null,
     activity_type text not null,
     comment text,
     created_at timestamptz default now()
   );

   create table if not exists public.todos (
     id uuid primary key default gen_random_uuid(),
     user_id uuid references auth.users on delete cascade,
     title text not null,
     is_completed boolean default false,
     created_at timestamptz default now(),
     completed_at timestamptz
   );

   create table if not exists public.happy_me_logs (
     id uuid primary key default gen_random_uuid(),
     user_id uuid references auth.users on delete cascade,
     timestamp timestamptz not null,
     activity_title text not null,
     mood_rating int check (mood_rating between 1 and 5),
     comment text,
     created_at timestamptz default now()
   );

   -- enable Row Level Security
   alter table public.profiles enable row level security;
   alter table public.cigarette_logs enable row level security;
   alter table public.water_logs enable row level security;
   alter table public.gym_logs enable row level security;
   alter table public.todos enable row level security;
   alter table public.happy_me_logs enable row level security;

   -- policies so users only see their own data
   create policy "Users access their profile" on public.profiles
     for all using (auth.uid() = id) with check (auth.uid() = id);

   create policy "Users manage own cigarette logs" on public.cigarette_logs
     for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

   create policy "Users manage own water logs" on public.water_logs
     for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

   create policy "Users manage own gym logs" on public.gym_logs
     for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

   create policy "Users manage own todos" on public.todos
     for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

   create policy "Users manage own happy logs" on public.happy_me_logs
     for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
   ```

4. **Run locally**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:5173` and sign up with email + mobile. Use the onboarding flow to unlock the dashboard.

5. **Build for production**
   ```bash
   npm run build && npm run preview
   ```

## 🌐 Deployment Notes

- Deploy the Vite app to any static host (Netlify, Vercel, Render static sites, Cloudflare Pages). Set the same environment variables in the hosting provider so the Supabase client can connect.
- Supabase handles hosting for the Postgres database + authentication. Ensure the `Site URL` in Supabase Authentication settings matches your deployed domain for password reset redirects.

## 🔐 Test Accounts

Once Supabase is configured, create a test account through the live signup form (email/mobile + password). If you need seeded demo data, you can insert sample rows via Supabase SQL or the table editor.

## 🧪 Scripts

| Command          | Description                     |
| ---------------- | -------------------------------- |
| `npm run dev`    | Start local dev server           |
| `npm run build`  | Production build (Vite)          |
| `npm run preview`| Preview production build locally |
| `npm run lint`   | Run ESLint                       |

## 📦 Repository Structure

```
src/
  components/        # UI primitives, dashboards, forms
  context/           # Supabase auth provider
  hooks/             # Tracker data aggregation hook
  lib/               # Supabase client
  pages/             # Route views (auth, dashboard, history)
  services/          # CRUD helpers for Supabase tables
  types/             # Shared TypeScript types
  utils/             # Date helpers
```

## ⚠️ Limitations

This repository ships the full frontend + Supabase integration, but deploying to a live URL requires:
- A Supabase project (URL + anon key)
- Static hosting provider to serve the built assets

Follow the deployment notes above to publish HabitFlow publicly.
