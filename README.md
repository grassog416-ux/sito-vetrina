# PG Custom Lab – Auto Services

Showcase website ("sito vetrina") and private gallery/settings admin dashboard for **PG Custom Lab – Auto Services** (car wrapping, verniciatura, vetri oscurati, fari oscurati).

## Tech Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, React Router
- **Backend / Database / Auth / Storage**: Supabase (PostgreSQL + Supabase Auth + Supabase Storage)
- **Hosting**: Vercel

## Setup Instructions

### 1. Create the Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open the **SQL Editor** in your Supabase dashboard, paste the contents of `supabase/schema.sql`, and run it. This creates:
   - `public.gallery_items` and `public.site_settings` tables
   - Row Level Security (RLS) policies
   - The public `gallery` storage bucket and authenticated upload/delete policies

### 2. Create the Admin User

1. In Supabase, navigate to **Authentication → Providers → Email**.
2. Disable **Enable Sign Ups** (or restrict sign-ups in **Authentication → Settings**) so public registration is disabled.
3. Navigate to **Authentication → Users**, click **Add user → Create new user**, and create the owner's email and password.

### 3. Configure Environment Variables

Copy `.env.example` to `.env` for local development and fill in your Supabase project credentials (found under **Project Settings → API**):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

> **Note:** Never place the `service_role` key in frontend environment variables.

### 4. Deploy to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket and import it into [Vercel](https://vercel.com).
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Project Settings → Environment Variables**.
3. Deploy. `vercel.json` is preconfigured for SPA routing (`/admin`, `/admin/login`).
