# ExposureWatch

ExposureWatch is a full-stack SvelteKit application powered by the **XposedOrNot API**. It provides threat exposure scanning across three pages—**Single Email Scanner**, **Domain Look Up**, and **API Status**—plus a built-in Markdown documentation viewer at `/docs`.

## Features

- **Single Email Scanner (`/`)**: Email breach lookup with loading/error states, risk scorecard (`0–100` across `Low`, `Medium`, `High`, `Critical`), paste leaks, breach analytics (password strength and yearwise timeline), and detailed breach breakdown cards.
- **Domain Look Up (`/domain`)**: Corporate domain auditing via `GET /v1/breaches?domain={domain}` to inspect public breach records, affected record counts, password risk, and exposed data classes.
- **API Status (`/status`)**: Live connectivity check for the internal `/health` probe (with measured latency) and upstream XposedOrNot reachability.
- **Documentation Portal (`/docs`)**: Renders repository Markdown files directly inside the app with search, table of contents, and responsive navigation.
- **Server-Side Caching & Throttling**: In-memory `Map` caches (15-minute TTL for email/domain lookups, 1-hour TTL for global breach metadata) paired with server-side request throttling (minimum 1,050 ms spacing between outbound XposedOrNot requests).

## Tech Stack

- **Framework:** SvelteKit 5 (`@sveltejs/kit`) with Svelte 5 runes (`$state`, `$props`, `$derived`)
- **Language & Build:** TypeScript, Vite
- **Runtime Adapters:** `@sveltejs/adapter-node` (Node.js 22) and `@sveltejs/adapter-vercel`
- **Docs Rendering:** `marked`
- **Upstream Provider:** XposedOrNot REST API (`https://api.xposedornot.com/v1`)

## Local Development

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

## Build & Deployment

```bash
npm run build
PORT=3000 npm start
```

Health check endpoint: `GET /health` (`{"status":"UP"}`).

## Documentation

- [Project Overview](docs/overview.md)
- [Product Requirements](docs/product-requirements.md)
- [Architecture](docs/architecture.md)
- [API Contract](docs/api.md)
- [Frontend SDK & Diagrams](API-Reference.MD)
- [Operations](docs/operations.md)
- [Roadmap & Backlog](docs/roadmap.md)
- [Architecture Decision Records](docs/decisions/README.md)
