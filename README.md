# Pandora Glass

Website for Pandora Glass Inc. at [pandoraglass.ca](https://pandoraglass.ca).

## How it fits together

| Piece                                       | Where                                                                                                        |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Site (React 19, TanStack Start, Tailwind 4) | `src/`, rendered on the Cloudflare Worker `pandoraglass`                                                     |
| Database, photo storage, admin login        | Supabase project `oxknasyvvsvifxanxvla`                                                                      |
| Quote and contact forms                     | Supabase edge functions in `supabase/functions/`, protected by Cloudflare Turnstile, emails sent with Resend |
| Deploys                                     | Workers Builds: every push to `main` goes live; other branches get a preview URL                             |

- `src/routes/`: one file per page. `gallery.tsx` and `gallery_.$slug.tsx` load photos on the server through `src/lib/gallery.ts`.
- `src/content/`: the products, services and business details (`site.ts`) shown on the site.
- `src/components/admin/`: the `/admin` dashboard (gallery uploads, collections, quotes, messages).
- `supabase/migrations/`: database schema history.

## Local development

Needs Node 24 or newer.

```sh
npm install
cp .env.example .env   # fill in the three public values
npm run dev            # http://localhost:8080
```

## Scripts

| Command                                               | What it does                                                          |
| ----------------------------------------------------- | --------------------------------------------------------------------- |
| `npm run dev`                                         | Local dev server                                                      |
| `npm run build` / `npm run preview`                   | Production build / build and run it in the Workers runtime            |
| `npm run typecheck`, `npm run lint`, `npm run format` | Checks and formatting                                                 |
| `npm run db:types`                                    | Regenerate `src/integrations/supabase/types.ts` after a schema change |
| `npm run functions:deploy`                            | Redeploy the quote and contact edge functions                         |

## Configuration

- **Public values** (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_TURNSTILE_SITE_KEY`): `.env` locally and build variables on the Worker. The build fails if any is missing.
- **Secrets** (`RESEND_API_KEY`, `TURNSTILE_SECRET`, `NOTIFY_EMAIL`, `FROM_EMAIL`): Supabase edge function secrets only. Never commit them.
- **Allowed form origins**: `supabase/functions/_shared/cors.ts`.
