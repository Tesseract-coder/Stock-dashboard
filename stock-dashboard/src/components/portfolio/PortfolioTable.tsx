'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { PortfolioHolding, PortfolioSummary } from '@/types/portfolio';
import { TrendingUp, TrendingDown, ArrowUp, ArrowDown, ChevronsUpDown } from 'lucide-react';

function fmt(n: number, dec = 2) {
  return n.toLocaleString('en-IN', { maximumFractionDigits: dec, minimumFractionDigits: dec });
}

function PctCell({ value, loading }: { value: number; loading?: boolean }) {
  if (loading) return <span style={{ color: 'var(--text-muted)' }}>…</span>;
  if (!value && value !== 0) return <span style={{ color: 'var(--text-muted)' }}>—</span>;
  const isPos = value >= 0;
  return (
    <span style={{ color: isPos ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: 500 }}>
      {isPos ? '+' : ''}{value.toFixed(2)}%
    </span>
  );
}

function PnLCell({ value, pct }: { value: number; pct: number }) {
  const isPos = value >= 0;
  const color = isPos ? 'var(--accent-green)' : 'var(--accent-red)';
  return (
    <div>
      <div className="font-semibold" style={{ color }}>
        {isPos ? '+' : '-'}₹{fmt(Math.abs(value), 0)}
      </div>
      <div className="text-xs flex items-center gap-0.5" style={{ color }}>
        {isPos ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
        {isPos ? '+' : ''}{pct.toFixed(2)}%
      </div>
    </div>
  );
}

interface SummaryCardProps { label: string; value: string; color?: string; sub?: string }
function SummaryCard({ label, value, color, sub }: SummaryCardProps) {
  return (
    <div
      className="rounded-lg p-4"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
    >
      <div className="text-xs uppercase tracking-wide mb-1" style={{ color: 'var(--text-muted)' }}>{label}</div>
      <div className="text-xl font-bold" style={{ color: color ?? 'var(--text-primary)' }}>{value}</div>
      {sub && <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{sub}</div>}
    </div>
  );
}

type SortKey = keyof PortfolioHolding;

interface ColDef {
  key: SortKey;
  label: string;
  sortable?: boolean;
  perf?: boolean;
}

const COLS: ColDef[] = [
  { key: 'symbol', label: 'Stock', sortable: true },
  { key: 'qty', label: 'Qty', sortable: true },
  { key: 'avgBuyPrice', label: 'Avg Buy', sortable: true },
  { key: 'currentPrice', label: 'Current', sortable: true },
  { key: 'changePercent', label: 'Day %', sortable: true },
  { key: 'oneMonthChange', label: 'vs 1M', sortable: true, perf: true },
  { key: 'threeMonthChange', label: 'vs 3M', sortable: true, perf: true },
  { key: 'sixMonthChange', label: 'vs 6M', sortable: true, perf: true },
  { key: 'investedAmount', label: 'Invested', sortable: true },
  { key: 'currentValue', label: 'Curr Value', sortable: true },
  { key: 'pnl', label: 'P&L', sortable: true },
];

interface PortfolioTableProps {
  summary: PortfolioSummary;
  perfLoading?: boolean;
}

export default function PortfolioTable({ summary, perfLoading }: PortfolioTableProps) {
  const { holdings, totalInvested, currentValue, totalPnL, totalPnLPercent } = summary;
  const [sortKey, setSortKey] = useState<SortKey>('pnl');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  const sorted = useMemo(() => {
    return [...holdings].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      const an = (av as number) ?? 0;
      const bn = (bv as number) ?? 0;
      return sortDir === 'asc' ? an - bn : bn - an;
    });
  }, [holdings, sortKey, sortDir]);

  // Sector allocation
  const sectorTotals = useMemo(() => {
    const map = new Map<string, number>();
    holdings.forEach(h => {
      map.set(h.sector, (map.get(h.sector) ?? 0) + h.currentValue);
    });
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([sector, val]) => ({ sector, val, pct: currentValue > 0 ? (val / currentValue) * 100 : 0 }));
  }, [holdings, currentValue]);

  function SortIcon({ col }: { col: ColDef }) {
    if (!col.sortable) return null;
    if (sortKey !== col.key) return <ChevronsUpDown size={11} style={{ opacity: 0.4 }} />;
    return sortDir === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />;
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <SummaryCard label="Total Invested" value={`₹${fmt(totalInvested, 0)}`} />
        <SummaryCard label="Current Value" value={`₹${fmt(currentValue, 0)}`} color="var(--accent-cyan)" />
        <SummaryCard
          label="Total P&L"
          value={`${totalPnL >= 0 ? '+' : '-'}₹${fmt(Math.abs(totalPnL), 0)}`}
          color={totalPnL >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'}
        />
        <SummaryCard
          label="P&L %"
          value={`${totalPnLPercent >= 0 ? '+' : ''}${totalPnLPercent.toFixed(2)}%`}
          color={totalPnLPercent >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'}
          sub={`${holdings.length} holdings`}
        />
      </div>

      {/* Sector allocation */}
      {sectorTotals.length > 0 && (
        <div
          className="rounded-lg p-4"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
        >
          <div className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: 'var(--text-muted)' }}>
            Sector Allocation (Top 6 by Value)
          </div>
          <div className="flex flex-col gap-2">
            {sectorTotals.map(({ sector, val, pct }) => (
              <div key={sector} className="flex items-center gap-3">
                <span className="text-xs w-28 shrink-0" style={{ color: 'var(--text-secondary)' }}>{sector}</span>
                <div className="flex-1 rounded-full overflow-hidden" style={{ background: 'var(--bg-secondary)', height: '6px' }}>
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${pct}%`, background: 'var(--accent-cyan)', transition: 'width 0.4s' }}
                  />
                </div>
                <span className="text-xs w-10 text-right shrink-0" style={{ color: 'var(--text-muted)' }}>{pct.toFixed(1)}%</span>
                <span className="text-xs w-20 text-right shrink-0" style={{ color: 'var(--text-secondary)' }}>₹{fmt(val, 0)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Holdings table */}
      <div
        className="rounded-lg overflow-hidden"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <div className="px-4 py-3 text-sm font-medium flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
          <span>{holdings.length} Holdings</span>
          {perfLoading && (
            <span className="text-xs flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
              <span className="w-2.5 h-2.5 rounded-full border border-t-transparent animate-spin inline-block" style={{ borderColor: 'var(--accent-cyan)', borderTopColor: 'transparent' }} />
              Loading 1M/3M/6M…
            </span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {COLS.map(col => (
                  <th
                    key={col.key}
                    className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide"
                    style={{
                      color: sortKey === col.key ? 'var(--accent-cyan)' : 'var(--text-muted)',
                      whiteSpace: 'nowrap',
                      cursor: col.sortable ? 'pointer' : 'default',
                      userSelect: 'none',
                    }}
                    onClick={() => col.sortable && handleSort(col.key)}
                  >
                    <span className="flex items-center gap-1">
                      {col.label}
                      <SortIcon col={col} />
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((h: PortfolioHolding) => (
                <tr key={h.symbol} className="stock-row" style={{ borderBottom: '1px solid var(--border)' }}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/stock/${encodeURIComponent(h.symbol)}`}
                        className="font-semibold text-sm hover:underline"
                        style={{ color: 'var(--accent-cyan)' }}
                      >
                        {h.symbol.replace('.NS', '')}
                      </Link>
                      {!h.isLivePrice && (
                        <span
                          className="text-xs px-1 rounded"
                          title="Using last known price (05-Mar-2026)"
                          style={{ background: 'rgba(255,71,87,0.15)', color: 'var(--accent-red)', fontSize: '10px' }}
                        >
                          hist
                        </span>
                      )}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{h.sector}</div>
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-primary)' }}>{h.qty}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>₹{fmt(h.avgBuyPrice)}</td>
                  <td className="px-4 py-3 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>₹{fmt(h.currentPrice)}</td>
                  <td className="px-4 py-3"><PctCell value={h.changePercent} /></td>
                  <td className="px-4 py-3"><PctCell value={h.oneMonthChange} loading={perfLoading} /></td>
                  <td className="px-4 py-3"><PctCell value={h.threeMonthChange} loading={perfLoading} /></td>
                  <td className="px-4 py-3"><PctCell value={h.sixMonthChange} loading={perfLoading} /></td>
                  <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>₹{fmt(h.investedAmount, 0)}</td>
                  <td className="px-4 py-3 text-sm" style={{ color: 'var(--accent-cyan)' }}>₹{fmt(h.currentValue, 0)}</td>
                  <td className="px-4 py-3">
                    <PnLCell value={h.pnl} pct={h.pnlPercent} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
