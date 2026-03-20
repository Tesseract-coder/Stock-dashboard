'use client';

import { useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
} from '@tanstack/react-table';
import Link from 'next/link';
import { StockQuote } from '@/types/stock';
import { FilterState } from './FilterPanel';
import { ArrowUpDown } from 'lucide-react';

function fmt(n: number, dec = 2) {
  if (!n || n === 0) return '--';
  return n.toLocaleString('en-IN', { maximumFractionDigits: dec, minimumFractionDigits: dec });
}

function fmtCr(n: number) {
  if (!n || n === 0) return '--';
  if (n >= 1e12) return `₹${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(0)}Cr`;
  return `₹${(n / 1e5).toFixed(0)}L`;
}

function fmtVol(n: number) {
  if (!n || n === 0) return '--';
  if (n >= 1e7) return `${(n / 1e7).toFixed(2)}Cr`;
  if (n >= 1e5) return `${(n / 1e5).toFixed(2)}L`;
  return n.toLocaleString('en-IN');
}

interface PctCellProps { value: number; invert?: boolean }
function PctCell({ value, invert = false }: PctCellProps) {
  if (!value && value !== 0) return <span style={{ color: 'var(--text-muted)' }}>--</span>;
  const isGood = invert ? value <= 0 : value >= 0;
  return (
    <span style={{ color: isGood ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: 500 }}>
      {value >= 0 ? '+' : ''}{value.toFixed(2)}%
    </span>
  );
}

interface StockTableProps {
  stocks: StockQuote[];
  filters: FilterState;
  loading?: boolean;
}

export default function StockTable({ stocks, filters, loading }: StockTableProps) {
  const filtered = useMemo(() => {
    let data = [...stocks];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      data = data.filter(
        s => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
      );
    }

    if (filters.index !== 'ALL') {
      data = data.filter(s => s.indices.includes(filters.index));
    }

    if (filters.sector !== 'ALL') {
      data = data.filter(s => s.sector === filters.sector);
    }

    if (filters.performance !== 'ALL') {
      switch (filters.performance) {
        case 'BELOW_3M_HIGH':
          data = data.filter(s => s.threeMonthHigh > 0 && s.price < s.threeMonthHigh);
          break;
        case 'BELOW_52W_HIGH':
          data = data.filter(s => s.high52w > 0 && s.price < s.high52w);
          break;
        case 'NEAR_52W_LOW':
          data = data.filter(s => s.low52w > 0 && s.pctAboveFiftyTwoWeekLow <= 5);
          break;
        case 'POSITIVE_DAY':
          data = data.filter(s => s.changePercent >= 0);
          break;
        case 'NEGATIVE_DAY':
          data = data.filter(s => s.changePercent < 0);
          break;
      }
    }

    const key = filters.sortBy as keyof StockQuote;
    data.sort((a, b) => {
      const av = (a[key] as number) ?? 0;
      const bv = (b[key] as number) ?? 0;
      return filters.sortDir === 'asc' ? av - bv : bv - av;
    });

    return data;
  }, [stocks, filters]);

  const columns = useMemo<ColumnDef<StockQuote>[]>(() => [
    {
      accessorKey: 'symbol',
      header: 'Symbol',
      cell: ({ getValue, row }) => (
        <Link
          href={`/stock/${encodeURIComponent(row.original.symbol)}`}
          className="font-semibold text-sm hover:underline"
          style={{ color: 'var(--accent-cyan)' }}
        >
          {(getValue() as string).replace('.NS', '')}
        </Link>
      ),
    },
    {
      accessorKey: 'name',
      header: 'Company',
      cell: ({ getValue }) => (
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {getValue() as string}
        </span>
      ),
    },
    {
      accessorKey: 'sector',
      header: 'Sector',
      cell: ({ getValue }) => (
        <span
          className="text-xs px-2 py-0.5 rounded"
          style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
        >
          {getValue() as string}
        </span>
      ),
    },
    {
      accessorKey: 'price',
      header: 'Price',
      cell: ({ getValue }) => (
        <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          ₹{fmt(getValue() as number)}
        </span>
      ),
    },
    {
      accessorKey: 'changePercent',
      header: 'Day %',
      cell: ({ getValue }) => <PctCell value={getValue() as number} />,
    },
    {
      accessorKey: 'oneMonthChange',
      header: 'vs 1M',
      cell: ({ getValue }) => <PctCell value={getValue() as number} />,
    },
    {
      accessorKey: 'threeMonthChange',
      header: 'vs 3M',
      cell: ({ getValue }) => <PctCell value={getValue() as number} />,
    },
    {
      accessorKey: 'sixMonthChange',
      header: 'vs 6M',
      cell: ({ getValue }) => <PctCell value={getValue() as number} />,
    },
    {
      accessorKey: 'threeMonthHigh',
      header: '3M High',
      cell: ({ getValue }) => (
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          ₹{fmt(getValue() as number)}
        </span>
      ),
    },
    {
      accessorKey: 'pctBelowThreeMonthHigh',
      header: '% from 3M High',
      cell: ({ getValue }) => <PctCell value={-(getValue() as number)} invert />,
    },
    {
      accessorKey: 'high52w',
      header: '52W High',
      cell: ({ getValue }) => (
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          ₹{fmt(getValue() as number)}
        </span>
      ),
    },
    {
      accessorKey: 'low52w',
      header: '52W Low',
      cell: ({ getValue }) => (
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          ₹{fmt(getValue() as number)}
        </span>
      ),
    },
    {
      accessorKey: 'volume',
      header: 'Volume',
      cell: ({ getValue }) => (
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {fmtVol(getValue() as number)}
        </span>
      ),
    },
    {
      accessorKey: 'marketCap',
      header: 'Mkt Cap',
      cell: ({ getValue }) => (
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {fmtCr(getValue() as number)}
        </span>
      ),
    },
  ], []);

  const table = useReactTable({
    data: filtered,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (loading) {
    return (
      <div
        className="flex-1 rounded-lg flex items-center justify-center"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', minHeight: '400px' }}
      >
        <div className="text-center">
          <div
            className="w-8 h-8 rounded-full border-2 border-t-transparent mx-auto mb-3 animate-spin"
            style={{ borderColor: 'var(--accent-cyan)', borderTopColor: 'transparent' }}
          />
          <p style={{ color: 'var(--text-secondary)' }}>Loading stock data...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex-1 rounded-lg overflow-hidden"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
    >
      <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)' }}>
        <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          {filtered.length} stocks
        </span>
        <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
          <ArrowUpDown size={12} /> Click column headers to sort via filter panel
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left" style={{ borderCollapse: 'collapse' }}>
          <thead>
            {table.getHeaderGroups().map(hg => (
              <tr key={hg.id} style={{ borderBottom: '1px solid var(--border)' }}>
                {hg.headers.map(header => (
                  <th
                    key={header.id}
                    className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide"
                    style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map(row => (
              <tr
                key={row.id}
                className="stock-row"
                style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
              >
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="px-4 py-2.5" style={{ whiteSpace: 'nowrap' }}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="py-12 text-center" style={{ color: 'var(--text-muted)' }}>
            No stocks match the current filters.
          </div>
        )}
      </div>
    </div>
  );
}
