import React, { useState } from "react";
import FilterBar from "./components/FilterBar";
import StockTable from "./components/StockTable";
import ChartModal from "./components/ChartModal";
import { useStocks } from "./hooks/useStocks";

function StatCard({ label, value, sub, accent }) {
  return (
    <div className="bg-panel border border-border rounded-xl p-4">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className={`text-2xl font-display font-bold ${accent || "text-white"}`}>{value}</div>
      {sub && <div className="text-xs text-gray-600 mt-0.5">{sub}</div>}
    </div>
  );
}

export default function App() {
  const {
    stocks, sectors, loading, backendLoading, error, total,
    lastUpdated, dataSource,
    filters, setFilters,
    forceRefresh,
  } = useStocks();

  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [watchlist, setWatchlist] = useState(new Set());
  const [activeTab, setActiveTab] = useState("all");

  const toggleWatch = (symbol) => {
    setWatchlist((prev) => {
      const next = new Set(prev);
      next.has(symbol) ? next.delete(symbol) : next.add(symbol);
      return next;
    });
  };

  const displayStocks = activeTab === "watchlist"
    ? stocks.filter((s) => watchlist.has(s.symbol))
    : stocks;

  const screened = stocks.filter(
    (s) => s.aboveDMA50 && s.aboveDMA200 && s.rsi >= 50 && s.rsi <= 70 && s.volumeRatio >= 1.5
  );

  const formattedTime = lastUpdated
    ? new Date(lastUpdated).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    : null;

  // Show backend loading screen
  const isBackendFetching = backendLoading || (loading && stocks.length === 0);

  return (
    <div className="min-h-screen bg-surface font-body">
      {/* Header */}
      <header className="border-b border-border bg-panel/50 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center text-surface font-bold text-sm">S</div>
            <span className="font-display font-bold text-lg text-white tracking-tight">SwingScreen</span>
            <span className="hidden sm:inline text-xs bg-border px-2 py-0.5 rounded-full text-gray-500">NSE Live</span>
          </div>
          <div className="flex items-center gap-3">
            {formattedTime && (
              <span className="hidden sm:inline text-xs text-gray-600">Updated {formattedTime}</span>
            )}
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className={`inline-block w-2 h-2 rounded-full ${isBackendFetching ? "bg-warn animate-pulse" : "bg-bull animate-pulse"}`} />
              {isBackendFetching ? "Fetching NSE data..." : (dataSource || "Yahoo Finance · 15min delay")}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <StatCard label="Total Stocks" value={isBackendFetching ? "..." : total} sub="matching filters" />
          <StatCard label="Screened Signals" value={isBackendFetching ? "..." : screened.length} accent="text-accent" sub="DMA + RSI + Volume" />
          <StatCard label="Watchlist" value={watchlist.size} sub="stocks saved" />
          <StatCard label="Market" value="NSE" sub="Yahoo Finance · Real data" />
        </div>

        {/* Backend loading banner */}
        {isBackendFetching && (
          <div className="bg-warn/10 border border-warn/30 rounded-xl p-4 mb-6 flex items-center gap-3">
            <div className="w-4 h-4 rounded-full border-2 border-warn border-t-transparent animate-spin flex-shrink-0" />
            <div>
              <div className="text-warn text-sm font-medium">Backend is fetching real NSE data from Yahoo Finance...</div>
              <div className="text-xs text-gray-500 mt-0.5">This takes ~3 minutes on first load. Page will update automatically when ready.</div>
            </div>
          </div>
        )}

        {/* Filters */}
        <FilterBar
          filters={filters}
          setFilters={setFilters}
          sectors={sectors}
          total={total}
          lastUpdated={lastUpdated}
          onRefresh={forceRefresh}
          loading={loading}
        />

        {/* Tabs */}
        <div className="flex gap-1 mb-4">
          {["all", "watchlist"].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${
                activeTab === tab ? "bg-accent text-surface" : "text-gray-500 hover:text-gray-300"
              }`}>
              {tab} {tab === "watchlist" && watchlist.size > 0 && `(${watchlist.size})`}
            </button>
          ))}
        </div>

        {/* Content */}
        {error ? (
          <div className="bg-bear/10 border border-bear/30 rounded-xl p-6 text-center">
            <div className="text-bear font-medium mb-1">{error}</div>
            <div className="text-xs text-gray-500 mt-1">
              Make sure backend is running: <code className="bg-border px-1 rounded">cd backend && npm run dev</code>
            </div>
            <button onClick={forceRefresh} className="mt-3 text-xs text-accent hover:underline">Try again</button>
          </div>
        ) : isBackendFetching ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-gray-500">
            <div className="relative">
              <div className="w-12 h-12 rounded-full border-2 border-border" />
              <div className="w-12 h-12 rounded-full border-2 border-accent border-t-transparent animate-spin absolute inset-0" />
            </div>
            <div className="text-center">
              <div className="text-sm font-medium text-gray-400">Fetching 50 NSE stocks from Yahoo Finance</div>
              <div className="text-xs text-gray-600 mt-1">Sequential fetch with delays to avoid rate limiting</div>
              <div className="text-xs text-gray-600 mt-1">Page will auto-refresh when complete — no action needed</div>
            </div>
          </div>
        ) : (
          <StockTable
            stocks={displayStocks}
            onSelect={setSelectedSymbol}
            watchlist={watchlist}
            toggleWatch={toggleWatch}
          />
        )}

        <p className="mt-8 text-center text-xs text-gray-600 max-w-xl mx-auto">
          ⚠️ SwingScreen is a probability-based screener for educational purposes only.
          Not SEBI registered. Not investment advice. Data via Yahoo Finance with ~15 min delay.
        </p>
      </main>

      {selectedSymbol && (
        <ChartModal symbol={selectedSymbol} onClose={() => setSelectedSymbol(null)} />
      )}
    </div>
  );
}
