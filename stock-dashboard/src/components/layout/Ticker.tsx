'use client';

import { IndexSummary } from '@/types/stock';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface TickerProps {
  indices: IndexSummary[];
}

function TickerItem({ index }: { index: IndexSummary }) {
  const isPositive = index.changePercent >= 0;
  const color = isPositive ? 'var(--accent-green)' : 'var(--accent-red)';

  return (
    <span className="inline-flex items-center gap-2 px-6 text-sm whitespace-nowrap">
      <span style={{ color: 'var(--text-secondary)' }}>{index.name}</span>
      <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
        {index.price > 0 ? index.price.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '--'}
      </span>
      <span className="flex items-center gap-0.5 text-xs font-medium" style={{ color }}>
        {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
        {isPositive ? '+' : ''}{index.changePercent.toFixed(2)}%
      </span>
      <span className="text-xs" style={{ color }}>
        ({isPositive ? '+' : ''}{index.change.toFixed(2)})
      </span>
      <span style={{ color: 'var(--border)', marginLeft: '8px' }}>|</span>
    </span>
  );
}

export default function Ticker({ indices }: TickerProps) {
  if (!indices || indices.length === 0) return null;

  // Duplicate for seamless loop
  const doubled = [...indices, ...indices, ...indices, ...indices];

  return (
    <div
      className="overflow-hidden text-sm"
      style={{
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border)',
        height: '36px',
      }}
    >
      <div className="ticker-animate flex items-center h-full">
        {doubled.map((index, i) => (
          <TickerItem key={`${index.symbol}-${i}`} index={index} />
        ))}
      </div>
    </div>
  );
}
