import { EventDetails } from '../../types';

export async function fetchRealEvents(): Promise<EventDetails[]> {
  const url = 'https://kulturdaten.berlin/api/events?limit=20'; // Public open data endpoint
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 3000); // 3 seconds timeout

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(id);

    if (!res.ok) {
      throw new Error(`Kulturdaten Berlin API returned status ${res.status}`);
    }

    const data = await res.json();
    if (!data || !Array.isArray(data.data)) {
      throw new Error('Unexpected Kulturdaten Berlin API response format');
    }

    // Map the real cultural events to our schema
    const events: EventDetails[] = data.data.map((item: any, idx: number) => {
      // Find a reasonable zone or map based on lat/lng or category
      // For POC, we map them to central zones like 'mitte' or 'alexanderplatz'
      const zoneIds = ['mitte', 'alexanderplatz', 'potsdamer_platz', 'hackescher_markt'];
      const zoneId = zoneIds[idx % zoneIds.length];

      const startTime = item.attributes?.startDate 
        ? new Date(item.attributes.startDate).toISOString()
        : new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour from now

      const endTime = item.attributes?.endDate
        ? new Date(item.attributes.endDate).toISOString()
        : new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(); // 3 hours from now

      return {
        id: item.id || `real-event-${idx}`,
        title: item.attributes?.title || 'Kulturelles Event',
        venue: item.attributes?.locationName || 'Berliner Kulturort',
        attendance: Math.floor(Math.random() * 500) + 150, // typical cultural event attendance
        startTime,
        endTime,
        zoneId
      };
    });

    return events;
  } catch (error) {
    clearTimeout(id);
    // Propagate the error so that the mock fallback takes over
    throw error;
  }
}
