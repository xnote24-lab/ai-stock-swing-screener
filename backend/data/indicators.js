/**
 * Technical Indicators Engine
 * Calculates RSI, 50 DMA, 200 DMA, Average Volume from raw price history
 */

/**
 * Simple Moving Average
 * @param {number[]} closes - Array of closing prices
 * @param {number} period - Period (e.g. 50 or 200)
 */
function calcSMA(closes, period) {
  if (closes.length < period) return null;
  const slice = closes.slice(closes.length - period);
  const sum = slice.reduce((a, b) => a + b, 0);
  return +(sum / period).toFixed(2);
}

/**
 * RSI (Relative Strength Index) - Wilder's smoothing method
 * @param {number[]} closes - Array of closing prices (needs at least period+1)
 * @param {number} period - Default 14
 */
function calcRSI(closes, period = 14) {
  if (closes.length < period + 1) return null;

  // Use last (period * 3) candles max for accuracy
  const data = closes.slice(-Math.min(closes.length, period * 3));

  let gains = 0;
  let losses = 0;

  // First average gain/loss
  for (let i = 1; i <= period; i++) {
    const diff = data[i] - data[i - 1];
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  // Wilder's smoothing for remaining candles
  for (let i = period + 1; i < data.length; i++) {
    const diff = data[i] - data[i - 1];
    const gain = diff >= 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
  }

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return +(100 - 100 / (1 + rs)).toFixed(2);
}

/**
 * Average Volume
 * @param {number[]} volumes - Array of daily volumes
 * @param {number} period - Default 20 days
 */
function calcAvgVolume(volumes, period = 20) {
  if (volumes.length < period) return null;
  const slice = volumes.slice(-period);
  const sum = slice.reduce((a, b) => a + b, 0);
  return Math.round(sum / period);
}

/**
 * 4-week consolidation breakout check
 * Returns true if current price is breaking out above 4-week range
 */
function isConsolidationBreakout(closes, currentPrice) {
  if (closes.length < 20) return false;
  const last20 = closes.slice(-20);
  const high = Math.max(...last20);
  const low = Math.min(...last20);
  const range = ((high - low) / low) * 100;
  // Consolidation = range < 8%, breakout = price near top of range
  return range < 8 && currentPrice >= high * 0.99;
}

/**
 * Potential upside to 52-week high
 */
function calcPotentialUpside(currentPrice, high52w) {
  return +(((high52w - currentPrice) / currentPrice) * 100).toFixed(1);
}

export { calcSMA, calcRSI, calcAvgVolume, isConsolidationBreakout, calcPotentialUpside };
