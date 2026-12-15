# Novaline Studio — Portfolio

Portfolio and freelance website of **Novaline Studio**, the studio of **Mehdi Bokhari Khomsi**, full-stack developer and State Engineer in Computer Science (ENSI Tangier, 2026), building websites and web applications for businesses in Tangier, Morocco.

**Live:** https://novaline-studio.vercel.app — Les Voiles demo: https://novaline-studio.vercel.app/demos/les-voiles

## What's inside

- **Selected work** — stacked sticky project cards with dynamic previews: looping screen recordings (real client sites) or the live demo itself in a scaled-down iframe, plus an interactive full-screen window to try each site.
- **Les Voiles** (`/demos/les-voiles`) — a concept real-estate demo where the tower is the menu, built in its own project and served from `public/demos/les-voiles`.
- **Services & pricing, process, FAQ** — for businesses, with WhatsApp as the main contact.
- **Legal notice & privacy policy** — Moroccan law 09-08.
- Smooth scrolling (Lenis), GSAP scroll animations, custom cursor — all disabled with `prefers-reduced-motion`.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · GSAP · Lenis · Playwright + ffmpeg (preview recordings). Deployed on Vercel.

## Getting started

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # production build (lists missing content as warnings)
npm start              # serve the production build
npm run lint
```

Copy `.env.example` to `.env.local` to override `NEXT_PUBLIC_SITE_URL` locally (defaults to `http://localhost:3000`).

## Editing content

Everything shown on the site lives in `data/`: `site.ts` (identity, links, SEO), `projects.ts`, `offers.ts`, `faq.ts`, `experience.ts`, `skills.ts`, `legal.ts`.
A value still set to `TODO` is hidden on the site and listed by `npm run build` (`STRICT_TODO=1 npm run build` turns that list into an error).

## Project previews

- **Video previews:** `npm run record-previews` (or `npm run record-previews -- kinedoc`) records a 12 s loop of each client site, desktop and mobile, into `public/previews/<slug>/`. Needs `npx playwright install chromium` once and ffmpeg on the PATH.
- **Les Voiles demo:** run `npm run export:portfolio` in the `les-voiles` project to rebuild it into `public/demos/les-voiles/`.

## Deployment

Vercel, connected to this repository: every push to `master` deploys to production, every other branch or pull request gets a preview URL.
Environment variable: `NEXT_PUBLIC_SITE_URL` = the production address (Production and Preview).
