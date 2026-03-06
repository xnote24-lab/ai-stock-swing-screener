import React from "react";

function Badge({ pass }) {
  return (
    <span className={`inline-block w-2 h-2 rounded-full ${pass ? "bg-bull" : "bg-bear"}`} />
  );
}

function RsiBar({ rsi }) {
  const color = rsi > 70 ? "bg-bear" : rsi >= 50 ? "bg-bull" : "bg-warn";
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-border rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(rsi, 100)}%` }} />
      </div>
      <span className={`text-xs font-medium ${rsi > 70 ? "text-bear" : rsi >= 50 ? "text-bull" : "text-warn"}`}>
        {rsi.toFixed(1)}
      </span>
    </div>
  );
}

export default function StockTable({ stocks, onSelect, watchlist, toggleWatch }) {
  if (!stocks.length) {
    return (
      <div className="text-center py-16 text-gray-500">
        <div className="text-4xl mb-3">🔍</div>
        <p>No stocks match your filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-panel text-gray-500 text-xs uppercase tracking-wider">
            <th className="text-left px-4 py-3 font-medium">Symbol</th>
            <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Sector</th>
            <th className="text-right px-4 py-3 font-medium">Price</th>
            <th className="text-right px-4 py-3 font-medium hidden sm:table-cell">Chg%</th>
            <th className="text-left px-4 py-3 font-medium">RSI</th>
            <th className="text-right px-4 py-3 font-medium hidden md:table-cell">Vol Ratio</th>
            <th className="text-right px-4 py-3 font-medium hidden lg:table-cell">Upside%</th>
            <th className="text-center px-4 py-3 font-medium hidden sm:table-cell">DMA</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {stocks.map((s, i) => (
            <tr
              key={s.symbol}
              className="stock-row cursor-pointer transition-colors fade-up"
              style={{ animationDelay: `${i * 30}ms` }}
              onClick={() => onSelect(s.symbol)}
            >
              <td className="px-4 py-3">
                <div className="font-semibold text-white font-display">{s.symbol}</div>
                <div className="text-xs text-gray-500 truncate max-w-[120px]">{s.name}</div>
              </td>
              <td className="px-4 py-3 hidden md:table-cell">
                <span className="text-xs bg-border px-2 py-0.5 rounded-full text-gray-400">{s.sector}</span>
              </td>
              <td className="px-4 py-3 text-right font-medium text-white">
                ₹{s.price.toLocaleString("en-IN")}
              </td>
              <td className={`px-4 py-3 text-right hidden sm:table-cell font-medium ${s.change >= 0 ? "text-bull" : "text-bear"}`}>
                {s.change >= 0 ? "+" : ""}{s.change}%
              </td>
              <td className="px-4 py-3">
                <RsiBar rsi={s.rsi} />
              </td>
              <td className="px-4 py-3 text-right hidden md:table-cell">
                <span className={`font-medium ${s.volumeRatio >= 1.5 ? "text-accent" : "text-gray-400"}`}>
                  {s.volumeRatio}×
                </span>
              </td>
              <td className="px-4 py-3 text-right hidden lg:table-cell">
                <span className="text-bull font-medium">+{s.potentialUpside}%</span>
              </td>
              <td className="px-4 py-3 text-center hidden sm:table-cell">
                <div className="flex items-center justify-center gap-1">
                  <Badge pass={s.aboveDMA50} />
                  <Badge pass={s.aboveDMA200} />
                </div>
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={(e) => { e.stopPropagation(); toggleWatch(s.symbol); }}
                  className={`text-lg transition-transform hover:scale-110 ${watchlist.has(s.symbol) ? "text-warn" : "text-gray-600 hover:text-gray-400"}`}
                  title={watchlist.has(s.symbol) ? "Remove from watchlist" : "Add to watchlist"}
                >
                  {watchlist.has(s.symbol) ? "★" : "☆"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
