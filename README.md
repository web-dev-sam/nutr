
# Nutr

**Ultra-minimalist nutrition tracking — mobile-first PWA**

Log food, track protein, carbs, fat, fiber & calories. Barcode scanner included. No account required.

[![Vue 3](https://img.shields.io/badge/Vue-3-42b883?logo=vue.js&logoColor=white)](https://vuejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06b6d4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![PWA](https://img.shields.io/badge/PWA-installable-5a0fc8)](https://web.dev/progressive-web-apps/)

---


## Features

- **Daily dashboard** — protein & fiber as hero metrics, calories beneath
- **Fast food logging** — autocomplete from ~11k built-in foods + your own history
- **Barcode scanner** — scans EAN/UPC/QR via native `BarcodeDetector` (ZXing fallback); results cached 30 days
- **Meals** — file each entry under breakfast, lunch, dinner or snack (preselected by time of day)
- **Groups / recipes** — bundle entries into a batch, log percentages consumed across 7-day lifespan
- **Smart goals** — protein goal auto-calculated from weight, age, gender, activity, and fitness target (Mifflin-St Jeor); carbs & fat goals derived from the calorie budget
- **Day navigation** — swipe or tap to move between days
- **Offline-first PWA** — installable, works without a network connection


## Supabase Sync (Optional)

By default the app is fully local — no account, no server. Supabase sync is opt-in and requires you to bring your own Supabase project.

### Setup

1. Create a free project at [supabase.com](https://supabase.com)
2. Run the migration to create the schema:
   ```sh
   supabase db push
   # or paste supabase/migrations/001_initial.sql into the SQL editor
   ```
3. In the app go to **Profile → Advanced** and enter your project URL and anon key. No environment variables needed — credentials are stored in `localStorage`.


## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Vue 3 + TypeScript |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| State / storage | VueUse `useLocalStorage` + Supabase (sync) |
| Barcode | Native `BarcodeDetector` / ZXing |
| Food data | Open Food Facts API v2 |
| PWA | `vite-plugin-pwa` |
| Runtime | Node ≥ 22 / Bun |


## Getting Started

```sh
bun install        # or npm install
bun run dev        # dev server with HMR
bun run build      # type-check + production build
bun run preview    # preview production build locally
```


## Project Structure

```
src/
  App.vue          # root component
  main.ts          # app entry
  types.ts         # shared TypeScript types
public/
  manifest.webmanifest
  sw.js
```


## Data & Privacy

All data lives in `localStorage` on your device. Supabase sync is optional and uses your own project — no data is sent to any third-party server by default.
