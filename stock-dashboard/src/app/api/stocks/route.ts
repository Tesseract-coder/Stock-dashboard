import { NextResponse } from 'next/server';
import { ALL_STOCKS } from '@/lib/stocks';
import { fetchBatchQuotes, fetchIndexSummaries } from '@/lib/yahoo';

export const revalidate = 300; // 5 minute cache

export async function GET() {
  try {
    const [quotes, indices] = await Promise.all([
      fetchBatchQuotes(ALL_STOCKS),
      fetchIndexSummaries(),
    ]);

    return NextResponse.json({ quotes, indices });
  } catch (error) {
    console.error('Error fetching stocks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stock data' },
      { status: 500 }
    );
  }
}
