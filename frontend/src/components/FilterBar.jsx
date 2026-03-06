import React from "react";

export default function FilterBar({ filters, setFilters, sectors, total, lastUpdated, onRefresh, loading }) {
  const toggle = (key) => setFilters((f) => ({ ...f, [key]: !f[key] }));

  const formattedTime = lastUpdated
    ? new Date(lastUpdated).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <div className="bg-panel border border-border rounded-xl p-4 mb-6">
      <div className="flex flex-wrap gap-3 items-center">
        {/* Result count + last updated */}
        <span className="text-xs text-gray-500">
          <span className="text-accent font-semibold">{total}</span> results
          {formattedTime && <span className="ml-2 text-gray-600">· updated {formattedTime}</span>}
        </span>

        {/* Toggle filters */}
        <FilterToggle active={filters.aboveDMA} onClick={() => toggle("aboveDMA")} label="Above 50 & 200 DMA" icon="📈" />
        <FilterToggle active={filters.volumeBreakout} onClick={() => toggle("volumeBreakout")} label="Volume ≥ 1.5×" icon="🔊" />
        <FilterToggle active={filters.consolidationBreakout} onClick={() => toggle("consolidationBreakout")} label="Consolidation Breakout" icon="💥" />

        {/* RSI range */}
        <div className="flex items-center gap-2 bg-surface border border-border rounded-lg px-3 py-1.5">
          <span className="text-xs text-gray-400">RSI</span>
          <input type="number" value={filters.minRSI}
            onChange={(e) => setFilters((f) => ({ ...f, minRSI: e.target.value }))}
            placeholder="50" className="w-10 bg-transparent text-sm text-accent outline-none placeholder-gray-600" />
          <span className="text-gray-600 text-xs">–</span>
          <input type="number" value={filters.maxRSI}
            onChange={(e) => setFilters((f) => ({ ...f, maxRSI: e.target.value }))}
            placeholder="70" className="w-10 bg-transparent text-sm text-accent outline-none placeholder-gray-600" />
        </div>

        {/* Sector */}
        <select value={filters.sector}
          onChange={(e) => setFilters((f) => ({ ...f, sector: e.target.value }))}
          className="bg-surface border border-border text-sm text-gray-300 rounded-lg px-3 py-1.5 outline-none cursor-pointer">
          {sectors.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>

        {/* Refresh */}
        <button onClick={onRefresh} disabled={loading}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-accent transition-colors disabled:opacity-40">
          <span className={loading ? "animate-spin inline-block" : ""}>↻</span>
          Refresh
        </button>

        {/* Clear */}
        <button onClick={() => setFilters({ aboveDMA: false, minRSI: "", maxRSI: "", volumeBreakout: false, consolidationBreakout: false, sector: "All" })}
          className="ml-auto text-xs text-gray-500 hover:text-gray-300 transition-colors">
          Clear filters
        </button>
      </div>
    </div>
  );
}

function FilterToggle({ active, onClick, label, icon }) {
  return (
    <button onClick={onClick}
      className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all ${
        active ? "bg-accent-muted border-accent text-accent" : "bg-surface border-border text-gray-400 hover:border-gray-500"
      }`}>
      <span>{icon}</span> {label}
    </button>
  );
}
