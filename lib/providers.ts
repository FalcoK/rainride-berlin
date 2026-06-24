import { 
  ProviderStatuses, 
  WeatherDetails, 
  EventDetails, 
  TransitDetails, 
  AirportDetails, 
  RailDetails, 
  HolidayDetails,
  ShowcaseScenario
} from '../types';

import { fetchRealWeather } from './providers/weather.openmeteo';
import { fetchMockWeather } from './providers/weather.mock';
import { fetchRealEvents } from './providers/events.real';
import { fetchMockEvents } from './providers/events.mock';
import { fetchRealTransit } from './providers/transit.vbb';
import { fetchRealBvgTransit } from './providers/transit.bvg';
import { fetchMockTransit } from './providers/transit.mock';
import { fetchRealAirport } from './providers/airport.real';
import { fetchMockAirport } from './providers/airport.mock';
import { fetchRealRail } from './providers/rail.real';
import { fetchMockRail } from './providers/rail.mock';
import { fetchRealHolidays } from './providers/holidays.real';
import { fetchMockHolidays } from './providers/holidays.mock';

export interface LoadedData {
  weather: Record<string, WeatherDetails>;
  events: EventDetails[];
  transit: TransitDetails[];
  airport: AirportDetails;
  rail: RailDetails[];
  holidays: HolidayDetails;
  providerStatuses: ProviderStatuses;
  warnings: string[];
}

export async function loadAllData(scenario?: ShowcaseScenario): Promise<LoadedData> {
  const statuses: ProviderStatuses = {
    weather: 'unavailable',
    events: 'unavailable',
    transit: 'unavailable',
    airport: 'unavailable',
    rail: 'unavailable',
    holidays: 'unavailable'
  };
  
  const warnings: string[] = [];

  // Environment Toggles (defaulting to true if not specified)
  const isWeatherEnabled = process.env.OPENMETEO_ENABLED !== 'false';
  const isEventsEnabled = process.env.EVENTBRITE_API_KEY || process.env.TICKETMASTER_API_KEY ? true : false; // for real, but kulturdaten is free
  const isTransitEnabled = process.env.VBB_ENABLED !== 'false';
  const isBvgEnabled = process.env.BVG_ENABLED !== 'false';
  const isAirportEnabled = process.env.OPENSKY_ENABLED !== 'false';
  const isHolidaysEnabled = true;
  const useMockFallback = process.env.USE_MOCK_FALLBACK !== 'false';

  // We execute all fetches in parallel using Promise.allSettled for robustness
  const weatherPromise = (async () => {
    if (isWeatherEnabled && (!scenario || scenario === 'normal')) {
      try {
        const data = await fetchRealWeather();
        statuses.weather = 'real';
        return data;
      } catch (err: any) {
        warnings.push(`Wetter-API Fehler: ${err.message}. Nutze Fallback.`);
      }
    }
    if (useMockFallback) {
      statuses.weather = 'fallback';
      return fetchMockWeather(scenario);
    }
    throw new Error('Weather data unavailable');
  })();

  const eventsPromise = (async () => {
    // Kulturdaten Berlin is free and does not require keys, so we always try it
    if (!scenario || scenario === 'normal') {
      try {
        const data = await fetchRealEvents();
        statuses.events = 'real';
        return data;
      } catch (err: any) {
        warnings.push(`Event-API Fehler: ${err.message}. Nutze Fallback.`);
      }
    }
    if (useMockFallback) {
      statuses.events = 'fallback';
      return fetchMockEvents(scenario);
    }
    throw new Error('Events data unavailable');
  })();

  const transitPromise = (async () => {
    if ((isTransitEnabled || isBvgEnabled) && (!scenario || scenario === 'normal')) {
      try {
        // Try VBB first, if down try BVG
        let data: TransitDetails[] = [];
        if (isTransitEnabled) {
          data = await fetchRealTransit();
          statuses.transit = 'real';
        } else if (isBvgEnabled) {
          data = await fetchRealBvgTransit();
          statuses.transit = 'real';
        }
        return data;
      } catch (err: any) {
        warnings.push(`ÖPNV-API Fehler: ${err.message}. Nutze Fallback.`);
      }
    }
    if (useMockFallback) {
      statuses.transit = 'fallback';
      return fetchMockTransit(scenario);
    }
    throw new Error('Transit data unavailable');
  })();

  const airportPromise = (async () => {
    if (isAirportEnabled && (!scenario || scenario === 'normal')) {
      try {
        const data = await fetchRealAirport();
        statuses.airport = 'real';
        return data;
      } catch (err: any) {
        warnings.push(`Flughafen-API Fehler: ${err.message}. Nutze Fallback.`);
      }
    }
    if (useMockFallback) {
      statuses.airport = 'fallback';
      return fetchMockAirport(scenario);
    }
    throw new Error('Airport data unavailable');
  })();

  const railPromise = (async () => {
    if (!scenario || scenario === 'normal') {
      try {
        const data = await fetchRealRail();
        statuses.rail = 'real';
        return data;
      } catch (err: any) {
        warnings.push(`Bahn-API Fehler: ${err.message}. Nutze Fallback.`);
      }
    }
    if (useMockFallback) {
      statuses.rail = 'fallback';
      return fetchMockRail(scenario);
    }
    throw new Error('Rail data unavailable');
  })();

  const holidaysPromise = (async () => {
    if (isHolidaysEnabled && (!scenario || scenario === 'normal')) {
      try {
        const data = await fetchRealHolidays();
        statuses.holidays = 'real';
        return data;
      } catch (err: any) {
        warnings.push(`Feiertag-API Fehler: ${err.message}. Nutze Fallback.`);
      }
    }
    if (useMockFallback) {
      statuses.holidays = 'fallback';
      return fetchMockHolidays(scenario);
    }
    throw new Error('Holiday data unavailable');
  })();

  // Await all outcomes
  const [weatherRes, eventsRes, transitRes, airportRes, railRes, holidaysRes] = await Promise.allSettled([
    weatherPromise,
    eventsPromise,
    transitPromise,
    airportPromise,
    railPromise,
    holidaysPromise
  ]);

  // Extract results, falling back to empty/mock sets if rejected
  const weather = weatherRes.status === 'fulfilled' ? weatherRes.value : fetchMockWeather(scenario);
  const events = eventsRes.status === 'fulfilled' ? eventsRes.value : fetchMockEvents(scenario);
  const transit = transitRes.status === 'fulfilled' ? transitRes.value : fetchMockTransit(scenario);
  const airport = airportRes.status === 'fulfilled' ? airportRes.value : fetchMockAirport(scenario);
  const rail = railRes.status === 'fulfilled' ? railRes.value : fetchMockRail(scenario);
  const holidays = holidaysRes.status === 'fulfilled' ? holidaysRes.value : fetchMockHolidays(scenario);

  return {
    weather,
    events,
    transit,
    airport,
    rail,
    holidays,
    providerStatuses: statuses,
    warnings
  };
}
