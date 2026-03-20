# Indian Stock Dashboard

A dark-themed stock screener and portfolio tracker for Indian markets (NIFTY 50, Sensex, NIFTY Bank). Built with Next.js, TanStack Table, Recharts, and yahoo-finance2.

## Features

- Live quotes for NIFTY 50 / Sensex / NIFTY Bank stocks
- Filter by index, sector, and performance (below 3M high, near 52W low, etc.)
- Sort by price, market cap, day %, 1M/3M/6M change, and more
- Stock detail page with 6-month price chart
- Portfolio tracker with live P&L, day %, vs 1M/3M/6M, and sector allocation
- Upload portfolio from Groww CSV, Zerodha/CDSL XLSX, or any broker statement

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm (comes with Node.js)

---

## Start the Development Server

Open a terminal in the project folder and run:

```bash
cd C:\workspace\Stock-dashboard\stock-dashboard
npm run dev
```

The app will be available at: **http://localhost:3000**

The terminal will show:
```
▲ Next.js 15.x.x
- Local: http://localhost:3000
- Ready in Xs
```

> Stock data is fetched live from Yahoo Finance. The first load of the Portfolio page may take 10–20 seconds while prices are fetched for all holdings.

---

## Stop the Development Server

In the terminal where the server is running, press:

```
Ctrl + C
```

Confirm with `Y` if prompted.

---

## Production Build

To build and run an optimized production version:

```bash
# Step 1: Build
npm run build

# Step 2: Start
npm start
```

Production server also runs at **http://localhost:3000**. Stop it the same way: `Ctrl + C`.

---

## Pages

| URL | Description |
|-----|-------------|
| `http://localhost:3000` | Stock screener dashboard |
| `http://localhost:3000/portfolio` | Portfolio tracker (Kunal Portfolio + Upload) |
| `http://localhost:3000/stock/RELIANCE.NS` | Individual stock detail + chart |

---

## API Endpoints (internal)

| Endpoint | Description | Cache |
|----------|-------------|-------|
| `GET /api/stocks` | All NIFTY 50/Sensex/Bank quotes | 5 min |
| `GET /api/stock/[symbol]` | Single stock with 180-day history | Dynamic |
| `GET /api/portfolio-prices?symbols=...` | Live prices for portfolio symbols | 5 min |
| `GET /api/portfolio-performance?symbols=...` | 1M/3M/6M performance data | 1 hr |
