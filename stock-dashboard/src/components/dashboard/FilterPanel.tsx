'use client';

import { SECTORS } from '@/lib/stocks';

export interface FilterState {
  index: string;
  performance: string;
  sector: string;
  search: string;
  sortBy: string;
  sortDir: 'asc' | 'desc';
}

interface FilterPanelProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

const selectStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  color: 'var(--text-primary)',
  borderRadius: '6px',
  padding: '6px 10px',
  fontSize: '13px',
  width: '100%',
  outline: 'none',
  cursor: 'pointer',
};

const labelStyle = {
  fontSize: '11px',
  fontWeight: '600',
  letterSpacing: '0.05em',
  color: 'var(--text-muted)',
  textTransform: 'uppercase' as const,
  marginBottom: '4px',
  display: 'block',
};

export default function FilterPanel({ filters, onChange }: FilterPanelProps) {
  const set = (key: keyof FilterState) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) =>
    onChange({ ...filters, [key]: e.target.value });

  return (
    <aside
      className="rounded-lg p-4 flex flex-col gap-4"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        minWidth: '200px',
        width: '200px',
        flexShrink: 0,
      }}
    >
      <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Filters</div>

      <div>
        <label style={labelStyle}>Search</label>
        <input
          type="text"
          placeholder="Symbol or name..."
          value={filters.search}
          onChange={set('search')}
          style={{
            ...selectStyle,
            background: 'var(--bg-secondary)',
          }}
        />
      </div>

      <div>
        <label style={labelStyle}>Index</label>
        <select value={filters.index} onChange={set('index')} style={selectStyle}>
          <option value="ALL">All Indices</option>
          <option value="NIFTY50">NIFTY 50</option>
          <option value="SENSEX">Sensex</option>
          <option value="NIFTYBANK">NIFTY Bank</option>
        </select>
      </div>

      <div>
        <label style={labelStyle}>Performance</label>
        <select value={filters.performance} onChange={set('performance')} style={selectStyle}>
          <option value="ALL">All</option>
          <option value="BELOW_3M_HIGH">Below 3M High</option>
          <option value="BELOW_52W_HIGH">Below 52W High</option>
          <option value="NEAR_52W_LOW">Near 52W Low (5%)</option>
          <option value="POSITIVE_DAY">Positive Today</option>
          <option value="NEGATIVE_DAY">Negative Today</option>
        </select>
      </div>

      <div>
        <label style={labelStyle}>Sector</label>
        <select value={filters.sector} onChange={set('sector')} style={selectStyle}>
          <option value="ALL">All Sectors</option>
          {SECTORS.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div>
        <label style={labelStyle}>Sort By</label>
        <select value={filters.sortBy} onChange={set('sortBy')} style={selectStyle}>
          <option value="marketCap">Market Cap</option>
          <option value="price">Price</option>
          <option value="changePercent">Day Change%</option>
          <option value="oneMonthChange">1M Change%</option>
          <option value="threeMonthChange">3M Change%</option>
          <option value="sixMonthChange">6M Change%</option>
          <option value="pctBelowThreeMonthHigh">% Below 3M High</option>
          <option value="volume">Volume</option>
          <option value="high52w">52W High</option>
          <option value="pctAboveFiftyTwoWeekLow">% Above 52W Low</option>
        </select>
      </div>

      <div>
        <label style={labelStyle}>Direction</label>
        <select value={filters.sortDir} onChange={set('sortDir')} style={selectStyle}>
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>

      <button
        onClick={() =>
          onChange({
            index: 'ALL',
            performance: 'ALL',
            sector: 'ALL',
            search: '',
            sortBy: 'marketCap',
            sortDir: 'desc',
          })
        }
        className="text-xs py-1.5 rounded transition-colors"
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
        }}
      >
        Reset Filters
      </button>
    </aside>
  );
}
