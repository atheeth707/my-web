# PixelVault — Secure Wallpaper & Short-Video Gallery

Modern, dark-themed gallery with **server-side admin authentication**, built with React + Vite on the frontend and **Vercel serverless functions** on the backend.

---

## 🔐 Security model

| Concern | Where it lives | How |
|---|---|---|
| Admin password | **Server only** | `ADMIN_PASSWORD` env var, never sent to the browser |
| Token signing key | **Server only** | `ADMIN_SECRET` env var, used to HMAC-sign session tokens |
| Auth check | **Server** | Every write/delete API route calls `requireAdmin()` and rejects unauthenticated requests with `401` |
| Session | HttpOnly cookie | `pv_admin` cookie is `HttpOnly`, `SameSite=Lax`, `Secure` in production — JS cannot read it |
| Frontend deterrents | Client | Disable right-click, F12, Ctrl+U, Ctrl+Shift+I/J/C, Ctrl+S, drag-save; DevTools-open heuristic warning |
| Static security headers | Vercel edge | `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (see `vercel.json`) |

> ⚠️ The frontend deterrents are **not real security** — anyone determined can still inspect the page. All real protection lives on the server.

---

## 🚀 Deploy to Vercel

1. Push this repo to GitHub.
2. Import the project on [vercel.com](https://vercel.com).
3. In **Project Settings → Environment Variables**, add:
   - `ADMIN_PASSWORD` — your admin password (strong, unique)
   - `ADMIN_SECRET` — a random string of 32+ chars (used to sign tokens)
4. Deploy. The build runs `npm run build` and serves `dist/`. API routes auto-deploy from `/api`.

> Generate a good secret locally: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

---

## 🧑‍💻 Local development

```bash
npm install
npm run dev          # frontend on :5173
# In another terminal, run Vercel's dev server for /api routes:
npx vercel dev
```

Set local env vars in a `.env` file (see `.env.example`):

```
ADMIN_PASSWORD=admin123
ADMIN_SECRET=dev-secret-please-change
```

---

## 📁 Project structure

```
api/
  _lib/
    auth.js          ← HMAC tokens, requireAdmin(), cookie helpers
    store.js         ← JSON-file storage (swap for a real DB in prod)
  items/
    index.js         ← GET (public) + POST (admin)
    [id].js          ← GET (public) + DELETE (admin)
  login.js           ← POST password → sets HttpOnly cookie
  logout.js          ← clears cookie
  me.js              ← checks current session

src/
  pages/Home.tsx     ← gallery + search
  pages/View.tsx     ← preview page (full media + download button)
  pages/Download.tsx ← 5s wait → opens monetized link + triggers download
  pages/Admin.tsx    ← server-validated login + upload/manage UI
  components/        ← Navbar, MediaCard, AdBanner
  security.ts        ← frontend deterrents (right-click, F12, devtools detect)
  store.ts           ← API client + React hooks (no secrets in here)
```

---

## ⚠️ Production data note

`api/_lib/store.js` writes to `/tmp` on Vercel, which is **ephemeral per serverless instance**. For real production use, swap it for **Vercel KV**, **Vercel Postgres**, or any external DB. The interface (`readItems`, `addItem`, `deleteItem`, `getItem`) makes this a one-file change.

---

## 🛡️ Admin URL

`https://yoursite.com/#/admin` — also reachable via the tiny `·` button in the footer.
