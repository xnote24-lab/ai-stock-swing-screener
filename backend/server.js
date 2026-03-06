import express from "express";
import cors from "cors";
import stockRoutes from "./routes/stocks.js";
import { getStocks } from "./data/fetcher.js";

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use((req, _, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

app.use("/api/stocks", stockRoutes);
app.get("/health", (_, res) => res.json({ status: "ok" }));
app.use((_, res) => res.status(404).json({ error: "Not found" }));

// Start server FIRST, then trigger background fetch
app.listen(PORT, () => {
  console.log(`\n✅ Backend running → http://localhost:${PORT}`);
  console.log(`   Test: curl http://localhost:${PORT}/health\n`);
  // Kick off background data fetch — non-blocking
  getStocks(false);
});
