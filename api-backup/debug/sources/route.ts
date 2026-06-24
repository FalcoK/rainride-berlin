import { NextRequest, NextResponse } from 'next/server';
import { loadAllData } from '@/lib/providers';
import { MemoryCache } from '@/lib/cache';

export async function GET(req: NextRequest) {
  try {
    const start = Date.now();
    const loadedData = await loadAllData('normal');
    const latencyMs = Date.now() - start;

    const envStatus = {
      OPENMETEO_ENABLED: process.env.OPENMETEO_ENABLED || 'not set (defaults to true)',
      OPENSKY_ENABLED: process.env.OPENSKY_ENABLED || 'not set (defaults to true)',
      VBB_ENABLED: process.env.VBB_ENABLED || 'not set (defaults to true)',
      BVG_ENABLED: process.env.BVG_ENABLED || 'not set (defaults to true)',
      USE_MOCK_FALLBACK: process.env.USE_MOCK_FALLBACK || 'not set (defaults to true)',
      MAPBOX_TOKEN_CONFIGURED: !!process.env.MAPBOX_TOKEN,
      TICKETMASTER_API_KEY_CONFIGURED: !!process.env.TICKETMASTER_API_KEY,
      EVENTBRITE_API_KEY_CONFIGURED: !!process.env.EVENTBRITE_API_KEY,
      AVIATIONSTACK_API_KEY_CONFIGURED: !!process.env.AVIATIONSTACK_API_KEY,
      FLIGHTLABS_API_KEY_CONFIGURED: !!process.env.FLIGHTLABS_API_KEY
    };

    const cacheDiagnostics = MemoryCache.getDiagnostics();

    return NextResponse.json({
      timestamp: new Date().toISOString(),
      diagnostics: {
        latencyMs,
        providerStatuses: loadedData.providerStatuses,
        warnings: loadedData.warnings
      },
      environment: envStatus,
      cache: {
        totalEntries: cacheDiagnostics.length,
        entries: cacheDiagnostics
      },
      sampleData: {
        weatherKeys: Object.keys(loadedData.weather),
        eventsCount: loadedData.events.length,
        transitCount: loadedData.transit.length,
        airport: loadedData.airport,
        railCount: loadedData.rail.length,
        holidays: loadedData.holidays
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        error: 'Debug failed',
        message: error.message
      },
      { status: 500 }
    );
  }
}
export const dynamic = 'force-dynamic';
