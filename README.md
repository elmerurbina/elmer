# Elmer Urbina Meneses — Portfolio

Personal portfolio of **Elmer Urbina Meneses**: Systems Engineering student at Universidad Nacional de Ingeniería (UNI), Nicaragua — technology entrepreneur, software developer, project leader and researcher.

The site tells one story — **Engineer → Developer → Leader → Entrepreneur → Researcher** — through:

1. **Hero:** identity, positioning, CV download, LinkedIn and GitHub
2. **About:** biography and the three dimensions (Engineering, Leadership, Innovation)
3. **Leadership:** leadership roles and soft skills, on a forest-green band
4. **Projects:** HatoMaster as the featured venture, then five more projects, each with its own case-study page and gallery
5. **Leadership in Innovation & Competitions:** a timeline of every edition, with photos
6. **Research & Academic Contributions:** Programa Delfín 2026 and the publication status
7. **Project management & delivery:** Scrum Master at HatoMaster and agile practices
8. **Technical capabilities:** skills by category, with no invented proficiency levels
9. **Contact:** links, CV and a validated contact form

The whole site is bilingual: English at `/`, Spanish at `/es/`. It also has dark and light themes.

---

## Tech stack

| | |
|---|---|
| Framework | [Astro 7](https://astro.build): static pages; only `/admin` and `/api/track` run on the server (`@astrojs/vercel`) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) with design tokens as CSS variables |
| Icons | [Lucide](https://lucide.dev) (`@lucide/astro`), plus inline SVG for brand marks |
| Images | `astro:assets`: resized, converted to WebP, lazy-loaded, responsive `srcset` |
| Motion | Small vanilla TypeScript (`src/scripts/main.ts`): IntersectionObserver reveals, image wipes, counters, parallax. Astro View Transitions handle page changes. All of it respects `prefers-reduced-motion`. |
| Fonts | Instrument Serif (display), Inter (text), JetBrains Mono (labels) |

---

## Getting started

Requires **Node.js 20+**.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static pages in ./dist/client, Vercel output in ./.vercel/output
npm run preview   # serve the static pages (use `npm run dev` for /admin)
```

---

## Project structure

```
src/
├─ assets/images/            ← all photos & screenshots (optimized at build time)
│  ├─ portrait/              ← profile photo (hero + CV)
│  ├─ projects/<slug>/       ← screenshots per project
│  ├─ competitions/<event>/  ← photos per competition, named by year
│  └─ research/              ← Programa Delfín photos; figures/ holds the manuscript graphs
├─ data/                     ← ALL content lives here (bilingual)
│  ├─ site.ts                ← name, email, LinkedIn, GitHub, form endpoint
│  ├─ ui.ts                  ← section titles, bio, hero copy, form messages (EN/ES)
│  ├─ projects.ts            ← projects
│  ├─ competitions.ts        ← competitions & editions
│  ├─ research.ts            ← research & publication status
│  ├─ leadership.ts          ← leadership roles, soft skills, PM practices
│  └─ skills.ts              ← technical skills by category
├─ components/
│  ├─ sections/              ← one component per home-page section
│  ├─ ui/                    ← Frame (image in device chrome), Placeholder, Icon, Lightbox…
│  ├─ HomePage.astro
│  └─ ProjectPage.astro      ← case-study page template
├─ layouts/Layout.astro      ← <head>, SEO, theme, header/footer
├─ lib/                      ← i18n helpers, image discovery, CV generator (cv.ts)
│  └─ metrics/               ← visit counting, Redis store, admin session
├─ pages/                    ← routes: /, /es/, /projects/<slug>/, /es/projects/<slug>/, /cv/*.pdf, /admin, /api/track
├─ scripts/main.ts           ← client-side behaviour
├─ scripts/scenes.ts         ← three.js 3D scenes (hero workspace with code and projects, leadership roles, skills, project management, contact), one shared renderer, loaded on demand
└─ styles/global.css         ← design tokens, themes, motion
public/
├─ favicon.svg
└─ robots.txt
```

---

## Updating content

You never need to touch the components to change content. Edit the files in `src/data/`.

Every text field that visitors see has an English and a Spanish version:

```ts
tagline: L('Modernizing livestock farm management…', 'Modernizando la gestión de fincas ganaderas…'),
```

### Add a project

1. Add an entry to `src/data/projects.ts` (copy an existing one; `slug` becomes the URL).
2. Create `src/assets/images/projects/<slug>/` and drop in screenshots. They appear automatically in the home-page composition and on the case-study page, sorted by file name. Prefix files with `01-`, `02-`… to control the order.
3. Optionally add `captions` keyed by file name. Without captions, the file name is used: `sales-cart.jpg` becomes "Sales cart".
4. `frame` picks how screenshots are shown: `browser`, `phone`, `window` (desktop app) or `plain`. In a `browser` project, any file whose name contains `mobile` is shown in a phone frame.

### Add a competition or an edition

Add it to `src/data/competitions.ts`, then add photos to `src/assets/images/competitions/<folder>/` **named starting with the year**, e.g. `2026-awards-ceremony.jpg`. Each edition shows every photo whose name starts with its year.

### Photos that are still missing

Any missing photo shows as a **clearly labelled "Photo pending" frame**. In `npm run dev`, the frame also shows the exact path to add the file to. Currently pending:

| What | Where to put it |
|---|---|
| HatoMaster mobile app & branding | `src/assets/images/projects/hatomaster/` (then remove the matching `placeholders` entries in `projects.ts`) |
| Karinov branding | `src/assets/images/projects/karinov/` |

Each project's `placeholders` list in `projects.ts` (and in `research.ts`) controls which "pending" frames are shown. Remove an entry once the real photo is in place.

### CV

The CV is **generated automatically at build time** from the same data files as the site (`src/lib/cv.ts`, using [pdfkit](https://pdfkit.org)), one per language:

- `/cv/elmer-urbina-meneses-cv-en.pdf`
- `/cv/elmer-urbina-meneses-cv-es.pdf`

The "Download CV" buttons link to the PDF for the language being viewed. Edit `src/data/*` and rebuild, and the CV updates with the site. The only photo in the CV is the profile photo: the first image in `src/assets/images/portrait/`.

### Visit metrics (`/admin`)

`/admin` shows visitors, page views, CV downloads, top pages, referrers, countries and devices for the last 7, 30 or 90 days. To turn it on in Vercel:

1. **Storage → Create Database → Upstash for Redis**, and connect it to the project. This sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
2. **Settings → Environment Variables:** add `ADMIN_PASSWORD` with a long password.
3. Redeploy.

Visitors get no cookies and no IP address is stored: only daily totals and an estimate of unique visitors. Bots are skipped, and so are your own visits while you are signed in. To try it locally, copy `.env.example` to `.env`, set `ADMIN_PASSWORD` and run `npm run dev`; without a database, local counts live in memory.

### Research figures

Graphs from the manuscript live in `src/assets/images/research/figures/` and appear under the Delfín photos, sorted by file name. Captions are set in `figures` in `src/data/research.ts`.

### Contact form

The contact page is static, so the form needs a form service to deliver messages:

- **With a service (recommended):** create a form at [Formspree](https://formspree.io) or a compatible service. Then set the endpoint as an environment variable at build time:

  ```bash
  PUBLIC_CONTACT_ENDPOINT=https://formspree.io/f/xxxxxxx npm run build
  ```

  On Netlify or Vercel, add `PUBLIC_CONTACT_ENDPOINT` in the project's environment settings.
- **Without one:** the form still validates input, then opens the visitor's email app with the message filled in, addressed to the email in `site.ts`.

Validation covers required fields, email format and a minimum message length. There is a honeypot field against spam bots, and errors are announced to screen readers.

### Facts still to fill in

The site shows only information that has been provided. Nothing is invented. To add any of the following, edit the data files:

- `stack` for HatoMaster, Karinov, SignBridge and the Data Analysis Project (`projects.ts`). The "Technology" row stays hidden until it is set.
- `role` and `status` for the Data Analysis Project and SignBridge.

---

## SEO & deployment

- Each page has a title, description, Open Graph tags, `hreflang` alternates and Person JSON-LD.
- **Set your domain** in `astro.config.mjs` (`site: 'https://your-domain.com'`). This turns on canonical URLs and absolute `og:url`.
- Deploys to Vercel. `/admin` and `/api/track` need its server functions; to host elsewhere, swap the adapter in `astro.config.mjs`.

---

## Accessibility

- Semantic landmarks, one `h1` per page, labelled sections and a "skip to content" link.
- Everything works by keyboard: menu, theme and language toggles, gallery (← → Esc) and form.
- Visible focus styles in both themes.
- `prefers-reduced-motion` turns off all animation. Without JavaScript, all content stays visible.

---

## Design system

| Token | Color | Use |
|---|---|---|
| Forest Green | `#123D32` | Primary identity: the leadership band and ambient light |
| Deep Tech Blue | `#173B63` | Engineering and project-management accents |
| AI Purple | `#7254A8` | Used sparingly for AI and research highlights |
| Charcoal | `#101313` | Dark-theme background |
| Warm White | `#F5F3EE` | Light-theme background and text on dark |
| Champagne Gold | `#C6A56B` | Hairlines, labels and premium details |

All colours are CSS variables in `src/styles/global.css`, with separate values for the dark and light themes.

---

© Elmer Urbina Meneses
