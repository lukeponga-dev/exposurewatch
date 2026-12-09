# ExposureWatch — Email Exposure Intelligence

ExposureWatch is a full-stack SvelteKit 5 application that checks whether an email address appears in known public data breaches, computes an exposure score and risk level, and renders a detailed incident timeline alongside built-in project documentation.

## Documentation

- [Project Overview](docs/overview.md)
- [Product Requirements](docs/product-requirements.md)
- [Architecture](docs/architecture.md)
- [API Contract](docs/api.md)
- [Full API Reference](API-Reference.MD)
- [Operations](docs/operations.md)
- [Roadmap & Backlog](docs/roadmap.md)
- [Architecture Decision Records](docs/decisions/README.md)

The repository Markdown files are also served directly in the app at `/docs`.

## Features

- **Email Breach Lookup:** Submits an email address to `/exposure/check`, which queries XposedOrNot server-side and returns normalized breach records.
- **Risk Scoring & Advisory:** Computes an exposure index (`0–100`), assigns a risk level (`Low`, `Medium`, `High`, or `Critical`), and surfaces tailored remediation guidance.
- **Incident Timeline:** Displays identified breaches sorted newest-first with breach dates (`breachDate`) and exposed data classes (`dataClasses`), highlighting sensitive classes such as passwords and tokens.
- **Built-In Documentation Portal:** Renders repository Markdown documentation at `/docs` with instant search and an auto-generated table of contents.
- **Adaptive Calm Contrast UI:** Automatically switches between light and dark palettes based on `prefers-color-scheme` and adapts responsively across desktop, tablet, and mobile viewports.

## Tech Stack

- **Framework:** SvelteKit 5 (`@sveltejs/kit`) with Svelte 5 runes (`$state`, `$props`, `$derived`)
- **Language & Tooling:** TypeScript, Vite
- **Server Runtime:** `@sveltejs/adapter-node` (Node.js 22)
- **Docs Rendering:** `marked`
- **Upstream Breach Provider:** XposedOrNot API (`https://api.xposedornot.com`)

## How It Works

1. The user enters an email address in `EmailCheckForm.svelte` and submits it.
2. `src/lib/api/exposure.ts` (`checkExposure`) sends `POST /exposure/check` with `{ "email": "..." }`.
3. `src/routes/exposure/check/+server.ts` validates and normalizes the email, fetches user breach details and the cached breach metadata catalog from XposedOrNot, sorts incidents newest-first, and calculates the score and risk level.
4. `+page.svelte` renders `ScoreCard.svelte` and `BreachList.svelte` (or loading/error feedback).

### Example Request

```json
{
  "email": "you@example.com"
}
```

### Example Response

```json
{
  "email": "you@example.com",
  "score": 40,
  "level": "Medium",
  "breaches": [
    {
      "breachName": "ExampleBreach",
      "breachDate": "2024-06-01T00:00:00+00:00",
      "dataClasses": ["Email addresses", "Passwords"]
    }
  ]
}
```

## Local Development

```bash
npm install
npm run dev
```

The development server runs on `http://localhost:3000`.

### Optional Environment Variables

By default, the client posts to the built-in SvelteKit route `/exposure/check` on the same origin. You can override the target API with:

```env
PUBLIC_API_BASE_URL=
PUBLIC_EXPOSURE_CHECK_PATH=/exposure/check
```

## Build & Deployment

### Vercel (Serverless)

[`vite.config.ts`](vite.config.ts) automatically selects `@sveltejs/adapter-vercel` whenever `VERCEL` is set, and [`vercel.json`](vercel.json) configures the SvelteKit framework preset:

```bash
npx vercel --prod
```

You can also verify the Vercel build output locally with `npm run build:vercel`.

### Node / Docker

Build the production Node server (`@sveltejs/adapter-node`) and run it locally:

```bash
npm run build
PORT=3000 node build
```

Docker deployment is configured in [`Dockerfile`](Dockerfile) (Node 22 slim, port `3000`) and Render service configuration is defined in [`render.yaml`](render.yaml) with health check path `/health`.

## Project Structure

```text
src/
 ├─ app.html                         # HTML shell & extension error guard
 ├─ lib/
 │   ├─ api/exposure.ts              # Frontend API client (checkExposure)
 │   ├─ components/
 │   │   ├─ BreachList.svelte        # Incident timeline & sensitive data indicators
 │   │   ├─ EmailCheckForm.svelte    # Email submission form
 │   │   └─ ScoreCard.svelte         # Risk index meter & level summary
 │   ├─ docs.ts                      # Markdown loader & TOC builder
 │   └─ types/exposure.ts            # Shared TypeScript contracts
 └─ routes/
     ├─ +error.svelte                # Styled 404 / error boundary page
     ├─ +page.svelte                 # Main exposure lookup interface
     ├─ docs/                        # Built-in documentation viewer (/docs)
     ├─ exposure/check/+server.ts    # Server-side XposedOrNot proxy & scoring
     └─ health/+server.ts            # Health probe endpoint (GET /health)
```

## License

MIT
