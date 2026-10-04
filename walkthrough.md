# FitWise AI — System Walkthrough & College Demonstration Guide

FitWise AI is a complete full-stack, AI-powered fitness, nutrition, diet, protein-tracking, workout generator, and AI food-decision assistant web application.

> **Motto:** *“Before you eat it, ask your AI.”*

---

## 🚀 Key Modules Built & Verified

```
FitWise AI Architecture
├── Frontend (React 18 + TypeScript + Vite + Tailwind CSS + Lucide Icons)
│   ├── Landing Page & 1-Click Demo Launcher
│   ├── 4-Step Interactive Onboarding Wizard (Biometrics, Goals, Diet, Workouts)
│   ├── Command Center Dashboard (Greeting, Live Macro Rings, Meals Checklist, Quick Ask)
│   ├── Food Logger (Natural Language AI Parsing & Manual Database Search)
│   ├── AI Food Guardian Hub (Pre-Eating Advisor, Craving Mode, Tomorrow Planner)
│   ├── Personalized Diet Plan (5 Meals + 1-Click Food Swapping Engine)
│   ├── Interactive Workout Tracker (Sets/Reps checklist, Rest Timer, Streak Confetti)
│   ├── Progress Analytics (14-Day Weight Trend SVG Chart, Calorie Adherence, Measurements)
│   ├── Grounded AI Fitness Coach (Interactive Chat Assistant)
│   └── Profile & Settings (Biometric Editor, Recalculation Engine, Dark/Light Mode)
│
└── Backend (Node.js + Express + TypeScript + Prisma ORM + SQLite)
    ├── Scientific Nutrition Engine (Mifflin-St Jeor BMR & TDEE Calculations)
    ├── Dual-Layer AI Service (Google Gemini LLM API + Offline Grounded Expert Heuristics)
    ├── Food Database (65+ Global Staple Foods pre-seeded)
    ├── Diet Service (Macro-Balanced 5-Meal Generation & Food Alternatives)
    ├── Workout Service (Gym, Home, Outdoor Splits & Streak Analytics)
    └── Progress Service (Historical Weight & Adherence Analytics)
```

---

## 🧪 Verification & Demonstration Results

### 1. Evidence-Based Mifflin-St Jeor Target Calculation
- Verified with user profile (25yo, 75kg, 178cm, Male, Moderately Active, Muscle Gain):
  - **BMR:** $10 \times 75 + 6.25 \times 178 - 5 \times 25 + 5 = 1743\text{ kcal}$
  - **TDEE:** $1743 \times 1.55 = 2701\text{ kcal}$
  - **Goal Adjusted:** $2650\text{ kcal}$ (+surplus for lean muscle)
  - **Protein Target:** $160\text{ g}$ (~2.1g/kg for muscle protein synthesis)
  - **Hydration Target:** $11\text{ glasses}$ (~2.75L based on 35ml/kg + active day)

### 2. Natural Language Food Logging
- **Input:** *"I ate 3 eggs, 2 chapatis and a bowl of dal"*
- **Result:**
  | Food Detected | Quantity | Calories | Protein | Carbs | Fat |
  |---|---|---|---|---|---|
  | Large Whole Egg | 3 | 216 kcal | 18.9g | 1.2g | 14.4g |
  | Whole Wheat Roti / Chapati | 2 | 208 kcal | 6.4g | 42.0g | 1.6g |
  | Yellow Moong Dal (Cooked) | 1 bowl | 157 kcal | 10.5g | 27.0g | 0.6g |
- Pre-confirmation editing allows users to adjust portions before saving into daily log.

### 3. AI Food Guardian ("Before you eat it, ask your AI")
- **Prompt:** *"Can I eat pizza tonight?"*
- **Advice Delivered:** Supportive, non-judgmental coaching considering live remaining calories (1,182 kcal remaining). Recommends 1 to 2 slices of thin crust, paired with lean protein skewers to hit remaining 34.8g protein target without guilt.

### 4. Food Craving Mode ("I'm Craving...")
- Provides instant 5-point analysis for cravings (Pizza, Burger, Chocolate, Ice Cream, Chips, Fried Food, Sweets):
  1. Fit assessment for today's calorie budget.
  2. Estimated nutritional impact.
  3. Controlled portion recommendation.
  4. High-satisfaction healthier smart swaps (e.g. Greek yogurt dark cocoa bowl for chocolate, air-fried chickpeas for chips).
  5. Evening balancing strategy.

### 5. Tomorrow Planner
- **Scenario:** *"Tomorrow I have a birthday party and I'll probably eat pizza and cake."*
- **Strategic Blueprint:** Pre-event protein front-loading, event buffet tactics, hydration pacing, and next-day return to normal eating without extreme fasting or guilt.

### 6. Diet Plan & 1-Click Food Replacement
- 5-meal breakdown: Breakfast, Morning Snack, Lunch, Evening Snack, Dinner.
- Clicking **"Replace"** on any food opens macro-matched alternatives (e.g. replacing eggs with paneer, tofu, or Greek yogurt with matched calories and protein).

### 7. Workout Tracker & Consistency Streak
- Interactive exercise checklist with set/rep targets and rest timers.
- Clicking **"Finish & Log Workout"** fires a particle confetti celebration and increments streak count.

### 8. Progress Analytics & Interactive Charts
- SVG Weight Trend Line Chart with 14-day history, starting weight, current weight, and goal comparison.
- Daily Calorie Adherence Bar Chart indicating on-target vs over/under target days.

---

## 🖥️ How to Run & Present

1. **Accessing the App:**
   - **Production Single-Port Mode:** [http://localhost:5000](http://localhost:5000)
   - **Vite Development Mode:** [http://localhost:3000](http://localhost:3000)
2. **Instant Demo Login:**
   - Click the **“1-Click Live Demo”** button on the Landing Page.
   - Pre-configured demo account: `demo@fitwise.ai` / `FitWise123!`
3. **Try the Core Concept:**
   - On the Dashboard, type in the AI Food Guardian box: *"Can I eat a burger tonight?"* and click **Ask Guardian**.
   - Navigate to **Log Food**, type *"2 eggs, 1 banana and a bowl of oatmeal"* in the Natural Language logger, and click **Analyze & Detect Foods**.
