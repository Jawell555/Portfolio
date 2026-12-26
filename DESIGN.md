# DESIGN.md — Ruell Portfolio Design System

**Mode**: Experience (the work leads; chrome recedes)
**Influences**: Apple Design (fluid spatial craft, materials, optical typography), Emil Kowalski (composited press/ease-out motion engineering), Impeccable (tokenized accessibility & craft floor), and Design Taste (`design-taste-frontend` anti-slop discipline).

## 1. Color System (WCAG 2.1 AA Verified)

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) | Role |
| --- | --- | --- | --- |
| `--color-canvas` | `#f5f5f7` | `#0b0c0e` | Primary page background |
| `--color-surface` | `#ffffff` | `#14161a` | Elevated cards, form sheet, modal |
| `--color-surface-subtle` | `#ececef` | `#1c1f25` | Secondary chips, preview wells |
| `--color-ink` | `#111318` | `#f5f5f7` | Primary headings & body (`> 16:1`) |
| `--color-ink-secondary` | `#4b515d` | `#b6bcc7` | Supporting prose (`> 7:1`) |
| `--color-ink-tertiary` | `#636976` | `#9299a6` | Metadata & subtle labels (`> 5.5:1`) |
| `--color-accent` | `#0a58ca` | `#66a3ff` | Focus rings, active nav dot, links (`> 6.5:1`) |
| `--color-accent-soft` | `rgba(10, 88, 202, 0.08)` | `rgba(102, 163, 255, 0.14)` | Active pill tint, subtle selection |
| `--color-border` | `rgba(17, 19, 24, 0.09)` | `rgba(255, 255, 255, 0.10)` | Hairline separation |
| `--color-border-strong` | `rgba(17, 19, 24, 0.16)` | `rgba(255, 255, 255, 0.19)` | Inputs, interactive hover edges |
| `--color-glass` | `rgba(245, 245, 247, 0.72)` | `rgba(11, 12, 14, 0.72)` | Translucent sticky header / scrim |
| `--color-success` | `#067647` | `#47cd89` | Inline confirmation state |
| `--color-danger` | `#b42318` | `#f97066` | Inline validation / error state |

- **Print override**: `@media print` forces light tokens (`#ffffff` background, `#111318` ink) regardless of active theme.
- **No gradient text**, no neon halos, no decorative side bars on rounded boxes.

## 2. Typography (Optical System Scale)

Stack: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI", system-ui, sans-serif`
Mono (sparingly for queue numbers / code-like labels only): `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`

| Role | Size (`rem` / `clamp`) | Weight | Tracking | Line Height |
| --- | --- | --- | --- | --- |
| Hero display (`h1`) | `clamp(2.25rem, 5vw, 3.75rem)` | `700` | `-0.028em` | `1.06` |
| Page title (`h1`) | `clamp(2rem, 3.6vw, 2.75rem)` | `700` | `-0.024em` | `1.12` |
| Section heading (`h2`) | `clamp(1.25rem, 2vw, 1.5rem)` | `600` | `-0.016em` | `1.22` |
| Card title (`h3`) | `1.125rem`–`1.25rem` | `600` | `-0.012em` | `1.28` |
| Body copy | `1rem` (`16px`) | `400` | `0` | `1.58` |
| Input fields | `1rem` (`16px` min) | `400` | `0` | `1.5` |
| Small chip / meta | `0.8125rem` (`13px`) | `500` | `+0.008em` | `1.35` |

- Measure capped at `65ch–70ch` for body prose.
- Headings use `text-wrap: balance`.
- No kicker/eyebrow labels above headings.

## 3. Spatial Rhythm, Edges & Elevation

- **Equal content edges**: Every band (`AppHeader`, `<main>`, `AppFooter`) uses `.page-shell` (`max-width: 70rem; margin-inline: auto; padding-inline: clamp(1rem, 4vw, 2.5rem)` plus `env(safe-area-inset-*)`).
- **Radii**: `--radius-sm: 10px` (inputs, chips), `--radius-md: 16px` (buttons/inner previews), `--radius-lg: 22px` (cards, form panel, modal).
- **Elevation**: Offset soft shadows only (`0 1px 2px`, `0 12px 32px -12px`). Never stack light translucent surfaces directly on one another.
- **Image frames**: Clean `aspect-[16/10]` frames with zero captions placed beneath standalone images.

## 4. Motion & Micro-Interaction Contract

- **Curves**:
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (enter, exit, press, route swap)
  - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` (morphs / shared moves)
  - `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` (mobile nav sheet)
- **Budgets**:
  - Press feedback (`:active scale(0.97)` on buttons, `scale(0.985)` on cards): `120ms var(--ease-out)`
  - Small UI / icon toggle / hover lift (`translateY(-2px)` + inner preview `scale(1.025)`): `180–220ms var(--ease-out)`
  - Route transition (`opacity` + `translateY(6px)`): `220ms` enter / `140ms` exit
  - Modal sheet (`scale(0.96)` + `opacity: 0`, centered `transform-origin`): `260ms` enter / `180ms` exit
- **Rules**: GPU-composited properties only (`transform`, `opacity`, `clip-path`). Never `transition: all`, never `scale(0)`, never `ease-in`. Hover styles gated inside `@media (hover: hover) and (pointer: fine)`. Single-run hero entrance on `/` load only. Zero 3D tilt, carousels, timed tabs, or WebGL gimmicks.

## 5. OS Accessibility & Mobile-Native Floor

- `prefers-reduced-motion: reduce`: suppress transforms/slides/zoom; use calm opacity cross-fades.
- `prefers-reduced-transparency: reduce`: opaque header/modal chrome, drop `backdrop-filter`.
- `prefers-contrast: more`: higher-contrast solid backgrounds and stronger defined borders.
- Mobile-native: `viewport-fit=cover`, `env(safe-area-inset-*)`, `-webkit-tap-highlight-color: transparent`, `16px` inputs, `touch-action: manipulation`, `user-select: none` on controls only, `100svh` hero, `100dvh` drawer, `overscroll-behavior: contain` on scrollable modal bodies.

## 6. Copy & Anti-Slop Rules

- Plain, factual copy in John Ruell's voice; no inflated buzzwords, invented metrics, fake addresses, or fabricated links.
- Real icons via `lucide-vue-next` and clean inline brand SVGs (`GitHub`, `LinkedIn`, `Instagram`, `Facebook`); zero Unicode emoji substituting for icons.
