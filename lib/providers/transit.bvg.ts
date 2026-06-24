import { TransitDetails } from '../../types';

interface StationMapping {
  id: string;
  name: string;
  affectedZones: string[];
}

// BVG focuses on U-Bahn, Tram, Bus. We query major BVG stations:
const BVG_STATIONS: StationMapping[] = [
  { id: '900100003', name: 'Alexanderplatz (U)', affectedZones: ['alexanderplatz', 'mitte', 'hackescher_markt'] },
  { id: '900100024', name: 'Warschauer Straße (U)', affectedZones: ['warschauer_strasse', 'mercedes_benz_arena'] },
  { id: '900023201', name: 'Zoologischer Garten (U)', affectedZones: ['zoologischer_garten', 'kurfuerstendamm'] }
];

export async function fetchRealBvgTransit(): Promise<TransitDetails[]> {
  const allDisruptions: TransitDetails[] = [];
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 3500);

  try {
    const fetchPromises = BVG_STATIONS.map(async (station) => {
      // BVG transport rest endpoint
      const url = `https://v6.bvg.transport.rest/stops/${station.id}/departures?duration=20&remarks=true`;
      const res = await fetch(url, { signal: controller.signal });
      
      if (!res.ok) {
        throw new Error(`BVG API error for station ${station.name}`);
      }

      const departures = await res.json();
      if (!Array.isArray(departures)) return [];

      const disruptions: TransitDetails[] = [];

      departures.forEach((dep: any) => {
        const lineName = dep.line?.name || 'BVG';
        const product = dep.line?.product || 'bus';
        const delay = dep.delay !== null ? Math.floor(dep.delay / 60) : 0;
        const cancelled = dep.cancelled === true;

        let severity: 'minor' | 'major' | 'closure' | 'strike' = 'minor';
        let description = '';

        if (cancelled) {
          severity = 'major';
          description = `BVG Ausfall: ${lineName} am Bahnhof ${station.name}.`;
        } else if (delay >= 10) {
          severity = 'major';
          description = `BVG Verspätung: ${lineName} hat +${delay} Min am Bahnhof ${station.name}.`;
        } else if (delay >= 4) {
          severity = 'minor';
          description = `BVG Verzögerung: ${lineName} +${delay} Min am Bahnhof ${station.name}.`;
        }

        if (dep.remarks && dep.remarks.length > 0) {
          const warningRemarks = dep.remarks.filter((rem: any) => rem.type === 'warning');
          if (warningRemarks.length > 0) {
            severity = 'closure';
            description += ' ' + warningRemarks.map((w: any) => w.text).join(' ');
          }
        }

        if (cancelled || delay >= 4 || severity === 'closure') {
          disruptions.push({
            line: lineName,
            type: product === 'subway' ? 'subway' : product === 'tram' ? 'tram' : 'bus',
            severity,
            description: description.trim(),
            delayMinutes: delay,
            affectedZones: station.affectedZones
          });
        }
      });

      return disruptions;
    });

    const results = await Promise.all(fetchPromises);
    clearTimeout(id);

    results.forEach((list) => {
      allDisruptions.push(...list);
    });

    return allDisruptions.slice(0, 10);
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}
