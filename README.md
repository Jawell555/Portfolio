# Portfolio — John Ruell A. San Lorenzo

Modern multi-route personal portfolio built with **Vue 3**, **Vite**, **TypeScript**, and **Tailwind CSS v4**.

## Features

- Dedicated bookmarkable routes (`/`, `/about`, `/projects`, `/contact`, and 404 fallback) with Vercel SPA rewrite and HTTP caching (`vercel.json`)
- System-aware Light/Dark mode with zero initial paint flash and persistent manual toggle
- Seven projects (**Kolehiyohoo**, **Canteena**, and **ValSens** featured first, plus four legacy projects) with a toggleable **3D Rubik's Cube Showcase** (`3D Cube` / `Grid`) and accessible detail modals
- Categorized skills (`Languages`, `Frontend`, `Backend & Data`, `Tools`, `AI`) and dark-mode-safe print-to-PDF CV export (`John_Ruell_San_Lorenzo_CV`) including a print-only Selected Projects summary
- Inline-validated contact form powered by Web3Forms (`VITE_WEB3FORMS_KEY`) with honeypot spam protection and no blocking alerts
- Subtle interactive Three.js 3D Rubik's cube background that turns smoothly on interactive actions and route switches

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

## Managing Projects & Skills

All portfolio copy, skills, socials, and projects live in typed modules under `src/data/`:

- Projects & WebP screenshots: `src/data/projects.ts` + `src/assets/img/*.webp`
- Skills & categories: `src/data/skills.ts`
- Profile & bio: `src/data/profile.ts`

## Deployment

Deploy this repository directly on **Vercel** (`vercel.json` handles SPA route rewrites). Set `VITE_WEB3FORMS_KEY` in Vercel Project Settings → Environment Variables.
