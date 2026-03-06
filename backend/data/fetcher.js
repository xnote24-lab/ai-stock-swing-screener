import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import NSE_SYMBOLS from "./symbols.js";
import { calcSMA, calcRSI, calcAvgVolume, isConsolidationBreakout, calcPotentialUpside } from "./indicators.js";

const __dirname  = path.dirname(fileURLToPath(import.meta.url));
const CACHE_FILE = path.join(__dirname, "cache.json");
const API_KEY    = process.env.ALPHA_VANTAGE_KEY || "956IWXKXB5OQ0O0X";
const sleep      = (ms) => new Promise((r) => setTimeout(r, ms));

let cache = { stocks: [], lastUpdated: null, isLoading: false };

// ── File cache ──────────────────────────────────────────────
function loadFileCache() {
  try {
    if (!fs.existsSync(CACHE_FILE)) return null;
    const data = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8"));
    const ageMs = Date.now() - new Date(data.lastUpdated).getTime();
    if (data.stocks?.length > 0 && ageMs < 24 * 60 * 60 * 1000) {
      console.log(`📂 Loaded ${data.stocks.length} stocks from cache.json`);
      return data;
    }
  } catch (e) { /* ignore */ }
  return null;
}

function saveFileCache(stocks) {
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify({ stocks, lastUpdated: new Date().toISOString() }));
    console.log(`💾 Saved ${stocks.length} stocks to cache.json`);
  } catch (e) { console.warn("Cache save failed:", e.message); }
}

// ── Alpha Vantage ───────────────────────────────────────────
async function fetchAlphaVantage(symbol) {
  const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}.BSE&outputsize=full&apikey=${API_KEY}`;
  const res  = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (json["Error Message"]) throw new Error(`Symbol not found`);
  if (json["Note"] || json["Information"]) throw new Error("RATE_LIMIT");
  const ts = json["Time Series (Daily)"];
  if (!ts || Object.keys(ts).length === 0) throw new Error("No data");
  return Object.entries(ts)
    .map(([date, v]) => ({
      date,
      open:   +parseFloat(v["1. open"]).toFixed(2),
      high:   +parseFloat(v["2. high"]).toFixed(2),
      low:    +parseFloat(v["3. low"]).toFixed(2),
      close:  +parseFloat(v["4. close"]).toFixed(2),
      volume: parseInt(v["5. volume"]) || 0,
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

function buildStock(meta, candles) {
  if (!candles || candles.length < 50) return null;
  const closes  = candles.map((d) => d.close);
  const volumes = candles.map((d) => d.volume);
  const latest  = candles[candles.length - 1];
  const prev    = candles[candles.length - 2];
  const price   = latest.close;
  const dma50   = calcSMA(closes, 50);
  const dma200  = calcSMA(closes, 200);
  const rsi     = calcRSI(closes, 14);
  const avgVol  = calcAvgVolume(volumes, 20);
  const curVol  = latest.volume || 0;
  const high52w = +Math.max(...closes).toFixed(2);
  const low52w  = +Math.min(...closes).toFixed(2);
  const change  = prev?.close ? +(((price - prev.close) / prev.close) * 100).toFixed(2) : 0;
  const volRatio = avgVol ? +(curVol / avgVol).toFixed(2) : 0;
  return {
    symbol: meta.symbol.replace(".NS", ""),
    yahooSymbol: meta.symbol,
    name: meta.name, sector: meta.sector,
    price, change, dma50, dma200, rsi,
    volume: curVol, avgVolume: avgVol, volumeRatio: volRatio,
    high52w, low52w,
    aboveDMA50:  dma50  ? price > dma50  : false,
    aboveDMA200: dma200 ? price > dma200 : false,
    consolidationBreakout: isConsolidationBreakout(closes, price),
    potentialUpside: calcPotentialUpside(price, high52w),
    candles: candles.slice(-30),
    lastUpdated: new Date().toISOString(),
  };
}

// ── Background fetch — never blocks Express routes ──────────
async function runBackgroundFetch() {
  const toFetch = NSE_SYMBOLS.slice(0, 25);
  console.log(`\n🚀 Background fetch started: ${toFetch.length} stocks from Alpha Vantage`);
  console.log(`   Stocks appear one by one every 15s\n`);

  for (let i = 0; i < toFetch.length; i++) {
    const meta = toFetch[i];
    const sym  = meta.symbol.replace(".NS", "");
    try {
      const candles = await fetchAlphaVantage(sym);
      const stock   = buildStock(meta, candles);
      if (stock) {
        cache.stocks      = [...cache.stocks, stock];
        cache.lastUpdated = new Date().toISOString();
        console.log(`  ✅ [${i+1}/${toFetch.length}] ${sym.padEnd(14)} ₹${stock.price} | RSI ${stock.rsi}`);
      }
    } catch (err) {
      if (err.message === "RATE_LIMIT") {
        console.log(`\n⚠️  API daily limit hit after ${cache.stocks.length} stocks — saving`);
        break;
      }
      console.error(`  ❌ [${i+1}/${toFetch.length}] ${sym}: ${err.message}`);
    }

    if (i < toFetch.length - 1) {
      process.stdout.write(`  ⏳ Waiting 15s before next stock...\r`);
      await sleep(15000);
    }
  }

  saveFileCache(cache.stocks);
  cache.isLoading = false;
  console.log(`\n✅ Fetch complete — ${cache.stocks.length} stocks ready\n`);
}

// ── Public ──────────────────────────────────────────────────
export function getCache() { return cache; }

export async function getStocks(force = false) {
  // 1. Use file cache if fresh
  if (!force) {
    const fc = loadFileCache();
    if (fc) {
      cache.stocks      = fc.stocks;
      cache.lastUpdated = fc.lastUpdated;
      return cache.stocks;
    }
  }
  // 2. Start background fetch if not already running
  if (!cache.isLoading) {
    cache.isLoading = true;
    // setImmediate ensures Express finishes starting before fetch begins
    setImmediate(() => {
      runBackgroundFetch().catch((err) => {
        console.error("Fatal fetch error:", err.message);
        cache.isLoading = false;
      });
    });
  }
  return cache.stocks; // Returns instantly (empty on first run, fills gradually)
}

export async function getStock(symbol) {
  const hit = cache.stocks.find((s) => s.symbol === symbol.toUpperCase());
  if (hit) return hit;
  const meta = NSE_SYMBOLS.find((s) => s.symbol === `${symbol.toUpperCase()}.NS`);
  if (!meta) return null;
  try {
    const candles = await fetchAlphaVantage(symbol.toUpperCase());
    return buildStock(meta, candles);
  } catch { return null; }
}
