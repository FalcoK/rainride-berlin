import { NextRequest, NextResponse } from 'next/server';
import { loadAllData } from '@/lib/providers';
import { calculateDemandScores } from '@/lib/scoring';
import { ShowcaseScenario } from '@/types';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  
  // Parse timeWindow: 'now' | '30' | '60' | '120'
  const windowParam = searchParams.get('window') || 'now';
  const window = ['now', '30', '60', '120'].includes(windowParam) 
    ? (windowParam as 'now' | '30' | '60' | '120')
    : 'now';

  // Parse showcase scenario
  const scenarioParam = searchParams.get('scenario') || 'normal';
  const scenario = scenarioParam as ShowcaseScenario;

  try {
    // 1. Load weather, events, transit, airport, rail, and holiday data
    const loadedData = await loadAllData(scenario);

    // 2. To compute deltas/changes, we always calculate 'now' first
    const nowDemands = calculateDemandScores('now', loadedData, undefined, scenario);

    let finalDemands = nowDemands;
    if (window !== 'now') {
      // Calculate target window, passing nowDemands to evaluate deltas
      finalDemands = calculateDemandScores(window, loadedData, nowDemands, scenario);
    }

    // 3. Assemble response
    return NextResponse.json({
      zones: finalDemands,
      providerStatus: loadedData.providerStatuses,
      generatedAt: new Date().toISOString(),
      timeWindow: window,
      scenario,
      warnings: loadedData.warnings
    });
  } catch (error: any) {
    console.error('Error in /api/demand:', error);
    return NextResponse.json(
      { 
        error: 'Calculation failed', 
        message: error.message,
        zones: [],
        providerStatus: {
          weather: 'unavailable',
          events: 'unavailable',
          transit: 'unavailable',
          airport: 'unavailable',
          rail: 'unavailable',
          holidays: 'unavailable'
        },
        warnings: [error.message]
      },
      { status: 500 }
    );
  }
}
export const dynamic = 'force-dynamic';
