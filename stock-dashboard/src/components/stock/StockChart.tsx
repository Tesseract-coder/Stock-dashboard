'use client';

import {
  ComposedChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
} from 'recharts';
import { HistoricalPrice } from '@/types/stock';

interface StockChartProps {
  data: HistoricalPrice[];
  symbol: string;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) {
  if (!active || !payload || !payload.length) return null;

  const price = payload.find(p => p.name === 'close')?.value;
  const volume = payload.find(p => p.name === 'volume')?.value;

  return (
    <div
      className="rounded-lg p-3 text-xs"
      style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border)',
        color: 'var(--text-primary)',
      }}
    >
      <div className="font-semibold mb-1">{label}</div>
      {price !== undefined && (
        <div>Close: <span style={{ color: 'var(--accent-cyan)' }}>₹{price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span></div>
      )}
      {volume !== undefined && (
        <div style={{ color: 'var(--text-secondary)' }}>Vol: {(volume / 1e5).toFixed(2)}L</div>
      )}
    </div>
  );
}

export default function StockChart({ data, symbol }: StockChartProps) {
  if (!data || data.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-lg"
        style={{ height: '300px', background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
      >
        No chart data available
      </div>
    );
  }

  const minPrice = Math.min(...data.map(d => d.close)) * 0.98;
  const maxPrice = Math.max(...data.map(d => d.close)) * 1.02;

  const firstClose = data[0]?.close ?? 0;
  const lastClose = data[data.length - 1]?.close ?? 0;
  const isUp = lastClose >= firstClose;
  const lineColor = isUp ? 'var(--accent-green)' : 'var(--accent-red)';
  const fillColor = isUp ? 'rgba(0,255,136,0.08)' : 'rgba(255,71,87,0.08)';

  return (
    <div style={{ width: '100%', height: '320px' }}>
      <ResponsiveContainer width="100%" height="75%">
        <ComposedChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <defs>
            <linearGradient id={`grad-${symbol}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={isUp ? '#00ff88' : '#ff4757'} stopOpacity={0.3} />
              <stop offset="95%" stopColor={isUp ? '#00ff88' : '#ff4757'} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="date"
            tickFormatter={(d) => {
              const date = new Date(d);
              return `${date.getDate()}/${date.getMonth() + 1}`;
            }}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            interval={Math.floor(data.length / 6)}
          />
          <YAxis
            domain={[minPrice, maxPrice]}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
            width={55}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="close"
            stroke={lineColor}
            strokeWidth={1.5}
            fill={`url(#grad-${symbol})`}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
      <ResponsiveContainer width="100%" height="25%">
        <ComposedChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="date" hide />
          <YAxis
            tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${(v / 1e5).toFixed(0)}L`}
            width={55}
          />
          <Bar dataKey="volume" fill="rgba(0,212,255,0.3)" name="volume" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
