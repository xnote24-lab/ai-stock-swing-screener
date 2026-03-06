import express from "express";
import { getStocks, getStock, getCache } from "../data/fetcher.js";

const router = express.Router();

// ✅ IMPORTANT: Specific routes MUST come before "/:symbol"
// Express matches top-to-bottom — put exact paths first

// GET /api/stocks/status
router.get("/status", (req, res) => {
  const { lastUpdated, isLoading, stocks } = getCache();
  res.json({
    lastUpdated,
    isLoading,
    stockCount: stocks.length,
    dataSource: "Yahoo Finance NSE (.NS)",
  });
});

// GET /api/stocks/sectors
router.get("/sectors", (req, res) => {
  const { stocks } = getCache();
  const sectors = ["All", ...new Set(stocks.map((s) => s.sector))].sort();
  res.json(sectors);
});

// GET /api/stocks
router.get("/", async (req, res) => {
  try {
    const {
      force,
      above_dma,
      min_rsi,
      max_rsi,
      volume_breakout,
      sector,
      consolidation_breakout,
    } = req.query;

    if (force === "true") {
      const { isLoading } = getCache();
      if (!isLoading) {
        getStocks(true).catch((e) => console.error("Force refresh error:", e.message));
      }
    }

    const { stocks, lastUpdated, isLoading } = getCache();
    let result = [...stocks];

    if (above_dma === "true")            result = result.filter((s) => s.aboveDMA50 && s.aboveDMA200);
    if (min_rsi)                         result = result.filter((s) => s.rsi != null && s.rsi > parseFloat(min_rsi));
    if (max_rsi)                         result = result.filter((s) => s.rsi != null && s.rsi < parseFloat(max_rsi));
    if (volume_breakout === "true")      result = result.filter((s) => s.volumeRatio >= 1.5);
    if (sector && sector !== "All")      result = result.filter((s) => s.sector === sector);
    if (consolidation_breakout === "true") result = result.filter((s) => s.consolidationBreakout);

    res.json({
      total: result.length,
      lastUpdated,
      isLoading,
      dataSource: "Yahoo Finance (NSE - 15min delay)",
      stocks: result.map(({ candles, ...rest }) => rest),
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stock data", detail: err.message });
  }
});

// GET /api/stocks/:symbol  ← must be LAST, catches everything else
router.get("/:symbol", async (req, res) => {
  try {
    const stock = await getStock(req.params.symbol);
    if (!stock) return res.status(404).json({ error: `Stock "${req.params.symbol}" not found` });
    res.json(stock);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stock", detail: err.message });
  }
});

export default router;
