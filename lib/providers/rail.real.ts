import { RailDetails } from '../../types';

export async function fetchRealRail(): Promise<RailDetails[]> {
  // DB station ID for Berlin Hauptbahnhof is 8011160
  const stationId = '8011160';
  const url = `https://v6.db.transport.rest/stops/${stationId}/departures?duration=30&results=15`;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 3000); // 3 seconds budget

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(id);

    if (!res.ok) {
      throw new Error(`DB Rail API returned status ${res.status}`);
    }

    const departures = await res.json();
    if (!Array.isArray(departures)) {
      throw new Error('Unexpected DB Rail API response format');
    }

    // Filter long-distance trains (ICE, IC, EC, FLX)
    const longDistance = departures.filter((dep: any) => 
      ['nationalExpress', 'national'].includes(dep.line?.productName) ||
      ['ICE', 'IC', 'EC', 'FLX'].some(name => dep.line?.name?.includes(name))
    );

    let iceArrivalsNextHour = longDistance.length;
    let totalDelay = 0;
    let delayedCount = 0;

    longDistance.forEach((dep: any) => {
      const delay = dep.delay !== null ? Math.floor(dep.delay / 60) : 0;
      if (delay > 0) {
        totalDelay += delay;
        delayedCount++;
      }
    });

    const averageDelayMinutes = delayedCount > 0 ? Math.round(totalDelay / delayedCount) : 0;

    return [
      {
        station: 'Hauptbahnhof',
        iceArrivalsNextHour,
        averageDelayMinutes,
        description: `Bahn Live: ${iceArrivalsNextHour} ICE/IC-Züge erfasst. Durchschnittliche Verspätung: ${averageDelayMinutes} Min.`,
        zoneId: 'hauptbahnhof'
      }
    ];
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}
