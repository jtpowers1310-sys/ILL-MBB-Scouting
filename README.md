# Illinois MBB Opponent Scouting Dashboard

An interactive scouting tool for the University of Illinois Men's Basketball program. Search any Division I opponent and instantly generate a data-driven scouting report.

## Features

- **Team Search** — Autocomplete search across all ~360 D1 programs
- **Efficiency Metrics** — Adjusted Offensive/Defensive Efficiency and Tempo vs. D1 averages
- **Four Factors Analysis** — eFG%, Turnover Rate, Offensive Rebound %, and FT Rate with visual tendency bars
- **Radar Profile Chart** — Six-dimension visual snapshot of team identity
- **Auto-Generated Coaching Notes** — Actionable prep notes based on statistical thresholds
- **Side-by-Side Comparison** — Compare any two teams on key metrics
- **Season Selector** — Switch between 2022–2025 seasons

## Data Source

All data is sourced from [BartTorvik](https://barttorvik.com), a trusted public college basketball analytics platform used by programs across the country.

## Tech Stack

- **Next.js 14** (React framework)
- **Recharts** (radar + bar charts)
- **BartTorvik API** (public, no key required)
- **Vercel** (hosting)

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

Push to GitHub, then import the repo at [vercel.com](https://vercel.com). Zero configuration needed.

---

Built by Jonah Powers for the University of Illinois MBB Analytics Internship application.
