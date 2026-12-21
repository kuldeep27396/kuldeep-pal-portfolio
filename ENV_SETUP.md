# Environment setup

## Variables

| Variable | Where | Used by | Secret? |
| --- | --- | --- | --- |
| `VITE_WEB3FORMS_ACCESS_KEY` | `.env.local` (local) + Vercel Environment Variables | Contact form (`src/components/Contact.tsx`) | Public-facing by design (Web3Forms access keys are meant for client-side forms) |
| `GROQ_API_KEY` | **Server only**: Vercel Environment Variables (prod) / shell env (local) | Chat and voice proxies (`api/chat.ts`, `api/transcribe.ts`) | **Never** expose with a `VITE_` prefix or ship to the browser |
| `GROQ_MODEL` | **Server only**, optional | Chat model; defaults to `openai/gpt-oss-120b` | No |
| `GROQ_TRANSCRIPTION_MODEL` | **Server only**, optional | Voice model; defaults to `whisper-large-v3-turbo` | No |
| `MEDIUM_RSS_URL`, `LINKEDIN_NEWSLETTER_RSS_URL`, `SUBSTACK_RSS_URL` | `.env` | `scripts/sync-articles.mjs` (build step) | No |

## Local development

1. Copy `.env.example` to `.env.local` and fill in real values. `.env.local` is gitignored — never commit it.
2. Start the dev server (it also starts the local chat proxy on `:8787`):

```bash
npm run dev          # site on http://localhost:8080 + chat proxy
```

To run them separately (for example `npx vite --port 5173`), start `npm run dev:proxy` in another
terminal; it auto-loads `.env.local`. Vite proxies `/api` → `http://localhost:8787` (see
`vite.config.ts`). Without the proxy running, everything works except the chat assistant.
Both processes honor `CHAT_PROXY_PORT` from `.env.local` or the shell if you need another port.

> The local proxy is a simplified emulation of `api/chat.ts`. The deployed function is the
> source of truth for the system prompt and model fallback.

## Production (Vercel)

1. Push/merge; Vercel deploys automatically. `api/chat.ts` is picked up as a serverless function
   serving `POST /api/chat`.
2. In the Vercel dashboard → Project → Settings → Environment Variables, add:
   - `VITE_WEB3FORMS_ACCESS_KEY`
   - `GROQ_API_KEY` (no `VITE_` prefix — server-only)
   - `GROQ_MODEL` (optional; defaults to `openai/gpt-oss-120b`)
   - `GROQ_TRANSCRIPTION_MODEL` (optional; defaults to `whisper-large-v3-turbo`)
3. Redeploy so the new variables take effect.

Groq rate limits are organization-level. If chat or voice returns a temporary
rate-limit message, wait for the `Retry-After` window or check the limits page
in the Groq console.

## Security notes

- The chat assistant and voice transcription go through server-side API routes; the Groq key never leaves the server.
- The Web3Forms key was hardcoded in `Contact.tsx`; it now loads from `import.meta.env`.
- If either key was ever committed or deployed in a public bundle, **rotate it** at the provider
  (Web3Forms dashboard / Groq console).
