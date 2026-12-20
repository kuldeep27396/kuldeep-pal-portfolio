# Kuldeep Pal — Portfolio

My personal portfolio and blog — live at **[kuldeep-pal.in](https://www.kuldeep-pal.in/)**.

Built with Vite, React, TypeScript, Tailwind CSS, and shadcn/ui (Radix primitives). Deployed on Vercel.

## Features

- Responsive portfolio — experience, skills, projects, awards & credentials, and writing in one place
- Editorial design system on warm cream/terracotta tokens — see [`docs/DESIGN.md`](docs/DESIGN.md)
- Blog page with content synced from Medium and LinkedIn newsletter RSS sources
- AI assistant with optional voice input, backed by Vercel serverless proxies (`api/chat.ts`, `api/transcribe.ts`) — the Groq API key never ships to the browser
- Per-route SEO (meta, canonical, OG/Twitter cards, sitemap, JSON-LD)
- SPA fallback rewrites configured for Vercel, Netlify, and Cloudflare Pages
- Article sync runs automatically as part of every build (`prebuild`)

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React + Vite |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI components | shadcn/ui (Radix primitives) |
| Hosting | Vercel |
| Content | RSS sync pipeline (`scripts/`, Medium / LinkedIn sources) |

## Quickstart

```sh
npm install
npm run dev       # local dev server + chat proxy
npm run build     # runs article sync (prebuild) + production build
```

## Content Sync

The blogs page is backed by RSS content sources:

```sh
npm run sync:articles
```

`npm run build` already runs this via the `prebuild` hook — no manual step needed for deployments.

## Share Card

`public/og.png` (the 1200×630 preview shown when the site is shared) is rendered from `scripts/og-preview.html`, which uses the site's own fonts and portrait. After changing the portrait, the mark or the headline:

```sh
npm run dev                                  # the source page loads its assets from the dev server
node scripts/og-render.mjs                   # writes public/og.png
python3 -I scripts/og-shrink.py public/og.png   # optional, needs Pillow: about 410 KB down to 110 KB
```

## Deployment

Vercel (see `vercel.json`). The SPA rewrite rules also work out of the box on Netlify and Cloudflare Pages if you prefer those hosts.

### Environment variables

Set these in Vercel (Project → Settings → Environment Variables) and in `.env.local` for local dev — see [`ENV_SETUP.md`](ENV_SETUP.md):

| Variable | Scope | Purpose |
|---|---|---|
| `VITE_WEB3FORMS_ACCESS_KEY` | client (`VITE_`) | Contact form |
| `GROQ_API_KEY` | **server only** | AI assistant and voice proxies |
| `GROQ_MODEL` | **server only, optional** | Chat model; defaults to `openai/gpt-oss-120b` |
| `GROQ_TRANSCRIPTION_MODEL` | **server only, optional** | Voice model; defaults to `whisper-large-v3-turbo` |

Without them the site deploys and works, except the contact form and the AI assistant, which degrade gracefully with friendly error states.
