import { NextResponse } from 'next/server';
import { fetchBatchPrices } from '@/lib/yahoo';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbols = (searchParams.get('symbols') ?? '').split(',').filter(Boolean).slice(0, 300);

  if (symbols.length === 0) return NextResponse.json({});

  try {
    const data = await fetchBatchPrices(symbols);
    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60' },
    });
  } catch (error) {
    console.error('portfolio-prices error:', error);
    return NextResponse.json({}, { status: 500 });
  }
}
