import Papa from 'papaparse';
import { ISIN_TO_NSE } from './isinMap';
import { PortfolioHolding, PortfolioSummary, PriceMap, PerfMap } from '@/types/portfolio';

interface ParsedRow {
  [key: string]: string;
}

export type ParsedHolding = { symbol: string; qty: number; avgPrice: number };

// ─── CSV (Groww flat format) ───────────────────────────────────────────────

export function parseGrowwCSV(csvText: string): ParsedHolding[] {
  const result = Papa.parse<ParsedRow>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  return result.data
    .map(row => {
      const symbol = (row['Symbol'] || row['symbol'] || row['SYMBOL'] || '').trim();
      const qty = parseFloat(row['Quantity'] || row['quantity'] || row['QTY'] || row['Qty'] || '0');
      const avgPrice = parseFloat(
        row['Average Price'] || row['Avg Price'] || row['avg_price'] ||
        row['Average Cost'] || row['Average Buy Price'] || '0'
      );
      if (!symbol || isNaN(qty) || isNaN(avgPrice) || qty <= 0) return null;
      const normalizedSymbol = symbol.includes('.') ? symbol : `${symbol}.NS`;
      return { symbol: normalizedSymbol, qty, avgPrice };
    })
    .filter((row): row is ParsedHolding => row !== null);
}

// ─── XLSX / XLS ────────────────────────────────────────────────────────────

export async function parseXLSXBuffer(buffer: ArrayBuffer): Promise<ParsedHolding[]> {
  const XLSX = await import('xlsx');
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const ws = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: '' }) as string[][];

  // Find the header row
  const headerRowIdx = rows.findIndex(row =>
    row.some(cell => {
      const c = String(cell).toLowerCase().trim();
      return c === 'symbol' || c === 'stock name' || c === 'isin' || c === 'scrip code';
    })
  );
  if (headerRowIdx === -1) return [];

  const headers = rows[headerRowIdx].map(h => String(h).toLowerCase().trim());

  const isinIdx = headers.indexOf('isin');
  const symbolIdx = headers.findIndex(h => h === 'symbol' || h === 'scrip code');
  const qtyIdx = headers.findIndex(h => h.includes('quantity') || h === 'qty');
  const avgPriceIdx = headers.findIndex(
    h => h.includes('average buy') || h.includes('avg price') ||
         h.includes('average price') || h.includes('average cost') || h === 'buy price'
  );
  const nameIdx = headers.findIndex(h => h.includes('stock name') || h === 'name' || h.includes('company'));

  if (qtyIdx === -1 || avgPriceIdx === -1) return [];

  const holdings: ParsedHolding[] = [];

  for (let i = headerRowIdx + 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.every(cell => String(cell).trim() === '')) continue;

    const qty = parseFloat(String(row[qtyIdx] ?? '0')) || 0;
    const avgPrice = parseFloat(String(row[avgPriceIdx] ?? '0')) || 0;

    if (qty <= 0 || avgPrice <= 0) continue;

    let symbol = '';

    if (isinIdx !== -1) {
      const isin = String(row[isinIdx] || '').trim();
      symbol = ISIN_TO_NSE[isin] || '';

      // Fallback: derive from name
      if (!symbol && nameIdx !== -1) {
        const rawName = String(row[nameIdx] || '').trim();
        symbol = rawName.replace(/[^A-Z0-9]/gi, '').toUpperCase() + '.NS';
      }
    } else if (symbolIdx !== -1) {
      const raw = String(row[symbolIdx] || '').trim();
      if (!raw) continue;
      symbol = raw.includes('.') ? raw : `${raw}.NS`;
    }

    if (!symbol) continue;
    holdings.push({ symbol, qty, avgPrice });
  }

  return holdings;
}

// ─── Unified entry point ───────────────────────────────────────────────────

export async function parseAnyFile(file: File): Promise<ParsedHolding[]> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';

  if (ext === 'csv') {
    const text = await file.text();
    return parseGrowwCSV(text);
  }

  if (ext === 'xlsx' || ext === 'xls') {
    const buffer = await file.arrayBuffer();
    return parseXLSXBuffer(buffer);
  }

  if (ext === 'pdf') {
    throw new Error(
      'PDF parsing is not supported yet. Please export your statement as CSV or XLSX from your broker.'
    );
  }

  // For unknown types, try as CSV
  try {
    const text = await file.text();
    const result = parseGrowwCSV(text);
    if (result.length > 0) return result;
  } catch {
    // ignore
  }

  throw new Error(`Unsupported file format ".${ext}". Please use CSV, XLSX, or XLS.`);
}

// ─── Portfolio builder ─────────────────────────────────────────────────────

export interface HoldingMeta {
  symbol: string;
  qty: number;
  avgPrice: number;
  name?: string;
  sector?: string;
  lastKnownPrice?: number;
}

export function buildPortfolio(
  holdings: HoldingMeta[],
  priceMap: PriceMap,
  perfMap?: PerfMap
): PortfolioSummary {
  let liveCount = 0;

  const portfolioHoldings: PortfolioHolding[] = holdings.map(h => {
    const priceData = priceMap[h.symbol];
    const livePrice = priceData?.price ?? 0;
    const isLivePrice = livePrice > 0;
    if (isLivePrice) liveCount++;

    const currentPrice = isLivePrice ? livePrice : (h.lastKnownPrice ?? h.avgPrice);
    const investedAmount = h.qty * h.avgPrice;
    const currentValue = h.qty * currentPrice;
    const pnl = currentValue - investedAmount;
    const pnlPercent = investedAmount > 0 ? (pnl / investedAmount) * 100 : 0;

    const perf = perfMap?.[h.symbol];

    return {
      symbol: h.symbol,
      name: h.name ?? h.symbol.replace('.NS', ''),
      qty: h.qty,
      avgBuyPrice: h.avgPrice,
      currentPrice,
      investedAmount,
      currentValue,
      pnl,
      pnlPercent,
      sector: h.sector ?? 'Unknown',
      isLivePrice,
      changePercent: priceData?.changePercent ?? 0,
      oneMonthChange: perf?.oneMonthChange ?? 0,
      threeMonthChange: perf?.threeMonthChange ?? 0,
      sixMonthChange: perf?.sixMonthChange ?? 0,
    };
  });

  const totalInvested = portfolioHoldings.reduce((sum, h) => sum + h.investedAmount, 0);
  const currentValue = portfolioHoldings.reduce((sum, h) => sum + h.currentValue, 0);
  const totalPnL = currentValue - totalInvested;
  const totalPnLPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;

  return {
    totalInvested,
    currentValue,
    totalPnL,
    totalPnLPercent,
    liveCount,
    totalCount: holdings.length,
    holdings: portfolioHoldings,
  };
}
