# 🚀 FitWise AI — Deployment Guide (Vercel All-in-One)

## ⭐ Recommended: All-in-One on Vercel (Free, Easiest)

This repository is pre-configured with [`vercel.json`](vercel.json) and [`api/index.js`](api/index.js) so both the **React frontend** and the **Express + Prisma API** deploy together as a single free Vercel project — **no separate Railway or database setup required**.

> **Database note:** On Vercel serverless, the bundled SQLite database (`backend/prisma/dev.db` with 67 global foods and the `demo@fitwise.ai` account) is automatically copied to writable `/tmp/fitwise-dev.db` on cold start. The demo account and all 67 foods always work; new signups and logged entries persist within a warm instance and reset on cold starts/redeploys. *(For permanent storage across redeploys, switch Prisma to a free Postgres database such as Neon or Supabase and set `DATABASE_URL`.)*

### Step-by-Step Vercel Setup

1. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
2. Select **`cseds-0208/fitwise-ai`** and click **Import**.
3. Keep these settings:
   - **Framework Preset:** `Other` (auto-detected from `vercel.json`)
   - **Root Directory:** `./` *(leave at repo root — do **not** set to `frontend`)*
   - **Build / Install / Output commands:** leave defaults (already configured in `vercel.json`)
4. **Environment Variables** *(add under "Environment Variables")*:
   - `NODE_ENV` = `production`
   - `JWT_SECRET` = `fitwise-super-secure-production-jwt-key-2026` *(or any random secret string)*
   - *(Optional)* `GEMINI_API_KEY` = your Google Gemini API key (if omitted, the offline heuristic AI engine runs automatically)
5. Click **Deploy**.
6. Wait ~2 minutes — Vercel will build both `backend` and `frontend` and give you a live `https://*.vercel.app` URL!

### Post-Deploy Quick Check

- Open `https://<your-app>.vercel.app/api/health` → should return `{ "status": "ok", ... }`
- Open `https://<your-app>.vercel.app` → landing page loads
- Click **1-Click Live Demo** → logs in as **Alex Rivera** (`demo@fitwise.ai` / `FitWise123!`)
- Ask Food Guardian: *"Can I eat pizza tonight?"*
- Test Diet Plan → **Replace Food** swap

---

## Alternative: Railway / Render (Persistent Single Container)

Both [`railway.json`](railway.json) and [`render.yaml`](render.yaml) are also fixed to run `npx prisma generate` before `tsc` build (`npm run build`), using the committed SQLite database (`backend/prisma/dev.db`).
- **Environment variables:** `NODE_ENV=production`, `DATABASE_URL=file:./dev.db`, `JWT_SECRET=<strong-secret>`, optional `GEMINI_API_KEY`.
- **Start command:** `npm run start`.
