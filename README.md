# FitWise AI — AI-Powered Fitness, Nutrition & Food Guardian

> **“Before you eat it, ask your AI.”**  
> *A full-stack personalized fitness, nutrition, diet, protein-tracking, workout, and AI food-decision web application.*

---

## 🌟 Overview

**FitWise AI** helps users worldwide make mindful, stress-free nutrition and fitness decisions. Instead of encouraging extreme restriction or shaming food choices, FitWise AI acts as a supportive 24/7 coach: it computes personalized daily targets using verified equations, generates balanced meal and workout plans, logs food via natural language, and evaluates cravings against your live remaining macros *before* you eat.

### 🔑 Key Pillars

1. **Deterministic Nutrition Engine:** BMR (Mifflin-St Jeor), TDEE, calorie targets, macronutrient splits, and hydration targets are calculated in backend TypeScript code—never hallucinated by an LLM.
2. **Dual-Layer AI Service:** Integrates **Google Gemini API** when `GEMINI_API_KEY` is configured, with a built-in domain-expert heuristic fallback engine so the app remains fully functional even without an API key or internet access.
3. **AI Food Guardian:** Non-judgmental, pre-eating guidance evaluated against your goal, dietary preferences, allergies, and real-time remaining calories and protein.
4. **Craving Mode & Tomorrow Planner:** 5-point craving breakdowns with healthier high-protein swaps and social-event balance strategies (no skipping meals or crash dieting).
5. **1-Click Smart Food Swapping:** Replace individual items in your 5-meal daily diet plan with macro-matched alternatives.
6. **Zero-Setup Database:** Portable SQLite database managed by Prisma ORM (17 relational models), pre-seeded with **67 global staple foods**, sample workout splits, 14 days of progress history, and a 1-click Demo Account.

---

## 🏗️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite 6, Tailwind CSS, Lucide Icons, Canvas Confetti |
| **Backend** | Node.js, Express.js, TypeScript, REST API, Zod |
| **Database & ORM** | SQLite, Prisma ORM 5.22 (17 relational models) |
| **AI Layer** | Google Gemini API (optional) + Offline Grounded Nutrition Heuristic Engine |
| **Authentication** | JWT (JSON Web Tokens), bcryptjs password hashing |
| **Deployment** | Railway (`railway.json`), Render (`render.yaml`), Vercel (`frontend/vercel.json`) |

---

## 📁 Project Structure

```text
life Rpg/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # 17 Prisma models (SQLite)
│   │   └── dev.db               # Pre-seeded SQLite database
│   ├── src/
│   │   ├── config/              # App configuration
│   │   ├── controllers/         # Request handlers (auth, profile, food, meal, diet, workout, progress, ai)
│   │   ├── middleware/          # JWT auth, error handling, validation
│   │   ├── prisma/              # Prisma client & seed script (67 foods + demo user)
│   │   ├── routes/              # REST API route definitions
│   │   ├── services/            # nutritionEngine, dietService, workoutService, aiService
│   │   ├── utils/               # Shared helpers
│   │   ├── app.ts               # Express app, CORS, health check & static frontend serving
│   │   └── server.ts            # Server entry point (default port 5000)
│   ├── .env.example             # Backend environment template
│   └── package.json
├── frontend/
│   ├── public/                  # Static assets
│   ├── src/
│   │   ├── components/          # 14 modular views & UI components
│   │   ├── context/             # ThemeContext (Dark/Light mode)
│   │   ├── services/            # Typed API client (api.ts)
│   │   └── types/               # Shared TypeScript interfaces
│   ├── .env.example             # Frontend environment template
│   ├── vercel.json              # SPA rewrite config for Vercel
│   ├── vite.config.ts           # Dev server (port 3000) with /api proxy to :5000
│   └── package.json
├── DEPLOYMENT.md                # Step-by-step Railway & Vercel deployment guide
├── railway.json                 # Railway build/start config
├── render.yaml                  # Render blueprint config
└── package.json                 # Root helper scripts
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites

- **Node.js** v18+
- **npm** (included with Node.js)

> **Windows PowerShell Note:** If running `npm` or `npx` triggers a script-execution error, use `npm.cmd` and `npx.cmd` instead.

### 2. Install Dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Environment Configuration

Copy `backend/.env.example` to `backend/.env` and customize as needed:

```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="replace-with-a-strong-secret-key"
NODE_ENV="development"
# Optional: Enable live Google Gemini LLM responses
# GEMINI_API_KEY="your_gemini_api_key_here"
```

*If `GEMINI_API_KEY` is omitted, the built-in nutrition heuristic engine runs automatically.*

For split deployments (e.g., frontend on Vercel and backend on Railway), copy `frontend/.env.example` to `frontend/.env` and set:

```env
VITE_API_URL=https://your-backend-domain/api
```

*By default, the frontend uses the relative `/api` path, which works automatically with both the Vite dev proxy and single-port production serving.*

### 4. Initialize & Seed the Database

```bash
cd backend
npx prisma db push
npm run prisma:seed
```

This creates the SQLite schema, seeds **67 global foods**, and sets up the demo account (`demo@fitwise.ai`).

### 5. Run the Application

#### Option A: Development Mode (Two Terminals)

**Terminal 1 — Backend (Port 5000):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (Port 3000):**
```bash
cd frontend
npm run dev
```

Open **http://localhost:3000** in your browser. Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

#### Option B: Production Single-Port Mode (Port 5000)

From the project root:
```bash
npm run build
npm run start
```

Open **http://localhost:5000** in your browser. Express serves both the REST API and the built frontend (`frontend/dist`).

---

## 🧭 Demo Evaluation Account

For quick testing or live demonstrations:

- **Email:** `demo@fitwise.ai`
- **Password:** `FitWise123!`
- Or click **“1-Click Live Demo”** on the Landing Page.

---

## 📱 Application Modules & Pages

1. **Landing Page** — Overview of FitWise AI, core concept showcase, and 1-click demo login.
2. **Auth & 4-Step Onboarding** — Sign up/login plus biometrics, goals (`fat_loss`, `muscle_gain`, `weight_gain`, `maintenance`, `general_fitness`), diet preferences, allergies, cuisine, budget, and workout setup.
3. **Dashboard** — Personalized greeting, daily Calories/Protein/Carbs/Fat/Water targets with progress indicators, quick Food Guardian input, today's meals checklist, and workout preview.
4. **Nutrition** — Detailed macro breakdown and daily remaining budget.
5. **Food Logger** —
   - *Natural Language Logger:* e.g., *"I ate 3 eggs, 2 chapatis and a bowl of dal"* — parsed against the food database with editable confirmation before saving.
   - *Manual Search:* Search/filter by category and cuisine, choose serving size and quantity, log to any of 5 meals, edit, or delete entries.
6. **Personalized Diet Plan** — Daily 5-meal schedule (Breakfast, Morning Snack, Lunch, Evening Snack, Dinner) with **1-click “Replace Food”** macro-matched alternatives.
7. **AI Food Guardian Hub** —
   - *Food Guardian:* Pre-eating advice tailored to live remaining calories and protein.
   - *“I’m Craving…” Mode:* Feasibility check, macro impact, portion guidance, healthier swaps, and rest-of-day balance tips.
   - *Tomorrow Planner:* Balanced event/party strategies without extreme restriction.
8. **Workout Tracker** — Tailored splits for Gym/Home/Outdoor, sets/reps/rest timers, difficulty tags, exercise completion tracking, and streak progress.
9. **Progress Analytics** — 14-day weight trend charts, daily adherence tracking, and body measurement logs (waist, chest, arms, hips).
10. **AI Fitness Assistant** — Profile-aware conversational Q&A for meals, post-workout recovery, substitutions, and budget tips.
11. **Profile & Settings** — Update onboarding details, recalculate targets, toggle Dark/Light theme, and view the medical disclaimer.

---

## 🔌 REST API Overview

Base URL: `/api` (Health check: `GET /api/health`)

| Prefix | Endpoints |
|---|---|
| **`/api/auth`** | `POST /register`, `POST /login`, `POST /demo-login`, `GET /me` |
| **`/api/profile`** | `POST /onboarding`, `PUT /update` |
| **`/api/foods`** | `GET /meta`, `GET /`, `GET /:id`, `POST /custom` |
| **`/api/meals`** | `GET /daily`, `POST /item`, `POST /items-batch`, `PUT /item/:id`, `DELETE /item/:id`, `POST /water` |
| **`/api/diet`** | `GET /active`, `POST /generate`, `GET /alternatives/:itemId`, `POST /replace/:itemId` |
| **`/api/workouts`** | `GET /active`, `POST /generate`, `POST /session`, `GET /stats` |
| **`/api/progress`** | `POST /log`, `GET /history` |
| **`/api/ai`** | `POST /parse-food`, `POST /food-guardian`, `POST /craving`, `POST /tomorrow-plan`, `POST /chat`, `GET /history` |

*All routes except `/api/health`, `/api/auth/{register,login,demo-login}`, and read-only `/api/foods` endpoints require a `Bearer <JWT>` token.*

---

## 🗄️ Database Schema (Prisma / SQLite)

The database defines **17 models** in `backend/prisma/schema.prisma`:

- **User & Profile:** `User`, `UserProfile`, `NutritionTarget`
- **Food & Tracking:** `Food`, `MealLog`, `MealLogItem`, `WaterLog`
- **Diet Planning:** `DietPlan`, `DietMeal`, `DietMealItem`
- **Workouts:** `WorkoutPlan`, `WorkoutDay`, `WorkoutExercise`, `WorkoutSession`
- **Progress & AI:** `ProgressLog`, `AIConversation`, `AIMessage`

---

## 🧮 Nutrition Calculation Logic

Implemented deterministically in `backend/src/services/nutritionEngine.ts`:

- **BMR (Mifflin-St Jeor):**
  - Male: `10 × weight(kg) + 6.25 × height(cm) − 5 × age + 5`
  - Female: `10 × weight(kg) + 6.25 × height(cm) − 5 × age − 161`
  - Other: midpoint (`− 78`)
- **TDEE:** `BMR × activityMultiplier` (`1.2` sedentary to `1.9` extra active)
- **Goal Adjustments:**
  - `fat_loss`: `TDEE − 450 kcal` (`2.0 g/kg` protein)
  - `muscle_gain`: `TDEE + 275 kcal` (`2.0 g/kg` protein)
  - `weight_gain`: `TDEE + 500 kcal` (`1.8 g/kg` protein)
  - `maintenance` / `general_fitness`: `TDEE` (`1.6 g/kg` protein)

---

## ☁️ Deployment

Ready-to-use deployment configurations are included for:

- **Railway** (all-in-one or backend-only) — [`railway.json`](railway.json)
- **Vercel** (frontend SPA) — [`frontend/vercel.json`](frontend/vercel.json)
- **Render** (blueprint) — [`render.yaml`](render.yaml)

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for full step-by-step deployment instructions.

---

## 🩺 Medical Disclaimer

*Nutrition and calorie estimates are approximate and for general fitness purposes. FitWise AI does not provide medical diagnosis or treatment. Always consult a qualified healthcare professional before starting any significant diet or exercise program.*
