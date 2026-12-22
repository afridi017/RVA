# Marigold Folio

An editable personal portfolio built with React, TypeScript and Vite.

**This is an original design with placeholder content. It is not a reconstruction of the site captured in this repository.** The captured files (`resources/`, `rendered-page.html`, `full-page-screenshot.png`, `ASSET-REPORT.md`) are another person's portfolio. The app uses none of their text, images or styling, and leaves them untouched.

## Run it

Needs Node.js 22.22 or newer.

```bash
npm install
npm run dev        # development server
npm run typecheck  # TypeScript check only
npm run build      # type-check, then build into dist/
npm run preview    # serve the build
```

## Make it yours

Put your images in `public/` and refer to them by path, for example `/images/me.jpg`.

| What to change | Where |
| --- | --- |
| Name, intro, about, location, email, social links, skills, CV link, portrait, hero image | `src/content/profile.ts` |
| Education and work timeline | `src/content/journey.ts` |
| Projects and their pages at `/work/<slug>` | `src/content/projects.ts` |
| Certificates and awards | `src/content/achievements.ts` |
| Photos | `src/content/gallery.ts` |
| Navigation labels | `src/content/site.ts` |
| Colours | variables at the top of `src/styles/base.css` |
| Fonts | imports in `src/main.tsx`, variables in `src/styles/base.css` |
| Initial browser title and description | `index.html` |

Projects, certificates and photos show drawn placeholder art until you set their `image` field. Remove `sample: true` from a project once it is real.

## Structure

```
src/
  content/     your text, links and image paths (start here)
  sections/    home page sections
  pages/       home, project page, not found
  components/  header, footer, lightbox, placeholder art, scroll reveal
  hooks/ lib/  scrolling, active navigation, contact delivery, guestbook storage
  styles/      palette and layout
public/        hero illustration and favicon
```

## Contact form

Choose one:

- Set `email` in `src/content/profile.ts`. Sending opens the visitor's email app.
- Set `VITE_CONTACT_ENDPOINT` in `.env.local` to a service that accepts a JSON POST of `{ name, email, message }`.

With neither set, the form tells the visitor that nothing was sent.

## Assets

- `public/art/hero-rooftop.webp`: AI-generated illustration. Replace it with your own if you prefer.
- `public/favicon.svg` and the placeholder art in `src/components/Art.tsx`: drawn for this project.
- Fonts: Fraunces, Instrument Sans and DM Mono, installed from Fontsource (SIL Open Font License).

## Deploying

`vercel.json` rewrites all routes to the app, so project pages survive a refresh on Vercel. Nothing has been deployed.

## Known limitations

- All content is placeholder text, including the sample projects.
- Guestbook notes are saved only in each visitor's own browser. Shared notes need a backend (see `src/lib/guestbook.ts`).
- Social links stay inactive until you add their URLs.
- Checked in headless Chromium only, with desktop and emulated phone sizes. Not checked in Firefox, Safari or on real devices.
- The repository has no automated tests.
