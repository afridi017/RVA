# RVA — restored portfolio

A faithful restoration of a captured production portfolio site. The site is
served **as captured** (pre-built production output); nothing about the
design, layout, or content was redesigned.

## Layout

| Path | What it is |
| --- | --- |
| `site/` | The captured site, served as-is: `index.html` + `assets/` (JS/CSS chunks) + `uploads/` + root images. Browser paths stay absolute (`/assets/...`, `/uploads/...`, `/Photo.webp`) exactly as captured. |
| `api/comment.js` | Serverless endpoint `POST /api/comment` — guestbook inserts into **your** Supabase `portfolio_comments` table. |
| `server.js` | Zero-dependency local server (serves `site/` + SPA fallback + `/api/comment`). |
| `scripts/verify.js` | Test step: verifies every referenced asset exists and every chunk parses (`npm test`). |
| `scripts/build.js` | Build step: runs verification, then materializes `dist/` from `site/` for Vercel (`npm run build`). `dist/` is gitignored build output. |
| `supabase/schema.sql` | One-time SQL for your own Supabase project (tables, RLS, storage buckets, realtime). |
| `archive/reference/` | Original capture evidence (asset report, full-page screenshot, rendered HTML snapshot). Never deployed. |
| `archive/third-party-capture/` | Captured Google Translate third-party resources. Never deployed. |
| `.env.example` | Required server environment variables. |
| `vercel.json` | Vercel config: `buildCommand`/`outputDirectory` + SPA fallback that never intercepts `/api/*`, `/assets/*`, `/uploads/*`, or file requests. |

## Restored chunks

These five lazy chunks were missing from the capture and were restored
byte-for-byte from the public deployment
(`https://ekawahyu-portofolio.vercel.app/assets/`). They now live in
`site/assets/` alongside the originally captured chunks:

- `JNRUI2XI.js` — project detail page (`/project/:slug`)
- `Bh7H9k9c.js` — 404 page
- `C1ldcDGK.js` — admin login (`/login`)
- `CqrAZGWK.js` — admin dashboard (`/dashboard/*`)
- `CPhTRUVQ.js` — preloader component (present for completeness; the entry
  bundle loads it but never renders it, so it stays inactive exactly as in
  the original build)

## Backend configuration (your own Supabase)

The captured bundles contain the **reference owner's** Supabase URL and
publishable key baked in at build time. To point the site at your own
project you must rebuild/replace those bundles (source is not part of this
capture) — until then, the site reads content from the reference project.

What you can configure today without touching captured files:

1. Run `supabase/schema.sql` in **your** Supabase project (SQL Editor).
2. Create an admin user (Authentication → Users), then insert a matching
   row: `insert into public.profiles (id, role) values ('<auth-user-uuid>', 'admin');`
3. Set server environment variables (see `.env.example`):
   `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (server-only — never expose
   it in frontend code).
4. `POST /api/comment` then accepts `{content, user_name, profile_image}`
   and returns `{data, error}` compatible with the captured guestbook form.
   Without configuration it returns an explicit error — never a fake success.

The contact form in the captured bundle posts to a third-party form
service address belonging to the reference owner. Repointing it requires
the original source/build; do not reuse that address for your own site.

## Run locally

```bash
npm test        # verify assets + chunk syntax
npm run build   # verify + generate dist/ from site/
npm start       # http://localhost:3000  (node server.js, serves site/)
```

## Deploy (Vercel)

`vercel.json` pins the deployment explicitly: Build Command
`npm run build`, Output Directory `dist`, framework preset **Other**
(no framework detection), Root Directory = repository root. Static
files are served from the root of `dist/`; `api/comment.js` runs as a
Vercel function at `/api/comment`. Set `SUPABASE_URL` and
`SUPABASE_SERVICE_ROLE_KEY` in the project's Environment Variables.
