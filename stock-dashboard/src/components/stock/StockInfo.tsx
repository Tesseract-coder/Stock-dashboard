import { StockQuote } from '@/types/stock';

interface MetricCardProps {
  label: string;
  value: string;
  highlight?: boolean;
}

function MetricCard({ label, value, highlight }: MetricCardProps) {
  return (
    <div
      className="rounded-lg p-3 flex flex-col gap-1"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
    >
      <span className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
        {label}
      </span>
      <span
        className="text-base font-semibold"
        style={{ color: highlight ? 'var(--accent-cyan)' : 'var(--text-primary)' }}
      >
        {value}
      </span>
    </div>
  );
}

function fmt(n: number, dec = 2) {
  if (!n || n === 0) return '--';
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: dec })}`;
}

function fmtCr(n: number) {
  if (!n || n === 0) return '--';
  if (n >= 1e12) return `₹${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(0)} Cr`;
  return `₹${(n / 1e5).toFixed(0)} L`;
}

interface StockInfoProps {
  quote: StockQuote;
}

export default function StockInfo({ quote }: StockInfoProps) {
  const metrics = [
    { label: 'Current Price', value: fmt(quote.price), highlight: true },
    { label: 'Day Change', value: `${quote.changePercent >= 0 ? '+' : ''}${quote.changePercent.toFixed(2)}%` },
    { label: 'Day High', value: fmt(quote.dayHigh) },
    { label: 'Day Low', value: fmt(quote.dayLow) },
    { label: '52W High', value: fmt(quote.high52w) },
    { label: '52W Low', value: fmt(quote.low52w) },
    { label: '3M High', value: fmt(quote.threeMonthHigh) },
    { label: '% from 3M High', value: quote.threeMonthHigh > 0 ? `-${quote.pctBelowThreeMonthHigh.toFixed(2)}%` : '--' },
    { label: 'Market Cap', value: fmtCr(quote.marketCap) },
    { label: 'P/E Ratio', value: quote.pe ? quote.pe.toFixed(1) : '--' },
    { label: 'Sector', value: quote.sector },
    { label: 'Indices', value: quote.indices.join(', ') || '--' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {metrics.map(m => (
        <MetricCard key={m.label} label={m.label} value={m.value} highlight={m.highlight} />
      ))}
    </div>
  );
}
