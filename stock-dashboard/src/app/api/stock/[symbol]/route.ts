import { NextResponse } from 'next/server';
import { ALL_STOCKS } from '@/lib/stocks';
import { fetchSingleQuote, fetchHistorical } from '@/lib/yahoo';

export const revalidate = 300;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ symbol: string }> }
) {
  const { symbol } = await params;
  const decodedSymbol = decodeURIComponent(symbol);

  try {
    const stockMeta = ALL_STOCKS.find(s => s.symbol === decodedSymbol) ?? {
      symbol: decodedSymbol,
      name: decodedSymbol.replace('.NS', ''),
      sector: 'Unknown',
      indices: [],
    };

    const [quote, history] = await Promise.all([
      fetchSingleQuote(stockMeta),
      fetchHistorical(decodedSymbol, 180),
    ]);

    return NextResponse.json({ quote, history });
  } catch (error) {
    console.error(`Error fetching stock ${decodedSymbol}:`, error);
    return NextResponse.json(
      { error: `Failed to fetch data for ${decodedSymbol}` },
      { status: 500 }
    );
  }
}
