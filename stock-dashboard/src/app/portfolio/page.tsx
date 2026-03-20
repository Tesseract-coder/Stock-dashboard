'use client';

import { useState, useEffect, useRef } from 'react';
import { User, Upload, Wifi, WifiOff } from 'lucide-react';
import PortfolioUpload from '@/components/portfolio/PortfolioUpload';
import PortfolioTable from '@/components/portfolio/PortfolioTable';
import { parseAnyFile, buildPortfolio, HoldingMeta } from '@/lib/portfolio';
import { KUNAL_PORTFOLIO } from '@/lib/defaultPortfolio';
import { ALL_STOCKS } from '@/lib/stocks';
import { PortfolioSummary, PriceMap, PerfMap } from '@/types/portfolio';

type Tab = 'kunal' | 'upload';

const sectorMap = new Map(ALL_STOCKS.map(s => [s.symbol, s.sector]));

const KUNAL_HOLDINGS: HoldingMeta[] = KUNAL_PORTFOLIO.map(h => ({
  symbol: h.symbol,
  name: h.name,
  qty: h.qty,
  avgPrice: h.avgBuyPrice,
  lastKnownPrice: h.lastKnownPrice,
  sector: sectorMap.get(h.symbol) ?? 'Unknown',
}));

const KUNAL_SYMBOLS = KUNAL_PORTFOLIO.map(h => h.symbol).join(',');

export default function PortfolioPage() {
  const [activeTab, setActiveTab] = useState<Tab>('kunal');
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [priceLoading, setPriceLoading] = useState(false);
  const [perfLoading, setPerfLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);

  // Refs to allow perf phase to use latest holdings/prices
  const holdingsRef = useRef<HoldingMeta[]>([]);
  const priceMapRef = useRef<PriceMap>({});

  async function loadPortfolio(holdings: HoldingMeta[]) {
    holdingsRef.current = holdings;
    const symbols = holdings.map(h => h.symbol).join(',');
    setError(null);

    // Phase 1: live prices
    setPriceLoading(true);
    try {
      const res = await fetch(`/api/portfolio-prices?symbols=${symbols}`);
      const priceMap: PriceMap = await res.json();
      priceMapRef.current = priceMap;
      setSummary(buildPortfolio(holdings, priceMap));
    } catch {
      setError('Failed to fetch live prices.');
      setPriceLoading(false);
      return;
    }
    setPriceLoading(false);

    // Phase 2: performance data (background — table already visible)
    setPerfLoading(true);
    try {
      const res = await fetch(`/api/portfolio-performance?symbols=${symbols}`);
      const perfMap: PerfMap = await res.json();
      setSummary(buildPortfolio(holdingsRef.current, priceMapRef.current, perfMap));
    } catch {
      // Non-fatal — performance columns stay as 0
    }
    setPerfLoading(false);
  }

  // Auto-load Kunal portfolio when tab is active
  useEffect(() => {
    if (activeTab === 'kunal') {
      setSummary(null);
      loadPortfolio(KUNAL_HOLDINGS);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  async function handleFile(file: File) {
    setError(null);
    setParsing(true);
    setSummary(null);
    let holdings: HoldingMeta[];
    try {
      const parsed = await parseAnyFile(file);
      if (parsed.length === 0) {
        setError('No valid holdings found. Please check your file format.');
        setParsing(false);
        return;
      }
      holdings = parsed.map(h => ({ ...h, avgPrice: h.avgPrice }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to parse file.');
      setParsing(false);
      return;
    }
    setParsing(false);
    await loadPortfolio(holdings);
  }

  const tabStyle = (tab: Tab) => ({
    padding: '8px 18px',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    border: 'none',
    background: activeTab === tab ? 'rgba(0,212,255,0.12)' : 'transparent',
    color: activeTab === tab ? 'var(--accent-cyan)' : 'var(--text-secondary)',
    transition: 'all 0.15s',
  });

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <div className="max-w-[1400px] mx-auto px-4 py-4">

        <div className="mb-4">
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Portfolio Tracker</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Live P&amp;L, performance metrics, and sector breakdown
          </p>
        </div>

        {/* Tabs */}
        <div
          className="inline-flex items-center gap-1 rounded-lg p-1 mb-4"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
        >
          <button
            onClick={() => { setActiveTab('kunal'); setError(null); }}
            style={tabStyle('kunal')}
          >
            <span className="flex items-center gap-1.5"><User size={13} />Kunal Portfolio</span>
          </button>
          <button
            onClick={() => { setActiveTab('upload'); setSummary(null); setError(null); }}
            style={tabStyle('upload')}
          >
            <span className="flex items-center gap-1.5"><Upload size={13} />Upload File</span>
          </button>
        </div>

        {/* Status row */}
        <div className="flex items-center gap-4 mb-3 flex-wrap">
          {priceLoading && (
            <span className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span
                className="w-3 h-3 rounded-full border border-t-transparent animate-spin inline-block"
                style={{ borderColor: 'var(--accent-cyan)', borderTopColor: 'transparent' }}
              />
              Fetching live prices…
            </span>
          )}
          {!priceLoading && perfLoading && summary && (
            <span className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span
                className="w-3 h-3 rounded-full border border-t-transparent animate-spin inline-block"
                style={{ borderColor: 'var(--accent-cyan)', borderTopColor: 'transparent' }}
              />
              Loading 1M/3M/6M performance data…
            </span>
          )}
          {!priceLoading && !perfLoading && summary && (
            <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="flex items-center gap-1">
                <Wifi size={11} style={{ color: 'var(--accent-green)' }} />
                {summary.liveCount} live prices
              </span>
              {summary.totalCount - summary.liveCount > 0 && (
                <span className="flex items-center gap-1">
                  <WifiOff size={11} />
                  {summary.totalCount - summary.liveCount} using last known price (05-Mar-2026)
                </span>
              )}
            </div>
          )}
        </div>

        {error && (
          <div
            className="rounded-lg px-4 py-3 mb-4 text-sm"
            style={{ background: 'rgba(255,71,87,0.1)', border: '1px solid rgba(255,71,87,0.3)', color: 'var(--accent-red)' }}
          >
            {error}
          </div>
        )}

        {/* Upload tab */}
        {activeTab === 'upload' && (
          <div className="mb-4">
            <PortfolioUpload onFile={handleFile} />
            {parsing && (
              <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>Parsing file…</p>
            )}
            {!summary && !parsing && !priceLoading && (
              <div
                className="rounded-lg p-4 text-sm mt-3"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
              >
                <p className="font-medium mb-2" style={{ color: 'var(--text-primary)' }}>Supported Formats</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-semibold mb-1" style={{ color: 'var(--accent-cyan)' }}>Groww / Simple CSV</p>
                    <pre className="text-xs rounded p-2 overflow-x-auto" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
{`Symbol,Quantity,Average Price
RELIANCE,10,2800.50
TCS,5,3500.00`}
                    </pre>
                  </div>
                  <div>
                    <p className="text-xs font-semibold mb-1" style={{ color: 'var(--accent-cyan)' }}>Broker XLSX (CDSL / Zerodha)</p>
                    <pre className="text-xs rounded p-2 overflow-x-auto" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
{`Stock Name | ISIN | Qty | Avg Buy Price
RELIANCE   | INE002A01018 | 10 | 2800.50`}
                    </pre>
                  </div>
                </div>
                <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                  ISIN codes are auto-resolved to NSE symbols. Symbols without .NS are auto-appended.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Loading skeleton */}
        {priceLoading && (
          <div
            className="rounded-lg flex items-center justify-center"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', minHeight: '300px' }}
          >
            <div className="text-center">
              <div
                className="w-8 h-8 rounded-full border-2 border-t-transparent mx-auto mb-3 animate-spin"
                style={{ borderColor: 'var(--accent-cyan)', borderTopColor: 'transparent' }}
              />
              <p style={{ color: 'var(--text-secondary)' }}>Fetching live prices for all holdings…</p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>This may take 10–20 seconds on first load</p>
            </div>
          </div>
        )}

        {!priceLoading && summary && (
          <PortfolioTable summary={summary} perfLoading={perfLoading} />
        )}
      </div>
    </div>
  );
}
