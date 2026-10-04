# FitWise AI — AI-Powered Fitness, Nutrition & Food Guardian

> **“Before you eat it, ask your AI.”**  
> *A full-stack intelligent fitness, nutrition, diet, protein-tracking, workout, and AI food-decision assistant web application.*

---

## 🌟 Overview & College Project Presentation

FitWise AI is built to empower individuals worldwide to make mindful, stress-free nutritional decisions. Rather than preaching extreme restriction or shaming users for eating junk food, FitWise AI acts as a 24/7 personal coach: calculating personalized targets, recommending balanced meal plans, tracking intake through natural language, and contextualizing cravings before you take a bite.

### 🔑 Key Pillars
1. **Evidence-Based Deterministic Engine:** Mathematical calculations (Mifflin-St Jeor BMR, TDEE, macronutrient splits, water hydration) are computed in the backend with verified formulas, not hallucinated by AI.
2. **Dual-Layer AI Service:** Powered by Google Gemini LLM when an API key is provided, with an intelligent offline verified nutrition expert heuristic engine for 100% demo uptime and resilience.
3. **AI Food Guardian:** Non-judgmental, contextual evaluation of planned foods against real-time remaining calories and protein.
4. **Food Craving Mode & Tomorrow Planner:** 5-point craving blueprints and social event survival plans without extreme fasting.
5. **Smart Food Swapping:** Replace individual foods in your daily 5-meal diet plan with macro-matched alternatives in 1 click.
6. **Zero-Setup Database:** SQLite with Prisma ORM pre-seeded with 65+ global staple foods, customized workout splits, and a 1-click Demo Account.

---

## 🏗️ Architecture & Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Tailwind CSS, Lucide Icons, Canvas Confetti, Vite |
| **Backend** | Node.js, Express.js, TypeScript, REST API architecture |
| **Database & ORM** | SQLite, Prisma ORM 5.22 |
| **AI Integration** | Google Gemini LLM API + Offline Grounded Expert Nutrition Engine |
| **Authentication** | JSON Web Tokens (JWT), Bcrypt password hashing |
| **Deployment** | Self-contained, portable Windows / Linux / macOS support |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm** (included with Node.js)

### 2. Environment Configuration
The backend comes pre-configured with a default `.env` file in `backend/.env`:
```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="fitwise-ultra-secure-jwt-key-2026"
NODE_ENV="development"
# Optional: Add your Google Gemini API key to enable live Gemini LLM queries
# GEMINI_API_KEY="your_api_key_here"
```
*(Note: If `GEMINI_API_KEY` is omitted, the built-in domain-expert nutrition heuristic engine runs automatically with zero downtime!)*

### 3. Database Initialization & Seeding
From the project root:
```powershell
# In backend directory:
cd backend
npx.cmd prisma db push
npx.cmd tsx src/prisma/seed.ts
```
*This populates 65+ global foods, sample workout templates, and pre-configures the demo evaluator account (`demo@fitwise.ai`).*

### 4. Running the Application

#### Option A: Running Backend and Frontend Concurrently
**Terminal 1 (Backend):**
```powershell
cd backend
npm.cmd run dev
# Server starts at http://localhost:5000
```

**Terminal 2 (Frontend):**
```powershell
cd frontend
npm.cmd run dev
# Vite dev server starts at http://localhost:5173
```

#### Option B: Production Build (Single Port Mode)
```powershell
# Build both frontend and backend:
npm.cmd run build

# Start backend (serves frontend static assets automatically on port 5000):
npm.cmd run start
# Open http://localhost:5000 in your browser!
```

---

## 🧭 Live Demo Evaluation Account

For instant presentation without typing forms:
- **Email:** `demo@fitwise.ai`
- **Password:** `FitWise123!`
- *Or simply click **“1-Click Live Demo”** on the Landing Page!*

---

## 📱 Application Modules & Pages

1. **Landing Page:** Hero presentation, core concept showcase, 1-click demo button, feature cards.
2. **User Onboarding (4 Steps):** Biometrics (Age, Gender, Height, Weight), Goals (Fat Loss, Muscle Gain, etc.), Dietary Preferences & Allergies, Workout Schedule & Location.
3. **Dashboard:** Greeting, daily macro target cards (Calories, Protein, Carbs, Fat, Water) with visual progress bars, Food Guardian Quick Ask input box, today's meals checklist, and scheduled workout preview.
4. **AI Food Guardian Hub:**
   - *Tab 1 (Food Guardian):* Pre-eating advisor analyzing planned meals against live remaining macros.
   - *Tab 2 (“I’m Craving…”):* 5-point craving breakdown with smart high-protein swaps.
   - *Tab 3 (Tomorrow Planner):* Event survival plans for parties, buffets, and celebrations.
5. **Food Logger:**
   - *Natural Language AI Logger:* Enter phrases like *"I ate 3 eggs, 2 chapatis and a bowl of dal"*; AI parses items and computes macros for review before logging.
   - *Manual Database Search:* Filter by category/cuisine, select multiplier, and log to any of the 5 daily meals.
6. **Personalized Diet Plan:** 5-meal daily schedule with 1-click **“Replace Food”** modal offering macro-matched alternative foods.
7. **Workout Split & Tracker:** Interactive exercise checklist with sets, reps, rest timers, difficulty badges, and workout streak tracker with confetti celebration.
8. **Progress Analytics:** Interactive SVG charts for 14-day weight trends, daily caloric adherence bars, and body measurement logs (waist, chest, arms, hips).
9. **AI Fitness Coach:** Conversational assistant grounded with user profile data for Q&A on substitutions, budget meals, and recovery.
10. **Profile & Settings:** Edit biometrics, change fitness goals, toggle Dark/Light theme, view medical disclaimer.

---

## 🩺 Medical Disclaimer
*Nutrition and calorie estimates are approximate and for general fitness purposes only. FitWise AI does not provide medical diagnosis, treatment, or clinical advice. Consult a healthcare professional before undertaking significant dietary or workout changes.*
