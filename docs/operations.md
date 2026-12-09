# Operations

**Status:** Current container and Node runtime configuration  
**Last updated:** 2026-12-09

## Local Development

```bash
npm install
npm run dev
```

Vite serves the full-stack SvelteKit app (Email Scanner `/`, Domain Look Up `/domain`, API Status `/status`, `/docs`, `/exposure/check`, `/health`) on `http://localhost:3000`.

### Available Scripts (`package.json`)

| Script                 | Command                               | Purpose                                                       |
| ---------------------- | ------------------------------------- | ------------------------------------------------------------- |
| `npm run dev`          | `vite dev --host 0.0.0.0 --port 3000` | Start local development server on port `3000`.                |
| `npm run build`        | `vite build`                          | Build production client assets and Node server into `build/`. |
| `npm run build:vercel` | `VERCEL=1 vite build`                 | Build `.vercel/output` using `@sveltejs/adapter-vercel`.      |
| `npm start`            | `node build`                          | Run the compiled `@sveltejs/adapter-node` server.             |
| `npm run preview`      | `vite preview`                        | Preview built output via Vite.                                |
| `npm run lint`         | `prettier --check .`                  | Check formatting across the repository.                       |
| `npm run format`       | `prettier --write .`                  | Format repository files with Prettier.                        |

## Environment Configuration

| Variable                     | Scope                    | Default           | Purpose                                                                 |
| ---------------------------- | ------------------------ | ----------------- | ----------------------------------------------------------------------- |
| `PORT`                       | Server (`node build`)    | `3000`            | Listen port for the production Node server (`Dockerfile`).              |
| `VERCEL`                     | Build (`vite.config.ts`) | unset             | When set (automatically on Vercel), selects `@sveltejs/adapter-vercel`. |
| `PUBLIC_API_BASE_URL`        | Client                   | `""` (empty)      | Optional external API origin; defaults to same-origin requests.         |
| `PUBLIC_EXPOSURE_CHECK_PATH` | Client                   | `/exposure/check` | Exposure lookup endpoint path.                                          |

## Hosting & Deployment

### Vercel

[`vercel.json`](../vercel.json) configures the `sveltekit` framework preset, and [`vite.config.ts`](../vite.config.ts) automatically builds with `@sveltejs/adapter-vercel` whenever `VERCEL` is set:

- Import the repository in Vercel or run `npx vercel --prod`.
- Test the Vercel build output locally with `npm run build:vercel`.
- Note that in serverless deployments, the 15-minute lookup caches and 1-hour `/v1/breaches` metadata cache are scoped per warm function instance.

### Container & Render

[`Dockerfile`](../Dockerfile) runs a two-stage `node:22-slim` build:

```bash
docker build -t exposurewatch .
docker run --rm -p 3000:3000 exposurewatch
```

[`render.yaml`](../render.yaml) configures a Render Docker web service named `exposurewatch` with `healthCheckPath: /health` and `PUBLIC_EXPOSURE_CHECK_PATH=/exposure/check`.

## Health & Troubleshooting

- **Health check:** `GET /health` returns HTTP `200` with `{"status":"UP"}`.
- **Server caching & throttling:** `src/lib/server/xposedOrNot.ts` caches email and domain lookup results for 15 minutes (`CACHE_TTL_MS`), caches `https://api.xposedornot.com/v1/breaches` metadata for 1 hour (`METADATA_TTL_MS`), and spaces outbound XposedOrNot requests by at least 1,050 ms. Restarting the Node process clears all caches.
- **Documentation 404s:** Requests to `/docs` redirect (`307`) to `/docs/overview`; unknown slugs render `src/routes/+error.svelte` with HTTP `404`.
- **Iframe preview fetch guard:** [`vite.config.ts`](../vite.config.ts) patches SvelteKit's client `fetcher.js` `window.fetch` assignment in a `try/catch` block so restricted preview environments where `window.fetch` is getter-only do not throw at startup.

## Open Operational Items

- Add automated tests before treating releases as regression-tested.
- Add explicit `502` handling, per-email hashed caching, and rate limiting for public traffic.
- Define server log retention and redaction guidelines.
