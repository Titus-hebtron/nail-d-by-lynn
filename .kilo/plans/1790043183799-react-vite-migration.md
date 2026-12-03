# Plan: Convert Pauline's Nail Spa frontend to React/Vite + beautiful redesign

## Goal
Replace the plain HTML/CSS/vanilla-JS frontend with a **React + Vite (JSX)** SPA featuring a **beautiful, elegant-editorial / luxury-spa redesign** (Tailwind CSS, light + dark mode) for **both the customer UI and the owner dashboard**. Keep the existing **FastAPI + Python + PostgreSQL** backend and `schema.sql` unchanged. The API contract (`/api/public`, `/api/bookings`, `/api/orders`, `/api/admin/state`, `/uploads/*`) stays identical, so no backend logic changes are required.

## Current state (verified)
- `backend/main.py` — FastAPI + psycopg + PostgreSQL; serves API **and** static `frontend/` at `/` (line 186).
- `frontend/index.html`, `frontend/js/app.js` (139 dense lines), `frontend/css/{theme,styles}.css` — the entire SPA to be replaced.
- `database/schema.sql`, `docker-compose.yml` — PostgreSQL only; **unchanged**.
- Toolchain present: Node 24.18, npm 11.16, Python 3.12.

## Design system (new — replaces verbatim CSS reuse)
- **Aesthetic:** elegant editorial / luxury spa — serif display type (Playfair Display) + DM Sans body, soft rose/mauve/gold palette, generous whitespace, subtle transitions and hover lifts, rounded-but-refined corners, soft shadows.
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite` plugin). Theme tokens declared as CSS variables in `src/styles/index.css` and exposed to Tailwind via `@theme`; light + dark.
- **Dark mode:** class-based (`.dark` on `<html>`), persisted to `localStorage`, toggled in the header. Light is default.
- **Tokens (light → dark):**
  - bg `#faf7f5`→`#1c1513`, surface `#f2eae4`→`#2a201d`, ink `#261c1a`→`#f5ece8`, muted `#6e5d59`→`#c2b0aa`,
  - accent rose `#b85d6f`→`#d98a9a`, gold `#c88a55`→`#d9a070`, success `#2f7a5a`→`#5fd2a3`, line `#e0d1c8`→`#4a3a35`.
- **Reusable UI primitives** (`src/components/ui/`): Button (primary/alt/wa/ghost), Card, Chip, Badge (status/gold), Input/Select/Textarea, Dialog (accessible, animated), Toast, Thumbnail, SectionHeading, StatCard.
- **Motion:** light CSS transitions (150–250 ms) on hover/focus; page fade/slide-in on tab change; respect `prefers-reduced-motion`.

## Customer UI (redesigned pages)
- **Header:** sticky, frosted-glass, logo left, pill nav center/left, theme toggle + cart button right.
- **Home:** editorial hero (oversized serif headline, soft gradient/blur backdrop, dual CTA), "Popular looks" card row with image zoom-on-hover, "How booking works" steps, shop teaser panel.
- **Catalog:** category chips, responsive card grid, hover lift, price + duration meta, "Book this look".
- **BookDialog:** elegant modal, two-column form, date picker + slot grid with taken/closed states, disabled confirm until valid.
- **Custom:** polished upload area with live thumbnails, preferred date/time, quote request.
- **Shop + Cart:** product cards with sale badges/stock, slide-in cart dialog with line items, totals, WhatsApp order CTA.
- **Footer:** refined, with owner-login link.

## Owner dashboard (redesigned — currently very utilitarian)
- **Login:** centered elegant card, PIN field, inline error.
- **Layout:** top stat row (Pending / Confirmed / Completed / Orders / Revenue) as `StatCard`s, then tabbed/sectioned panels.
- **Bookings:** card list with status badge, customer meta, inspiration thumbnails, price/deposit inputs, Confirm & notify / Decline / Completed actions.
- **Availability:** date + slot/d whole-day blocker, removable blocked chips.
- **Catalog & Stock:** rows with thumbnail, visibility toggle, sale toggle, inline stock edit, add-new design/product in styled `<details>` panels.
- **Orders:** list with paid toggle.
- **Settings:** salon WhatsApp number, save.
- **Feedback:** toast on every mutation; debounced autosave preserved.

## Target architecture
```
frontend/                 (Vite React project)
  index.html              Vite entry (#root + script)
  package.json            react, react-dom, vite, @vitejs/plugin-react, tailwindcss, @tailwindcss/vite
  vite.config.js          react + tailwind plugins; dev proxy /api + /uploads -> :8000
  src/
    main.jsx              createRoot(...).render(<App/>)
    App.jsx               app state + layout + page switch + theme provider
    api.js                fetch wrapper (X-Admin-Pin, JSON, error->throw)
    utils.js              esc, KES, COLORS, nail, pic, readImg, wa, today, SLOTS, taken
    AppContext.js         context {S, PIN, cart, tab, owner, adminFilter, cat, pcat, theme}
    styles/index.css      Tailwind import + @theme tokens + base styles + keyframes
    components/ui/        Button, Card, Chip, Badge, Input, Select, Textarea, Dialog, Toast, Thumbnail, StatCard, SectionHeading
    components/           Nav, Footer, CartButton
    pages/                Home, About, Catalog, Custom, Shop, Admin
    dialogs/              BookDialog, AddToCartDialog, CartDialog, DoneDialog
```

### State model (replaces mutable globals in `app.js`)
Single `useReducer`/`useState` in `App.jsx` holding `S, PIN, cart, tab, owner, adminFilter, cat, pcat, theme`. Exposed via `AppContext`. A debounced effect reproduces `save()` (PUT `/api/admin/state`, 400 ms) and re-merges returned image URLs for any `data:` images (mirror of `app.js:30`). Theme persisted separately.

### Page/dialog mapping (1:1 from `app.js`)
`vHome→Home`, `vAbout→About`, `vBook→Catalog`, `vCustom→Custom`, `vShop→Shop`, `vAdmin→Admin`; `bookDlg→BookDialog`, `addDlg→AddToCartDialog`, `openCart→CartDialog`, `done→DoneDialog`; `nav/render/cart/toast→Nav/App/CartButton/Toast`. `nail/pic/readImg/wa/taken/SLOTS/today/KES/esc` → `utils.js` (logic unchanged; `nail` placeholder restyled to match theme).

## Backend change (minimal)
- `backend/main.py` line 186: serve `frontend/dist` when it exists, else skip the SPA mount (dev uses Vite on :5173). Mount `/uploads` as today.
- No other backend edits. `.env.example`, `requirements.txt`, `schema.sql`, `docker-compose.yml` untouched.

## Dev / prod workflow
- **Dev:** `cd frontend && npm install && npm run dev` (Vite :5173, proxies `/api` + `/uploads` to :8000). Backend: `uvicorn main:app --reload --env-file .env` in `backend/`.
- **Prod:** `cd frontend && npm run build` → FastAPI serves `frontend/dist` at `http://localhost:8000`.

## Files to create / modify
- Create: `frontend/package.json`, `frontend/vite.config.js`, `frontend/index.html` (replace), `frontend/src/**` (all above).
- Modify: `backend/main.py` (static mount only).
- Delete: `frontend/js/app.js`, old `frontend/css/` (replaced by Tailwind tokens).
- Update: `README.md` run instructions (Vite dev + build, Tailwind, theme toggle).

## Validation
1. `cd frontend; npm install` — installs cleanly.
2. `npm run build` — Vite production build succeeds (bundle/type gate).
3. Manual smoke with backend running: all pages render; booking/cart/order POST work; owner PIN login + autosave; photo upload round-trips; **light/dark toggle**; responsive layout at mobile + desktop widths.
4. Confirm `uvicorn` serves `dist` at `/` after build.

## Out of scope
- No backend rewrite (FastAPI kept), no DB/MariaDB switch, no TypeScript, no URL router (tab state kept), no M-Pesa/WhatsApp server integration.

## Open items / assumptions
- Tailwind v4 + `@tailwindcss/vite` (Node 24 OK); if v4 plugin issues arise, fall back to Tailwind v3 + PostCSS.
- `npm` registry access required for `npm install`.
- Dev runs backend and Vite in separate terminals.
- Fonts (Playfair Display, DM Sans) loaded via Google Fonts in `index.html`.