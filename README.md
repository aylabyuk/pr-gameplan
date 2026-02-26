# 🇨🇦 PR Gameplan

A personal PWA for tracking your Canadian Permanent Residence journey — phases, language scores, CRS calculator, and OINP EOI estimator, all in one place.

## Features

- **Plan Tab** — Phased checklist (CELPIP, French CLB 5/7, OINP, Express Entry) with progress rings and an overall progress bar
- **Scores Tab** — Track IELTS / CELPIP / TEF / TCF scores for multiple people, with automatic CLB conversion
- **CRS Tab** — Real-time Comprehensive Ranking System calculator verified against IRCC tables, with upcoming point change projections
- **EOI Tab** — OINP Employer Job Offer: Foreign Worker stream Expression of Interest score estimator
- **Password Gate** — Optional client-side password protection via `VITE_APP_PASSWORD` env var
- **PWA** — Installable on mobile, works offline via service worker

## Tech Stack

- Vite + React 19 + TypeScript
- Redux Toolkit + redux-persist (localStorage)
- Tailwind CSS v4
- vite-plugin-pwa

## Getting Started

```bash
npm install
npm run dev
```

To access from your phone on the same network:

```bash
npm run dev -- --host
```

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_APP_PASSWORD` | Optional. Set to enable the password gate. If unset, the app is open. |

Create a `.env` file in the project root:

```
VITE_APP_PASSWORD=your-secret
```

## Build & Preview

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push to GitHub
2. Import the repo in [Vercel](https://vercel.com)
3. Add `VITE_APP_PASSWORD` as an environment variable in Vercel project settings
4. Deploy
