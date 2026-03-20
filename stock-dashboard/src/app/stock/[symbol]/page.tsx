'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, TrendingUp, TrendingDown } from 'lucide-react';
import StockChart from '@/components/stock/StockChart';
import StockInfo from '@/components/stock/StockInfo';
import { StockQuote, HistoricalPrice } from '@/types/stock';

interface StockDetailProps {
  params: Promise<{ symbol: string }>;
}

export default function StockDetailPage({ params }: StockDetailProps) {
  const { symbol } = use(params);
  const decodedSymbol = decodeURIComponent(symbol);

  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [history, setHistory] = useState<HistoricalPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/stock/${encodeURIComponent(decodedSymbol)}`);
        if (!res.ok) throw new Error('Failed to fetch stock data');
        const data = await res.json();
        setQuote(data.quote);
        setHistory(data.history);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [decodedSymbol]);

  const displaySymbol = decodedSymbol.replace('.NS', '');

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <div className="max-w-[1400px] mx-auto px-4 py-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm mb-4 hover:opacity-80 transition-opacity"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        {loading && (
          <div
            className="flex items-center justify-center rounded-lg"
            style={{ height: '400px', background: 'var(--bg-card)', border: '1px solid var(--border)' }}
          >
            <div className="text-center">
              <div
                className="w-8 h-8 rounded-full border-2 border-t-transparent mx-auto mb-3 animate-spin"
                style={{ borderColor: 'var(--accent-cyan)', borderTopColor: 'transparent' }}
              />
              <p style={{ color: 'var(--text-secondary)' }}>Loading {displaySymbol}...</p>
            </div>
          </div>
        )}

        {error && (
          <div
            className="rounded-lg px-4 py-3 text-sm"
            style={{ background: 'rgba(255,71,87,0.1)', border: '1px solid rgba(255,71,87,0.3)', color: 'var(--accent-red)' }}
          >
            {error}
          </div>
        )}

        {!loading && quote && (
          <div className="flex flex-col gap-4">
            {/* Header */}
            <div
              className="rounded-lg p-4"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <div className="flex items-start justify-between flex-wrap gap-2">
                <div>
                  <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    {displaySymbol}
                  </h1>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{quote.name}</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    ₹{quote.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </div>
                  <div
                    className="flex items-center gap-1 justify-end text-sm font-semibold"
                    style={{ color: quote.changePercent >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}
                  >
                    {quote.changePercent >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {quote.changePercent >= 0 ? '+' : ''}{quote.changePercent.toFixed(2)}%
                    <span className="font-normal text-xs">({quote.change >= 0 ? '+' : ''}{quote.change.toFixed(2)})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Chart */}
            <div
              className="rounded-lg p-4"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <h2 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>
                6-Month Price History
              </h2>
              <StockChart data={history} symbol={decodedSymbol} />
            </div>

            {/* Metrics */}
            <div
              className="rounded-lg p-4"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <h2 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>
                Key Metrics
              </h2>
              <StockInfo quote={quote} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
