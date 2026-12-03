# Nail'd by lynn

Website with catalog booking, custom design requests, a product shop, a gallery and an owner dashboard.

**React + Vite (Tailwind CSS)** frontend with an **Elegant editorial / luxury-spa** design (light + dark mode); **FastAPI + PostgreSQL** backend.

## Features
- Catalog booking with a 3-step flow (Look → Time → Confirm), live taken-slot blocking, and custom-inspo uploads.
- **Detailed booking summary**: after booking, a summary page (`/?booking=<id>`) with the photo, date/time, price and status is opened automatically on WhatsApp to the salon — no "do you want to send" prompt.
- **Instant updates**: when an M-Pesa deposit is paid, the booking is marked **Confirmed** immediately and the dashboard refreshes automatically.
- **20% deposit (engagement fee)** on every booking. The owner sets the M-Pesa till/paybill/number under the dashboard's **Payment** section; the confirmation screen shows the deposit due and a **Pay deposit** link (`/?pay=<id>`) that captures the amount and payment instructions. Custom designs get the deposit link sent on WhatsApp once the quote is confirmed.
- **In-app M-Pesa (STK Push)**: on the deposit page the customer enters their Safaricom number, receives an M-Pesa PIN prompt, and pays the deposit directly to the salon's till/paybill (see setup below). Falls back to manual till instructions when not configured.
- **Add to Phone Calendar** on the confirmation screen — downloads an `.ics` invite with alarms 24 hours and 2 hours before (works with Google/Apple Calendar).
- Product shop with cart and WhatsApp checkout.
- **Gallery** of finished nails (masonry layout); owner can delete items.
- **Customer reviews** with star ratings and photos. The review form only opens through the private link sent on WhatsApp after the owner marks a booking **Completed**; submitted reviews appear on the About page.
- Owner dashboard: schedule/calendar with per-day booking counts, status changes, blocked days/times, and content editing with autosave.
- Responsive layout with a mobile Book/WhatsApp bar, skeleton loading states, and image fade-ins.

## Run it

### 1. Start PostgreSQL
`docker compose up -d` (loads `database/schema.sql` on first run), or use your own server:
`createdb pauline && psql pauline -f database/schema.sql`

### 2. Backend (FastAPI)
```
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate   |   macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env        # set DATABASE_URL and ADMIN_PIN
uvicorn main:app --reload
```
Windows (using the venv interpreter directly):
`.venv\Scripts\python.exe -m uvicorn main:app --reload --env-file .env`

### 3. Frontend (React + Vite)
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 (Vite proxies `/api` and `/uploads` to the backend on :8000).
Owner login is the link in the footer; use your `ADMIN_PIN`. Use the 🌙/☀️ button in the header to toggle dark mode.

### Production build
```
cd frontend
npm run build        # outputs frontend/dist
```
Then run the backend as above and open http://localhost:8000 — FastAPI serves the built SPA.

## Layout
- `frontend/src/` — React app: `App.jsx` (state, theme, autosave, global booking dialog), `pages/` (Home, About, Catalog, Custom, Shop, Gallery, PayDeposit, BookingSummary, Admin), `dialogs/`, `components/` (`ui.jsx` design system, `Skeleton.jsx`, `MobileBar.jsx`), `styles/index.css` (Tailwind v4 tokens + light/dark palette), `utils.js` (helpers incl. `downloadIcs`, `depositOf`)
- `backend/main.py` — public endpoints (`/api/public`, `/api/bookings`, `/api/orders`, `/api/reviews`, `/api/deposit/{id}`, `/api/booking/{id}`, `/api/stkpush`, `/api/mpesa/callback`, `/api/mpesa/status/{id}`), owner endpoints (`/api/admin/state`, `/api/admin/gallery/{id}`, `X-Admin-Pin` header), photo uploads saved to `backend/uploads/`, serves `frontend/dist` in production
- `database/schema.sql` — tables: services, products, bookings, orders, blocked_days, blocked_slots, settings, gallery, reviews, payments (settings keys include `wa`, `pay`, `paytype`, `siteurl`)

## M-Pesa (Lipa Na M-Pesa / STK Push) setup
Goal: on the deposit page the customer types their Safaricom number, gets an M-Pesa PIN prompt, and the money goes straight to the salon's Till/Paybill.

You need **three things**: (A) Daraja app credentials, (B) a Till or Paybill, (C) a public HTTPS URL. Fill them in as below.

### A. Daraja credentials → `backend/.env`
1. Create a Daraja account and an app at <https://developer.safaricom.co.ke>.
2. From the app page copy **Consumer Key** and **Consumer Secret**.
3. For the **Passkey**: open the "Simulate Transaction"/STK Push test area (or the Daraja test credentials page) and copy the **Passkey**.
4. Open `backend/.env` and add these lines (replace the empty values):
   ```
   DAR_ENV=sandbox
   DAR_CONSUMER_KEY=your_consumer_key_here
   DAR_CONSUMER_SECRET=your_consumer_secret_here
   DAR_PASSKEY=your_passkey_here
   ```
   - Use `DAR_ENV=sandbox` while testing, then `DAR_ENV=production` when you go live (production uses different keys).
5. Restart the backend so it reads the new values:
   `.venv\Scripts\python.exe -m uvicorn main:app --reload --env-file .env --host 127.0.0.1 --port 8000`

### B. Till or Paybill → dashboard **Payment** section
1. Log in to the owner dashboard → **Payment**.
2. Set **Payment method** to `M-Pesa Till Number` (Till) or `Paybill`.
3. Set **Till / Paybill / Number** to the salon's actual Till/Paybill number (this is the Daraja **BusinessShortCode**).
4. Click **Save payment details**.
   - STK Push only supports a **Till or Paybill**. A personal Safaricom number or a bank account will **not** work.

### C. Public HTTPS site URL → dashboard **Payment** section
1. In the same **Payment** section, set **Public site URL** to the salon's real HTTPS address, e.g. `https://pauline.co.ke` (no trailing slash needed).
2. This must be reachable from the internet, because Safaricom calls back to `https://your-domain/api/mpesa/callback` with the result.
   - `localhost` / `127.0.0.1` will **not** work — use a deployed domain or a tunnel (e.g. `https://xxxx.ngrok-free.app`) for testing.
3. Click **Save payment details**.

### Done
When all three are set, the deposit page (`/?pay=<id>`) shows **"Pay with M-Pesa"**: the customer enters their number, approves the PIN prompt, and the callback marks the payment **Paid**. Until then it shows manual Till instructions + an "I've paid" WhatsApp button.

## Next steps
- Put it behind HTTPS before real use (the owner PIN travels in a header).
- WhatsApp Cloud API: send the confirmation and review link from the server instead of opening WhatsApp manually.
- Replace the single PIN with proper owner accounts if more than one person manages the site.