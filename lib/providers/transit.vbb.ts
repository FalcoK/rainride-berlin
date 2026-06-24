import { TransitDetails } from '../../types';

interface StationMapping {
  id: string;
  name: string;
  affectedZones: string[];
}

const STATIONS: StationMapping[] = [
  { id: '900003201', name: 'Berlin Hauptbahnhof', affectedZones: ['hauptbahnhof', 'moabit'] },
  { id: '900100003', name: 'S+U Alexanderplatz', affectedZones: ['alexanderplatz', 'mitte', 'hackescher_markt', 'rosenthaler_platz'] },
  { id: '900100024', name: 'S+U Warschauer Straße', affectedZones: ['warschauer_strasse', 'kreuzberg', 'friedrichshain', 'mercedes_benz_arena'] },
  { id: '900110011', name: 'Ostbahnhof', affectedZones: ['ostbahnhof'] },
  { id: '900023201', name: 'S+U Zoologischer Garten', affectedZones: ['zoologischer_garten', 'kurfuerstendamm', 'charlottenburg'] },
  { id: '900120001', name: 'S+U Gesundbrunnen', affectedZones: ['gesundbrunnen', 'wedding'] }
];

export async function fetchRealTransit(): Promise<TransitDetails[]> {
  const allDisruptions: TransitDetails[] = [];
  const controller = new AbortController();
  // 3.5 seconds total budget since we fetch multiple endpoints or a combined query
  const id = setTimeout(() => controller.abort(), 3500);

  try {
    // To minimize requests, we select the top 3 stations to query in parallel
    const targetStations = STATIONS.slice(0, 3); // Hbf, Alex, Warschauer Str.

    const fetchPromises = targetStations.map(async (station) => {
      const url = `https://v6.vbb.transport.rest/stops/${station.id}/departures?duration=20&remarks=true`;
      const res = await fetch(url, { signal: controller.signal });
      
      if (!res.ok) {
        throw new Error(`VBB API error for station ${station.name}`);
      }

      const departures = await res.json();
      if (!Array.isArray(departures)) return [];

      const disruptions: TransitDetails[] = [];

      departures.forEach((dep: any) => {
        const lineName = dep.line?.name || 'ÖPNV';
        const product = dep.line?.product || 'bus';
        const delay = dep.delay !== null ? Math.floor(dep.delay / 60) : 0; // delay in minutes
        const cancelled = dep.cancelled === true;

        let severity: 'minor' | 'major' | 'closure' | 'strike' = 'minor';
        let description = '';

        if (cancelled) {
          severity = 'major';
          description = `${lineName} fällt aus am Bahnhof ${station.name}.`;
        } else if (delay >= 15) {
          severity = 'major';
          description = `${lineName} hat ${delay} Min Verspätung am Bahnhof ${station.name}.`;
        } else if (delay >= 5) {
          severity = 'minor';
          description = `${lineName} verspätet (+${delay} Min) am Bahnhof ${station.name}.`;
        }

        // Parse remarks for warning texts
        if (dep.remarks && dep.remarks.length > 0) {
          const warningRemarks = dep.remarks.filter((rem: any) => rem.type === 'warning');
          if (warningRemarks.length > 0) {
            severity = 'closure'; // line issues / construction
            description += ' ' + warningRemarks.map((w: any) => w.text).join(' ');
          }
        }

        if (cancelled || delay >= 5 || severity === 'closure') {
          disruptions.push({
            line: lineName,
            type: mapProductToType(product),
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

    // Deduplicate similar disruptions for clean results
    const uniqueDisruptions: TransitDetails[] = [];
    const seen = new Set<string>();

    allDisruptions.forEach((d) => {
      const key = `${d.line}-${d.severity}-${d.affectedZones.join(',')}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueDisruptions.push(d);
      }
    });

    return uniqueDisruptions.slice(0, 10); // cap at 10 disruptions
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}

function mapProductToType(product: string): 'subway' | 'suburban' | 'tram' | 'bus' | 'regional' {
  switch (product) {
    case 'subway':
    case 'u-bahn':
      return 'subway';
    case 'suburban':
    case 's-bahn':
      return 'suburban';
    case 'tram':
    case 'straßenbahn':
      return 'tram';
    case 'bus':
      return 'bus';
    default:
      return 'regional';
  }
}
