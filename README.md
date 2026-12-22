# Elwell App — Full-Stack React + Node.js + PostgreSQL Platform

**Product Owner:** Elwell Hub × Domari  
**Tagline:** *Better health. Better life.*  
**Market & Languages:** Rwanda — English (`EN`) & Kinyarwanda (`RW`)

## Architecture

```text
ELWELL/
├── package.json              # Root scripts to install, run, build & test full stack
├── database/
│   └── schema.sql            # 22-table normalized PostgreSQL schema (Section 21)
├── server/                   # Node.js + Express + TypeScript REST API (port 4000)
│   └── src/
│       ├── index.ts          # Express server (Helmet, CORS, /api/health)
│       ├── data/foods.ts     # Verified Rwandan Food Composition DB (RW-FCT-2026.2)
│       ├── data/store.ts     # Persistent JSON store + PostgreSQL-ready layer
│       ├── engine/nutrition.ts      # Deterministic Mifflin-St Jeor, Pathways, Safety, Meal Planner
│       ├── engine/assistant.ts      # Bilingual EN/RW AI Assistant + Sec 19.1 Guardrails
│       ├── engine/nutrition.test.ts # Clinical & nutritional safety test suite
│       └── routes/api.ts     # Full REST API for Client, Dietitian & Admin portals
└── client/                   # React 19 + Vite + TypeScript Web App (port 5173)
    └── src/
        ├── App.tsx           # Shell, Portal Switcher, EN/RW toggle, Modals, PDF print
        ├── index.css         # Botanical Emerald + Harvest Gold + Lake Kivu Teal + Terracotta
        ├── api/client.ts     # Typed API client (/api proxied to localhost:4000)
        ├── components/       # Shared UI (MealCard, ProgressBar, WeightChart, Modal)
        └── pages/            # All 13 interactive views (Client, Dietitian, Admin)
```

## Running Locally

1. **Install Node.js LTS** (if not installed):
   ```powershell
   winget install OpenJS.NodeJS.LTS
   ```
2. **Install dependencies:**
   ```powershell
   npm install
   npm run install:all
   ```
3. **Run Clinical Safety Tests:**
   ```powershell
   npm test
   ```
4. **Start both Node.js API (port 4000) & React App (port 5173):**
   ```powershell
   npm run dev
   ```
   Open **http://localhost:5173** in your browser.
