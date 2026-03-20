import { IndexSummary } from '@/types/stock';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface IndexCardProps {
  index: IndexSummary;
}

export default function IndexCard({ index }: IndexCardProps) {
  const isPositive = index.changePercent >= 0;
  const color = isPositive ? 'var(--accent-green)' : 'var(--accent-red)';

  return (
    <div
      className="rounded-lg p-4 flex flex-col gap-1"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          {index.name}
        </span>
        <div className="flex items-center gap-1 text-xs font-semibold" style={{ color }}>
          {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {isPositive ? '+' : ''}{index.changePercent.toFixed(2)}%
        </div>
      </div>
      <div className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
        {index.price > 0
          ? index.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })
          : '--'}
      </div>
      <div className="text-xs" style={{ color }}>
        {isPositive ? '+' : ''}{index.change.toFixed(2)} today
      </div>
    </div>
  );
}
