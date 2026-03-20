import YahooFinance from 'yahoo-finance2';
import { StockSymbol, StockQuote, HistoricalPrice, IndexSummary } from '@/types/stock';

const yf = new YahooFinance({
  suppressNotices: ['yahooSurvey', 'ripHistorical'],
});

export async function fetchBatchQuotes(stocks: StockSymbol[]): Promise<StockQuote[]> {
  const results: StockQuote[] = [];
  const batchSize = 10;
  for (let i = 0; i < stocks.length; i += batchSize) {
    const batch = stocks.slice(i, i + batchSize);
    const batchResults = await Promise.allSettled(batch.map(s => fetchSingleQuote(s)));
    batchResults.forEach((result, idx) => {
      results.push(result.status === 'fulfilled' ? result.value : createPlaceholder(batch[idx]));
    });
  }
  return results;
}

function createPlaceholder(stock: StockSymbol): StockQuote {
  return {
    symbol: stock.symbol,
    name: stock.name,
    sector: stock.sector,
    indices: stock.indices,
    price: 0, change: 0, changePercent: 0,
    high52w: 0, low52w: 0, volume: 0, marketCap: 0,
    threeMonthHigh: 0, threeMonthLow: 0,
    pctBelowThreeMonthHigh: 0, pctAboveFiftyTwoWeekLow: 0,
    dayHigh: 0, dayLow: 0,
    oneMonthChange: 0, threeMonthChange: 0, sixMonthChange: 0,
  };
}

export async function fetchSingleQuote(stock: StockSymbol): Promise<StockQuote> {
  const [quote, perf] = await Promise.all([
    yf.quote(stock.symbol),
    fetchPerformanceData(stock.symbol),
  ]);

  const price = quote.regularMarketPrice ?? 0;
  const high52w = quote.fiftyTwoWeekHigh ?? 0;
  const low52w = quote.fiftyTwoWeekLow ?? 0;

  return {
    symbol: stock.symbol,
    name: stock.name || quote.longName || quote.shortName || stock.symbol,
    sector: stock.sector,
    indices: stock.indices,
    price,
    change: quote.regularMarketChange ?? 0,
    changePercent: quote.regularMarketChangePercent ?? 0,
    high52w,
    low52w,
    volume: quote.regularMarketVolume ?? 0,
    marketCap: quote.marketCap ?? 0,
    threeMonthHigh: perf.threeMonthHigh,
    threeMonthLow: perf.threeMonthLow,
    pctBelowThreeMonthHigh: perf.threeMonthHigh > 0
      ? ((perf.threeMonthHigh - price) / perf.threeMonthHigh) * 100 : 0,
    pctAboveFiftyTwoWeekLow: low52w > 0
      ? ((price - low52w) / low52w) * 100 : 0,
    pe: quote.trailingPE,
    dayHigh: quote.regularMarketDayHigh ?? 0,
    dayLow: quote.regularMarketDayLow ?? 0,
    oneMonthChange: perf.oneMonthChange,
    threeMonthChange: perf.threeMonthChange,
    sixMonthChange: perf.sixMonthChange,
  };
}

interface PerformanceData {
  threeMonthHigh: number;
  threeMonthLow: number;
  oneMonthChange: number;
  threeMonthChange: number;
  sixMonthChange: number;
}

export async function fetchBatchPrices(
  symbols: string[]
): Promise<Record<string, { price: number; changePercent: number }>> {
  const result: Record<string, { price: number; changePercent: number }> = {};
  const BATCH = 20;
  for (let i = 0; i < symbols.length; i += BATCH) {
    const batch = symbols.slice(i, i + BATCH);
    const results = await Promise.allSettled(batch.map(s => yf.quote(s)));
    results.forEach((r, idx) => {
      result[batch[idx]] = r.status === 'fulfilled'
        ? { price: r.value.regularMarketPrice ?? 0, changePercent: r.value.regularMarketChangePercent ?? 0 }
        : { price: 0, changePercent: 0 };
    });
  }
  return result;
}

export async function fetchBatchPerformance(
  symbols: string[]
): Promise<Record<string, { oneMonthChange: number; threeMonthChange: number; sixMonthChange: number }>> {
  const result: Record<string, { oneMonthChange: number; threeMonthChange: number; sixMonthChange: number }> = {};
  // All in parallel — fetchPerformanceData has try/catch, failures return 0s
  const settled = await Promise.allSettled(symbols.map(s => fetchPerformanceData(s)));
  symbols.forEach((s, i) => {
    const r = settled[i];
    result[s] = r.status === 'fulfilled'
      ? { oneMonthChange: r.value.oneMonthChange, threeMonthChange: r.value.threeMonthChange, sixMonthChange: r.value.sixMonthChange }
      : { oneMonthChange: 0, threeMonthChange: 0, sixMonthChange: 0 };
  });
  return result;
}

export async function fetchPerformanceData(symbol: string): Promise<PerformanceData> {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 185); // ~6 months + buffer

    const result = await yf.chart(symbol, {
      period1: startDate,
      period2: endDate,
      interval: '1d',
      return: 'array',
    });

    const quotes = result.quotes;
    if (!quotes || quotes.length < 2) {
      return { threeMonthHigh: 0, threeMonthLow: 0, oneMonthChange: 0, threeMonthChange: 0, sixMonthChange: 0 };
    }

    const now = endDate.getTime();
    const DAY = 86400000;

    // Latest closing price (most recent data point)
    const latestClose = quotes[quotes.length - 1]?.close ?? 0;

    // Helper: find the last data point on or before N days ago
    const priceNDaysAgo = (days: number): number => {
      const target = now - days * DAY;
      for (let i = quotes.length - 1; i >= 0; i--) {
        if (quotes[i].date.getTime() <= target) {
          return quotes[i].close ?? 0;
        }
      }
      return quotes[0]?.close ?? 0;
    };

    const price1MAgo = priceNDaysAgo(30);
    const price3MAgo = priceNDaysAgo(90);
    const price6MAgo = priceNDaysAgo(180);

    const pctChange = (past: number): number =>
      past > 0 ? ((latestClose - past) / past) * 100 : 0;

    // 3-month window: last 90 days
    const ninetyDaysAgo = now - 90 * DAY;
    const last3Months = quotes.filter(q => q.date.getTime() >= ninetyDaysAgo);
    const threeMonthHigh = last3Months.length > 0
      ? Math.max(...last3Months.map(q => q.high ?? 0))
      : 0;
    const threeMonthLow = last3Months.length > 0
      ? Math.min(...last3Months.filter(q => (q.low ?? 0) > 0).map(q => q.low ?? 0))
      : 0;

    return {
      threeMonthHigh,
      threeMonthLow,
      oneMonthChange: pctChange(price1MAgo),
      threeMonthChange: pctChange(price3MAgo),
      sixMonthChange: pctChange(price6MAgo),
    };
  } catch {
    return { threeMonthHigh: 0, threeMonthLow: 0, oneMonthChange: 0, threeMonthChange: 0, sixMonthChange: 0 };
  }
}

export async function fetchHistorical(symbol: string, days = 180): Promise<HistoricalPrice[]> {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const result = await yf.chart(symbol, {
    period1: startDate,
    period2: endDate,
    interval: '1d',
    return: 'array',
  });

  return result.quotes.map(q => ({
    date: q.date.toISOString().split('T')[0],
    open: q.open ?? 0,
    high: q.high ?? 0,
    low: q.low ?? 0,
    close: q.close ?? 0,
    volume: q.volume ?? 0,
  }));
}

export async function fetchIndexSummaries(): Promise<IndexSummary[]> {
  const indices = [
    { name: 'NIFTY 50', symbol: '^NSEI' },
    { name: 'BSE SENSEX', symbol: '^BSESN' },
    { name: 'NIFTY Bank', symbol: '^NSEBANK' },
  ];
  const results = await Promise.allSettled(indices.map(idx => yf.quote(idx.symbol)));
  return indices.map((idx, i) => {
    const result = results[i];
    if (result.status === 'fulfilled') {
      const q = result.value;
      return {
        name: idx.name,
        symbol: idx.symbol,
        price: q.regularMarketPrice ?? 0,
        change: q.regularMarketChange ?? 0,
        changePercent: q.regularMarketChangePercent ?? 0,
      };
    }
    return { name: idx.name, symbol: idx.symbol, price: 0, change: 0, changePercent: 0 };
  });
}
