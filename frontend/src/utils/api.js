const BASE = "/api/stocks";

function buildQuery(filters, force) {
  const params = new URLSearchParams();
  if (force)                          params.set("force", "true");
  if (filters.aboveDMA)               params.set("above_dma", "true");
  if (filters.volumeBreakout)         params.set("volume_breakout", "true");
  if (filters.consolidationBreakout)  params.set("consolidation_breakout", "true");
  if (filters.minRSI)                 params.set("min_rsi", filters.minRSI);
  if (filters.maxRSI)                 params.set("max_rsi", filters.maxRSI);
  if (filters.sector && filters.sector !== "All") params.set("sector", filters.sector);
  return params.toString();
}

export async function fetchStocks(filters = {}, force = false) {
  const q   = buildQuery(filters, force);
  const url = q ? `${BASE}?${q}` : BASE;

  // Use AbortController with 10s timeout — prevents socket hang up
  const controller = new AbortController();
  const timeout    = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === "AbortError") {
      // Timeout — return empty loading state instead of crashing
      return { stocks: [], total: 0, isLoading: true, lastUpdated: null };
    }
    throw err;
  }
}

export async function fetchSectors() {
  const controller = new AbortController();
  const timeout    = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${BASE}/sectors`, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) return ["All"];
    return res.json();
  } catch {
    clearTimeout(timeout);
    return ["All"];
  }
}

export async function fetchStatus() {
  const controller = new AbortController();
  const timeout    = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${BASE}/status`, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) return { isLoading: false, stockCount: 0 };
    return res.json();
  } catch {
    clearTimeout(timeout);
    return { isLoading: false, stockCount: 0 };
  }
}

// Alias for single stock fetch used by ChartModal
export async function fetchStock(symbol) {
  const controller = new AbortController();
  const timeout    = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`/api/stocks/${symbol}`, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  } catch (err) {
    clearTimeout(timeout);
    return null;
  }
}
