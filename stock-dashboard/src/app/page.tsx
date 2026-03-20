'use client';

import { useState, useEffect } from 'react';
import Ticker from '@/components/layout/Ticker';
import IndexCard from '@/components/dashboard/IndexCard';
import FilterPanel, { FilterState } from '@/components/dashboard/FilterPanel';
import StockTable from '@/components/dashboard/StockTable';
import { StockQuote, IndexSummary } from '@/types/stock';

const DEFAULT_FILTERS: FilterState = {
  index: 'ALL',
  performance: 'ALL',
  sector: 'ALL',
  search: '',
  sortBy: 'marketCap',
  sortDir: 'desc',
};

export default function DashboardPage() {
  const [stocks, setStocks] = useState<StockQuote[]>([]);
  const [indices, setIndices] = useState<IndexSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/stocks');
      if (!res.ok) throw new Error('Failed to fetch stock data');
      const data = await res.json();
      setStocks(data.quotes ?? []);
      setIndices(data.indices ?? []);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <Ticker indices={indices} />

      <div className="max-w-[1600px] mx-auto px-4 py-4">
        {indices.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            {indices.map(idx => (
              <IndexCard key={idx.symbol} index={idx} />
            ))}
          </div>
        )}

        {error && (
          <div
            className="rounded-lg px-4 py-3 mb-4 text-sm flex items-center justify-between"
            style={{ background: 'rgba(255,71,87,0.1)', border: '1px solid rgba(255,71,87,0.3)', color: 'var(--accent-red)' }}
          >
            <span>{error}</span>
            <button
              onClick={loadData}
              className="text-xs px-3 py-1 rounded"
              style={{ background: 'rgba(255,71,87,0.2)', cursor: 'pointer', border: 'none', color: 'inherit' }}
            >
              Retry
            </button>
          </div>
        )}

        {lastUpdated && (
          <div className="text-xs mb-3 flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
            <span>Last updated: {lastUpdated.toLocaleTimeString('en-IN')}</span>
            <button
              onClick={loadData}
              className="px-2 py-0.5 rounded text-xs"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-secondary)' }}
            >
              Refresh
            </button>
          </div>
        )}

        <div className="flex gap-4 items-start">
          <FilterPanel filters={filters} onChange={setFilters} />
          <StockTable stocks={stocks} filters={filters} loading={loading} />
        </div>
      </div>
    </div>
  );
}
