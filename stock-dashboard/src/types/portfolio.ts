export interface PortfolioHolding {
  symbol: string;
  name: string;
  qty: number;
  avgBuyPrice: number;
  currentPrice: number;
  investedAmount: number;
  currentValue: number;
  pnl: number;
  pnlPercent: number;
  sector: string;
  isLivePrice: boolean;
  changePercent: number;
  oneMonthChange: number;
  threeMonthChange: number;
  sixMonthChange: number;
}

export interface PortfolioSummary {
  totalInvested: number;
  currentValue: number;
  totalPnL: number;
  totalPnLPercent: number;
  liveCount: number;
  totalCount: number;
  holdings: PortfolioHolding[];
}

export interface GrowwCSVRow {
  Symbol: string;
  Quantity: string;
  'Average Price': string;
  [key: string]: string;
}

export type PriceMap = Record<string, { price: number; changePercent: number }>;
export type PerfMap = Record<string, { oneMonthChange: number; threeMonthChange: number; sixMonthChange: number }>;
