export interface StockSymbol {
  symbol: string;
  name: string;
  sector: string;
  indices: string[];
}

export interface StockQuote {
  symbol: string;
  name: string;
  sector: string;
  indices: string[];
  price: number;
  change: number;
  changePercent: number;
  high52w: number;
  low52w: number;
  volume: number;
  marketCap: number;
  threeMonthHigh: number;
  threeMonthLow: number;
  pctBelowThreeMonthHigh: number;
  pctAboveFiftyTwoWeekLow: number;
  pe?: number;
  dayHigh: number;
  dayLow: number;
  // Performance vs past prices
  oneMonthChange: number;    // % change vs price 1 month ago
  threeMonthChange: number;  // % change vs price 3 months ago
  sixMonthChange: number;    // % change vs price 6 months ago
}

export interface HistoricalPrice {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface IndexSummary {
  name: string;
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}
