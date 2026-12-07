# Accidents

Private gallery for photos taken by mistake. Next.js 16, Tailwind 4, Sanity.

## Setup

1. Create a Sanity project (`npm create sanity@latest` or sanity.io/manage).
   - Set the dataset to **private** (API → Datasets).
   - Create an **Editor** token (API → Tokens).
   - Add `sanity/accident.ts` to your Studio's schema types.
2. `cp .env.example .env.local` and fill in the values.
3. `npm install && npm run dev`

Deploy to Vercel and add the same env vars there.

## How it works

- `/login` — one password (`GALLERY_PASSWORD`), sets a cookie for a year. `proxy.ts` guards everything else.
- **Upload** button (top right) — pick photos on your phone. They're resized to max 2560px in the browser, then sent one by one to `/api/upload`, which stores them in Sanity. `takenAt` comes from the file's date.
- `/` — gallery: one square grid, newest first (4 columns on mobile, 12 from tablet up). The "+" on a tile shows its date. Placeholders use each image's dominant colour.
- `/p/[id]` — single photo, full screen on its dominant colour, with prev/next.

Note: image files on cdn.sanity.io are reachable by anyone who has the exact URL, even with a private dataset. The URLs can't be guessed, but don't post them anywhere.

Tip: on your phone, "Add to Home Screen" for quick access.
