# Pocket Planner Web Client

React + Vite dashboard that visualises Firebase data (transactions, budgets, insights) and talks to the Python analytics service for rollups.

## Getting Started

```bash
cd web
npm install
cp env.example .env # update with your Firebase + analytics service details
npm run dev
```

### Features

- Anonymous Firebase Auth bootstrap so testers can get started quickly.
- Real-time Firestore listeners for `transactions` and `budgets`.
- Manual transaction form for quick data capture while SMS ingestion comes online.
- Insight panel powered by the FastAPI microservice (`VITE_ANALYTICS_SERVICE_URL`).
- Falls back to mock data if Firebase env vars are missing.

### Build & Deploy

```bash
npm run build
firebase deploy --only hosting
```

The site is already referenced inside `firebase.json` as `money-manager-web`. Adjust as needed.
