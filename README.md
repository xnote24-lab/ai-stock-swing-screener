# SwingScreen — NSE Swing Trading Screener

A full-stack web app that screens 25+ NSE stocks for swing trading opportunities using technical indicators.

## Features
- 📈 Real NSE stock data via Alpha Vantage API
- 🔍 Filter by: Above 50/200 DMA, RSI range, Volume breakout, Consolidation breakout
- ⭐ Watchlist with star button
- 📊 Chart modal with 30-day price history
- 💾 Smart file cache — loads instantly after first run
- 🌙 Dark theme

## Tech Stack
- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Node.js + Express (ESM)
- **Data:** Alpha Vantage API (free tier)

## Setup

### 1. Get a free Alpha Vantage API key
Visit https://www.alphavantage.co/support/#api-key

### 2. Add your API key
Open `backend/data/fetcher.js` and replace:
```js
const API_KEY = "YOUR_API_KEY_HERE";
```

### 3. Install & run backend
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:3001
```

### 4. Install & run frontend
```bash
cd frontend
npm install
npm run dev
# Opens http://localhost:5174
```

## First Run
First load fetches 25 stocks from Alpha Vantage (~6 minutes due to API rate limits).
After that, data loads from `cache.json` instantly on every restart.

## ⚠️ Disclaimer
For educational purposes only. Not SEBI registered. Not investment advice.
Data via Alpha Vantage with ~15 min delay.
