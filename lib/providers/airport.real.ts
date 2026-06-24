import { AirportDetails } from '../../types';

export async function fetchRealAirport(): Promise<AirportDetails> {
  // Bounding box for Berlin Brandenburg Airport (BER) region
  const lamin = 52.30;
  const lomin = 13.40;
  const lamax = 52.42;
  const lomax = 13.60;
  const url = `https://opensky-network.org/api/states/all?lamin=${lamin}&lomin=${lomin}&lamax=${lamax}&lomax=${lomax}`;

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 3000); // 3 seconds budget

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(id);

    if (!res.ok) {
      throw new Error(`OpenSky API returned status ${res.status}`);
    }

    const data = await res.json();
    const aircraftCount = data.states ? data.states.length : 0;

    // Translate number of live aircraft in the BER airspace to arrival stats
    const arrivalsNextHour = Math.max(2, Math.min(18, aircraftCount * 2)); // map aircraft to arrival estimate
    const isArrivalWave = arrivalsNextHour >= 10;

    return {
      arrivalsNextHour,
      isArrivalWave,
      delayMinutes: aircraftCount > 6 ? 12 : 0, // estimate delay based on airspace density
      description: `Flugbetrieb BER Live: ${aircraftCount} Flugzeuge im Nahbereich erfasst.`
    };
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}
