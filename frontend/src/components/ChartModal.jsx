import React, { useEffect, useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from "recharts";
import { fetchStock } from "../utils/api";

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-panel border border-border rounded-lg p-2 text-xs">
      <div className="text-gray-400 mb-1">{d.date}</div>
      <div className="text-white font-semibold">₹{d.close.toLocaleString("en-IN")}</div>
    </div>
  );
};

export default function ChartModal({ symbol, onClose }) {
  const [stock, setStock] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStock(symbol).then((d) => { setStock(d); setLoading(false); });

    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [symbol, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative bg-panel border border-border rounded-2xl w-full max-w-2xl shadow-2xl fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-border">
          <div>
            <h2 className="font-display text-xl font-bold text-white">{symbol}</h2>
            {stock && (
              <div className="flex items-center gap-3 mt-1">
                <span className="text-2xl font-semibold text-accent">
                  ₹{stock.price.toLocaleString("en-IN")}
                </span>
                <span className={`text-sm font-medium ${stock.change >= 0 ? "text-bull" : "text-bear"}`}>
                  {stock.change >= 0 ? "▲" : "▼"} {Math.abs(stock.change)}%
                </span>
              </div>
            )}
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-xl transition-colors">✕</button>
        </div>

        {/* Chart */}
        <div className="p-5">
          {loading ? (
            <div className="flex items-center justify-center h-48 text-gray-500">Loading chart...</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={stock.candles} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#6e7681" }} tickLine={false}
                    tickFormatter={(v) => v.slice(5)} interval={6} />
                  <YAxis domain={["auto", "auto"]} tick={{ fontSize: 10, fill: "#6e7681" }}
                    tickLine={false} axisLine={false}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(1)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine y={stock.dma50} stroke="#f59e0b" strokeDasharray="4 2"
                    label={{ value: "50D", fill: "#f59e0b", fontSize: 9 }} />
                  <ReferenceLine y={stock.dma200} stroke="#ef4444" strokeDasharray="4 2"
                    label={{ value: "200D", fill: "#ef4444", fontSize: 9 }} />
                  <Area type="monotone" dataKey="close" stroke="#00d4aa" strokeWidth={2}
                    fill="url(#priceGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>

              {/* Stats grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                {[
                  { label: "RSI", value: stock.rsi.toFixed(1), color: stock.rsi > 70 ? "text-bear" : stock.rsi >= 50 ? "text-bull" : "text-warn" },
                  { label: "Vol Ratio", value: `${(stock.volume / stock.avgVolume).toFixed(2)}×`, color: stock.volume / stock.avgVolume >= 1.5 ? "text-accent" : "text-gray-300" },
                  { label: "50 DMA", value: `₹${stock.dma50.toLocaleString("en-IN")}`, color: stock.price > stock.dma50 ? "text-bull" : "text-bear" },
                  { label: "200 DMA", value: `₹${stock.dma200.toLocaleString("en-IN")}`, color: stock.price > stock.dma200 ? "text-bull" : "text-bear" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-surface border border-border rounded-lg p-3">
                    <div className="text-xs text-gray-500 mb-1">{label}</div>
                    <div className={`font-semibold text-sm ${color}`}>{value}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="px-5 pb-4 text-xs text-gray-600 text-center">
          ⚠️ For educational purposes only. Not investment advice. Past patterns don't guarantee future returns.
        </div>
      </div>
    </div>
  );
}
