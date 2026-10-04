# 🚀 FitWise AI — Deployment Guide (Railway & Vercel)

Yeh guide aapko FitWise AI ko live internet par deploy karne ke liye 2 best options provide karti hai:
1. **Option 1 (Recommended): Railway All-in-One** (Sabse simple — Frontend, Backend aur Database ek hi platform par)
2. **Option 2: Frontend on Vercel + Backend on Railway** (High performance frontend on Vercel CDN)

---

## 📋 Step 0: GitHub Par Repository Push Karein

Aapka local Git repository initialize aur commit ho chuka hai. Bas GitHub par push karna hai:

1. [GitHub New Repository](https://github.com/new) par jayein.
2. Repository name daalein: `fitwise-ai`
3. Visibility: **Public** ya **Private** choose karein.
4. *"Initialize with README"* ko **UNCHECK** rakhein (kyunki code already ready hai).
5. "Create repository" button dabayein.
6. Apne terminal mein yeh commands run karein (Replace `cseds-0208` with your GitHub username):

```bash
git remote add origin https://github.com/cseds-0208/fitwise-ai.git
git push -u origin main
```

---

## 🌟 Option 1: Railway (All-in-One Full-Stack) — Recommended

Is option mein aapko sirf 1 service deploy karni hoti hai. Express backend hi Vite frontend aur REST API dono ko handle karega.

### Steps:
1. [Railway.app](https://railway.app/) par jayein aur GitHub se login karein.
2. Dashboard par **"New Project"** par click karein.
3. **"Deploy from GitHub repo"** select karein aur `fitwise-ai` repository choose karein.
4. Deployment start ho jayegi. Project card par click karein:
   - **Settings Tab:**
     - Scroll down karke **"Networking"** section mein **"Generate Domain"** par click karein. (Aapko `https://fitwise-ai-production.up.railway.app` jaisa live URL mil jayega).
   - **Variables Tab:**
     - Add following environment variables:
       - `NODE_ENV` = `production`
       - `DATABASE_URL` = `file:./dev.db`
       - `JWT_SECRET` = `fitwise-super-secure-production-jwt-key-2026`
       - *(Optional)* `GEMINI_API_KEY` = `your_gemini_key_if_you_have_one`
5. Railway automatic build complete karega (`railway.json` configuration ke according).
6. Generated URL open karein — aapki website live chal rahi hogi!

---

## ⚡ Option 2: Split Deployment (Frontend on Vercel + Backend on Railway)

Agar aap frontend ko Vercel ke ultra-fast CDN par aur backend API ko Railway par host karna chahte hain:

### Part A: Backend on Railway
1. [Railway.app](https://railway.app/) -> **"New Project"** -> **"Deploy from GitHub repo"** -> `fitwise-ai`.
2. Settings mein:
   - **Root Directory**: `backend` set karein.
   - **Build Command**: `npm install && npm run build && npx prisma db push && npm run prisma:seed`
   - **Start Command**: `node dist/server.js`
   - **Networking**: Click **"Generate Domain"** (e.g. `https://fitwise-backend.up.railway.app`).
3. Variables mein:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = `file:./dev.db`
   - `JWT_SECRET` = `fitwise-super-secure-production-jwt-key-2026`
4. Deploy hone ke baad apna backend URL copy karein: `https://fitwise-backend.up.railway.app`.

### Part B: Frontend on Vercel
1. [Vercel.com](https://vercel.com/) par jayein aur GitHub se login karein.
2. **"Add New Project"** par click karein aur `fitwise-ai` repository import karein.
3. Configure Project:
   - **Root Directory**: Edit par click karein aur `frontend` select karein.
   - **Framework Preset**: `Vite` (automatic detect ho jayega).
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. **Environment Variables**:
   - Key: `VITE_API_URL`
   - Value: `https://fitwise-backend.up.railway.app/api` *(Apna Part A wala Railway URL daalein with `/api`)*
5. Click **"Deploy"**.
6. 1 minute mein aapka frontend live URL (`https://fitwise-ai.vercel.app`) ready ho jayega!
   *(Note: SPA page-refresh fix ke liye `vercel.json` already project mein added hai).*

---

## 🎯 Verification Checklist Post-Deployment

- [ ] Landing page loads with dark/light theme
- [ ] Click **"1-Click Demo Login"** (Email: `demo@fitwise.ai`, Password: `FitWise123!`)
- [ ] Dashboard shows Alex Rivera's calories, protein, water rings
- [ ] Food Guardian test: Ask *"Can I eat pizza tonight?"*
- [ ] Diet Plan: Test 1-click **"Replace Food"**
- [ ] Workout Tracker: Mark exercise done & check streak animation
