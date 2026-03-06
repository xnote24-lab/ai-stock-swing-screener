const stocks = [
  { symbol: "RELIANCE", name: "Reliance Industries", sector: "Energy", price: 2845.6, dma50: 2710.3, dma200: 2580.1, rsi: 62.4, volume: 4200000, avgVolume: 2100000, high52w: 3024.9, low52w: 2220.3, change: 1.82 },
  { symbol: "TCS", name: "Tata Consultancy Services", sector: "IT", price: 3920.15, dma50: 3780.5, dma200: 3620.8, rsi: 58.7, volume: 1850000, avgVolume: 980000, high52w: 4255.0, low52w: 3311.0, change: 0.94 },
  { symbol: "HDFCBANK", name: "HDFC Bank", sector: "Banking", price: 1672.4, dma50: 1590.2, dma200: 1510.6, rsi: 54.2, volume: 6700000, avgVolume: 3800000, high52w: 1794.0, low52w: 1363.5, change: 1.15 },
  { symbol: "INFY", name: "Infosys", sector: "IT", price: 1845.9, dma50: 1760.4, dma200: 1680.2, rsi: 67.1, volume: 3200000, avgVolume: 1900000, high52w: 1953.9, low52w: 1351.7, change: 2.34 },
  { symbol: "ICICIBANK", name: "ICICI Bank", sector: "Banking", price: 1234.5, dma50: 1180.8, dma200: 1095.3, rsi: 71.8, volume: 5100000, avgVolume: 3200000, high52w: 1338.7, low52w: 885.3, change: -0.42 },
  { symbol: "WIPRO", name: "Wipro", sector: "IT", price: 498.3, dma50: 510.2, dma200: 478.9, rsi: 44.3, volume: 2900000, avgVolume: 2700000, high52w: 571.1, low52w: 362.1, change: -1.2 },
  { symbol: "BHARTIARTL", name: "Bharti Airtel", sector: "Telecom", price: 1563.7, dma50: 1490.1, dma200: 1380.5, rsi: 60.9, volume: 3800000, avgVolume: 2100000, high52w: 1779.0, low52w: 1179.3, change: 1.67 },
  { symbol: "SUNPHARMA", name: "Sun Pharmaceutical", sector: "Pharma", price: 1672.8, dma50: 1590.4, dma200: 1480.2, rsi: 55.6, volume: 1650000, avgVolume: 870000, high52w: 1960.3, low52w: 1178.4, change: 0.83 },
  { symbol: "BAJFINANCE", name: "Bajaj Finance", sector: "NBFC", price: 7234.1, dma50: 6980.3, dma200: 6490.7, rsi: 63.2, volume: 1200000, avgVolume: 690000, high52w: 8192.0, low52w: 6187.8, change: 2.11 },
  { symbol: "LTIM", name: "LTIMindtree", sector: "IT", price: 5678.2, dma50: 5420.8, dma200: 5120.4, rsi: 59.4, volume: 980000, avgVolume: 520000, high52w: 6767.0, low52w: 4512.9, change: 1.55 },
  { symbol: "TATAMOTORS", name: "Tata Motors", sector: "Auto", price: 1023.4, dma50: 960.2, dma200: 880.5, rsi: 68.7, volume: 8900000, avgVolume: 4600000, high52w: 1179.0, low52w: 612.8, change: 3.21 },
  { symbol: "MARUTI", name: "Maruti Suzuki", sector: "Auto", price: 11245.8, dma50: 10980.5, dma200: 10230.1, rsi: 52.8, volume: 520000, avgVolume: 310000, high52w: 13680.0, low52w: 9460.5, change: 0.72 },
  { symbol: "NESTLEIND", name: "Nestle India", sector: "FMCG", price: 2356.7, dma50: 2410.5, dma200: 2289.3, rsi: 41.2, volume: 380000, avgVolume: 290000, high52w: 2778.4, low52w: 1976.6, change: -0.88 },
  { symbol: "ADANIPORTS", name: "Adani Ports", sector: "Infrastructure", price: 1456.3, dma50: 1380.9, dma200: 1250.4, rsi: 64.5, volume: 4200000, avgVolume: 2300000, high52w: 1609.3, low52w: 890.8, change: 2.45 },
  { symbol: "HINDALCO", name: "Hindalco Industries", sector: "Metals", price: 678.5, dma50: 640.2, dma200: 598.7, rsi: 57.3, volume: 5600000, avgVolume: 2900000, high52w: 768.5, low52w: 466.5, change: 1.33 },
  { symbol: "HCLTECH", name: "HCL Technologies", sector: "IT", price: 1789.4, dma50: 1720.6, dma200: 1590.3, rsi: 61.8, volume: 2100000, avgVolume: 1300000, high52w: 1979.5, low52w: 1234.2, change: 0.67 },
  { symbol: "KOTAKBANK", name: "Kotak Mahindra Bank", sector: "Banking", price: 1923.6, dma50: 1870.4, dma200: 1780.2, rsi: 48.9, volume: 2400000, avgVolume: 1900000, high52w: 2189.0, low52w: 1544.2, change: -0.31 },
  { symbol: "ULTRACEMCO", name: "UltraTech Cement", sector: "Cement", price: 10234.5, dma50: 9780.3, dma200: 9120.6, rsi: 66.2, volume: 420000, avgVolume: 230000, high52w: 11999.9, low52w: 8096.3, change: 1.89 },
  { symbol: "DIVISLAB", name: "Divi's Laboratories", sector: "Pharma", price: 4123.8, dma50: 3890.5, dma200: 3620.1, rsi: 65.7, volume: 780000, avgVolume: 410000, high52w: 5076.5, low52w: 3050.2, change: 2.78 },
  { symbol: "PIDILITIND", name: "Pidilite Industries", sector: "Chemicals", price: 2876.4, dma50: 2760.8, dma200: 2590.3, rsi: 53.1, volume: 680000, avgVolume: 380000, high52w: 3194.0, low52w: 2214.8, change: 0.44 },
];

module.exports = stocks;
