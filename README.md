# Portfolio — John Ruell A. San Lorenzo

Modern multi-route personal portfolio built with **Vue 3**, **Vite**, **TypeScript**, and **Tailwind CSS v4**.

## Features

- Dedicated bookmarkable routes (`/`, `/about`, `/projects`, `/contact`, and 404 fallback) with Vercel SPA rewrite support (`vercel.json`)
- System-aware Light/Dark mode with zero initial paint flash and persistent manual toggle
- Six projects (**Kolehiyohoo** and **Canteena** featured first, plus four legacy projects) with centered accessible detail modals
- Categorized skills and dark-mode-safe print-to-PDF CV export (`John_Ruell_San_Lorenzo_CV`)
- Inline-validated contact form powered by Web3Forms (`VITE_WEB3FORMS_KEY`) with honeypot spam protection and no blocking alerts

## Local Development

```powershell
npm install
Copy-Item .env.example .env
# Add your Web3Forms public access key to .env
npm run dev
```

## Scripts

- `npm run dev` — Start local Vite dev server
- `npm run typecheck` — Run `vue-tsc --noEmit`
- `npm run lint` — Run ESLint across Vue and TypeScript files
- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview the production build locally

## Adding Screenshots & Links for Kolehiyohoo / Canteena

Update the `kolehiyohoo` and `canteena` entries in `src/data/projects.ts`:

1. Drop screenshots into `src/assets/img/` and import them statically.
2. Replace `image: null` with the imported image.
3. Add verified `{ label, url, kind }` objects to `links` and clear `availabilityNote` if no longer needed.

## Deployment

Deploy this repository directly on **Vercel** (`vercel.json` handles SPA route rewrites). Set `VITE_WEB3FORMS_KEY` in Vercel Project Settings → Environment Variables.
