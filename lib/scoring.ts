import { Zone, ZoneDemand, WeatherDetails, EventDetails, TransitDetails, AirportDetails, RailDetails, HolidayDetails, ShowcaseScenario } from '../types';
import { ZONES } from './zones';
import { getDistanceKm } from './geo';

/**
 * Calculates demand scores for all 25 zones in Berlin for a specific time window
 * 
 * @param window The time window: 'now', '30', '60', or '120'
 * @param loadedData The data fetched from all providers
 * @param previousDemands Demands from a previous window (e.g. 'now') to calculate what changed
 * @returns Array of calculated ZoneDemand objects
 */
export function calculateDemandScores(
  window: 'now' | '30' | '60' | '120',
  loadedData: {
    weather: Record<string, WeatherDetails>;
    events: EventDetails[];
    transit: TransitDetails[];
    airport: AirportDetails;
    rail: RailDetails[];
    holidays: HolidayDetails;
  },
  previousDemands?: ZoneDemand[],
  scenario?: ShowcaseScenario
): ZoneDemand[] {
  const weather = loadedData.weather[window] || loadedData.weather['now'];
  const nowWeather = loadedData.weather['now']; // used to detect "rain starting"
  const { events, transit, airport, rail, holidays } = loadedData;

  const targetTime = new Date(Date.now() + getTimeOffsetMs(window));

  return ZONES.map((zone) => {
    // 1. Base Score (max 10 points)
    const baseScore = zone.baseDemand; // directly maps 0-10 to 0-10 points

    // 2. Weather Score (max 30 points)
    const weatherScore = calculateWeatherScore(weather);

    // 3. Events Score (max 20 points)
    const eventsScore = calculateEventsScore(zone, events, targetTime);

    // 4. Airport & Rail Score (max 15 points)
    const airportRailScore = calculateAirportRailScore(zone, airport, rail);

    // 5. Time & Day Score (max 15 points)
    const timeScore = calculateTimeScore(zone, targetTime, holidays);

    // 6. Transit Disruption Score (max 10 points)
    const transitDisruptionScore = calculateTransitDisruptionScore(zone, transit);

    // 7. Synergy Bonuses (Capped and added to final sum, max 100 overall)
    const { synergyScore, synergyReasons, activeSynergies } = calculateSynergyBonuses(
      zone,
      window,
      weather,
      nowWeather,
      events,
      transit,
      airport,
      rail,
      targetTime
    );

    // Calculate total score (weighted sum)
    let rawScore = baseScore + weatherScore + eventsScore + airportRailScore + timeScore + transitDisruptionScore + synergyScore;
    const finalScore = Math.max(0, Math.min(100, Math.round(rawScore)));

    // Generate human-readable reasons (top 3)
    const reasons = generateReasons(
      zone,
      baseScore,
      weatherScore,
      eventsScore,
      airportRailScore,
      timeScore,
      transitDisruptionScore,
      synergyScore,
      synergyReasons,
      weather,
      airport,
      rail
    );

    // Generate recommendation based on score and timing
    const recommendation = generateRecommendation(finalScore, window);

    // Calculate score delta from previous window (usually 'now')
    let scoreDelta = 0;
    let whatChangedText = undefined;

    if (previousDemands) {
      const prev = previousDemands.find(d => d.zoneId === zone.id);
      if (prev) {
        scoreDelta = finalScore - prev.score;
        if (Math.abs(scoreDelta) >= 12) {
          whatChangedText = generateWhatChangedText(scoreDelta, activeSynergies, weather, nowWeather, zone);
        }
      }
    }

    return {
      zoneId: zone.id,
      name: zone.name,
      lat: zone.lat,
      lng: zone.lng,
      score: finalScore,
      baseScore,
      weatherScore,
      eventsScore,
      airportRailScore,
      timeScore,
      transitDisruptionScore,
      synergyScore,
      reasons,
      recommendation,
      scoreDelta,
      whatChangedText
    };
  });
}

function getTimeOffsetMs(window: 'now' | '30' | '60' | '120'): number {
  switch (window) {
    case '30': return 30 * 60 * 1000;
    case '60': return 60 * 60 * 1000;
    case '120': return 120 * 60 * 1000;
    default: return 0;
  }
}

// Weather scoring (Max 30)
function calculateWeatherScore(weather: WeatherDetails): number {
  let score = 0;

  // Precipitation Probability (Max 15)
  score += (weather.precipitationProbability / 100) * 15;

  // Precipitation Intensity (Max 10)
  // 0 mm/h = 0, 1-2 mm/h = 4, 3-5 mm/h = 7, >5 mm/h = 10
  if (weather.precipitationIntensity > 5) {
    score += 10;
  } else if (weather.precipitationIntensity > 2) {
    score += 7;
  } else if (weather.precipitationIntensity > 0) {
    score += 4;
  }

  // Low Temperature
  if (weather.temp < 0) {
    score += 5;
  } else if (weather.temp < 8) {
    score += 3;
  }

  // High Wind
  if (weather.windSpeed > 30) {
    score += 3;
  }

  // Thunderstorm
  if (weather.isThunderstorm) {
    score += 10;
  }

  return Math.min(30, score);
}

// Events scoring (Max 20)
function calculateEventsScore(zone: Zone, events: EventDetails[], targetTime: Date): number {
  let maxEventScore = 0;

  events.forEach((event) => {
    // Calculate distance from event zone/coordinates (or if it matches the zoneId directly)
    let distanceKm = 0;
    if (event.zoneId !== zone.id) {
      // Find event zone coordinates
      const eventZone = ZONES.find(z => z.id === event.zoneId);
      if (eventZone) {
        distanceKm = getDistanceKm(zone.lat, zone.lng, eventZone.lat, eventZone.lng);
      } else {
        return; // skip if unknown zone
      }
    }

    // Only consider events within 3.5 km
    if (distanceKm > 3.5) return;

    const eventStart = new Date(event.startTime);
    const eventEnd = new Date(event.endTime);

    // Difference in minutes between target projection time and event start/end
    const minToStart = (eventStart.getTime() - targetTime.getTime()) / (60 * 1000);
    const minAfterEnd = (targetTime.getTime() - eventEnd.getTime()) / (60 * 1000);

    let eventBaseScore = 0;

    // Size weighting
    let sizeFactor = 5; // small
    if (event.attendance > 15000) sizeFactor = 20; // mega
    else if (event.attendance > 5000) sizeFactor = 15; // large
    else if (event.attendance > 1000) sizeFactor = 10; // medium

    // Time window analysis
    if (minToStart > 0 && minToStart <= 60) {
      // Arrival phase (30-60 mins before start)
      const ratio = minToStart <= 30 ? 0.6 : 1.0; // demand peaks 30-45 mins before
      eventBaseScore = sizeFactor * ratio * 0.5; // arrival is lower taxi demand than departure
    } else if (minAfterEnd >= -15 && minAfterEnd <= 45) {
      // Departure phase (0-45 mins after end)
      // High density spike
      eventBaseScore = sizeFactor * 1.0;
    } else if (targetTime >= eventStart && targetTime <= eventEnd) {
      // During the event (low taxi demand)
      eventBaseScore = sizeFactor * 0.15;
    }

    // Distance decay: Halves for every 1.2 km distance
    const distanceDecay = Math.exp(-distanceKm / 1.2);
    const finalEventContribution = eventBaseScore * distanceDecay;

    if (finalEventContribution > maxEventScore) {
      maxEventScore = finalEventContribution;
    }
  });

  return Math.min(20, maxEventScore);
}

// Airport & Rail (Max 15)
function calculateAirportRailScore(zone: Zone, airport: AirportDetails, rail: RailDetails[]): number {
  if (zone.id === 'ber_airport') {
    let score = 0;
    // Scale 0-24 arrivals to 0-10 points
    score += Math.min(10, (airport.arrivalsNextHour / 24) * 10);
    if (airport.isArrivalWave) score += 3;
    if (airport.delayMinutes > 15) score += 2;
    return Math.min(15, score);
  }

  const isRailHub = zone.tags.includes('rail-hub');
  if (isRailHub) {
    const stationData = rail.find(r => r.zoneId === zone.id);
    if (stationData) {
      let score = 0;
      // Scale 0-8 ICE arrivals to 0-10 points
      score += Math.min(10, (stationData.iceArrivalsNextHour / 8) * 10);
      if (stationData.averageDelayMinutes > 15) score += 5;
      return Math.min(15, score);
    }
  }

  return 0;
}

// Time scoring (Max 15)
function calculateTimeScore(zone: Zone, targetTime: Date, holidays: HolidayDetails): number {
  const hour = targetTime.getHours();
  const minutes = targetTime.getMinutes();
  const timeVal = hour + minutes / 60;
  const day = targetTime.getDay(); // 0 is Sunday, 6 is Saturday
  
  const isWeekend = day === 0 || day === 6 || holidays.isHoliday;
  
  let score = 0;

  // 1. Rush hour (Mon-Fri 07:30-09:30 and 16:30-18:30)
  if (!isWeekend) {
    const isMorningRush = timeVal >= 7.5 && timeVal <= 9.5;
    const isEveningRush = timeVal >= 16.5 && timeVal <= 18.5;
    if (isMorningRush || isEveningRush) {
      score += 10;
    }
  }

  // 2. Nightlife Peaks (Fri-Sat & Sat-Sun 22:00-05:00 in nightlife zones)
  const isNightlifeTime = timeVal >= 22 || timeVal <= 5.0;
  const isNightlifeDay = day === 5 || day === 6 || day === 0; // Friday, Saturday, Sunday
  if (isNightlifeTime && isNightlifeDay && zone.tags.includes('nightlife')) {
    score += 15; // Nightlife peak in Kreuzberg/Friedrichshain
  }

  // 3. General shopping / business peaks
  const isShoppingTime = timeVal >= 10.0 && timeVal <= 20.0;
  if (isShoppingTime && zone.tags.includes('shopping')) {
    score += isWeekend ? 8 : 4;
  }

  return Math.min(15, score || 2); // default baseline of 2 points for general time
}

// Transit disruptions (Max 10)
function calculateTransitDisruptionScore(zone: Zone, transit: TransitDetails[]): number {
  let maxScore = 0;

  transit.forEach((dis) => {
    if (dis.affectedZones.includes(zone.id)) {
      let score = 0;
      if (dis.severity === 'strike') score = 10;
      else if (dis.severity === 'closure') score = 8;
      else if (dis.severity === 'major') score = 5;
      else if (dis.severity === 'minor') score = 2;

      if (score > maxScore) {
        maxScore = score;
      }
    }
  });

  return Math.min(10, maxScore);
}

// Synergy bonuses (calculated separately)
interface SynergyResult {
  synergyScore: number;
  synergyReasons: string[];
  activeSynergies: string[];
}

function calculateSynergyBonuses(
  zone: Zone,
  window: 'now' | '30' | '60' | '120',
  weather: WeatherDetails,
  nowWeather: WeatherDetails,
  events: EventDetails[],
  transit: TransitDetails[],
  airport: AirportDetails,
  rail: RailDetails[],
  targetTime: Date
): SynergyResult {
  let score = 0;
  const synergyReasons: string[] = [];
  const activeSynergies: string[] = [];

  const isRaining = weather.precipitationIntensity > 1.0 || weather.precipitationProbability > 60;
  const isStormy = weather.isThunderstorm || weather.windSpeed > 35;
  const hasDisruption = transit.some(d => d.affectedZones.includes(zone.id) && ['major', 'closure', 'strike'].includes(d.severity));
  
  // 1. Regenbeginn + Eventende (+25 pts)
  // Check if rain starts: target window is wet, but current window 'now' is dry (or it is the 30m window)
  const isRainStarting = isRaining && (nowWeather.precipitationIntensity <= 0.5 && nowWeather.precipitationProbability < 40);
  
  // Check if an event ends in/near this zone in the target window
  const eventEnding = events.find((e) => {
    if (e.zoneId !== zone.id) return false;
    const eventEnd = new Date(e.endTime);
    const minAfterEnd = (targetTime.getTime() - eventEnd.getTime()) / (60 * 1000);
    return minAfterEnd >= -10 && minAfterEnd <= 40; // ending right around target window
  });

  if ((isRainStarting || (isRaining && window === '30')) && eventEnding) {
    score += 25;
    activeSynergies.push('rain_event_end');
    synergyReasons.push(`Regenbeginn trifft auf Eventende an der ${eventEnding.venue} (+25)`);
  }

  // 2. Regen + ÖPNV-Störung (+15 pts)
  if (isRaining && hasDisruption) {
    score += 15;
    activeSynergies.push('rain_transit_disruption');
    synergyReasons.push('Schlechtes Wetter erschwert ÖPNV-Ausfälle (+15)');
  }

  // 3. Freitagabend + Event (+10 pts)
  const isFridayNight = targetTime.getDay() === 5 && targetTime.getHours() >= 18 && targetTime.getHours() <= 23;
  const hasEventInZone = events.some(e => e.zoneId === zone.id);
  if (isFridayNight && hasEventInZone) {
    score += 10;
    activeSynergies.push('friday_event');
    synergyReasons.push('Freitagabend-Event zieht massenhaft Besucher an (+10)');
  }

  // 4. Club-Endzeit + Regen (+20 pts)
  const isClubEndTime = targetTime.getHours() >= 2 && targetTime.getHours() <= 5;
  if (isClubEndTime && zone.tags.includes('nightlife') && isRaining) {
    score += 20;
    activeSynergies.push('club_rain');
    synergyReasons.push('Clubheimweg im Regen sorgt für extreme Uber-Nachfrage (+20)');
  }

  // 5. BER-Ankunftswelle + schlechtes Wetter (+20 pts)
  if (zone.id === 'ber_airport' && airport.isArrivalWave && (isRaining || isStormy)) {
    score += 20;
    activeSynergies.push('ber_wave_storm');
    synergyReasons.push('Ankunftswelle am BER trifft auf Unwetter/Regen (+20)');
  }

  // 6. Bahnhof-Verspätungen + Regen (+15 pts)
  const isRailHub = zone.tags.includes('rail-hub');
  const stationRail = rail.find(r => r.zoneId === zone.id);
  const hasRailDelays = stationRail && stationRail.averageDelayMinutes >= 15;
  if (isRailHub && hasRailDelays && isRaining) {
    score += 15;
    activeSynergies.push('rail_delay_rain');
    synergyReasons.push(`ICE-Verspätungen am Bahnhof + Regen blockieren Taxis (+15)`);
  }

  return {
    synergyScore: score,
    synergyReasons,
    activeSynergies
  };
}

// Generate reasons (Top 3)
function generateReasons(
  zone: Zone,
  baseScore: number,
  weatherScore: number,
  eventsScore: number,
  airportRailScore: number,
  timeScore: number,
  transitScore: number,
  synergyScore: number,
  synergyReasons: string[],
  weather: WeatherDetails,
  airport: AirportDetails,
  rail: RailDetails[]
): string[] {
  const reasonsList: Array<{ text: string; weight: number }> = [];

  // Add weather reason
  if (weatherScore >= 15) {
    reasonsList.push({
      text: `${weather.conditionText} (${weather.temp}°C, Regenwahrsch. ${weather.precipitationProbability}%) erhöht Fußgängerunlust.`,
      weight: weatherScore
    });
  }

  // Add event reason
  if (eventsScore >= 8) {
    reasonsList.push({
      text: `Veranstaltung am Hotspot zieht viele Fahrgäste an.`,
      weight: eventsScore
    });
  }

  // Add airport/rail reason
  if (zone.id === 'ber_airport' && airportRailScore >= 6) {
    reasonsList.push({
      text: `Ankunftswelle am BER mit ${airport.arrivalsNextHour} Flügen in der nächsten Stunde.`,
      weight: airportRailScore
    });
  } else if (zone.tags.includes('rail-hub')) {
    const station = rail.find(r => r.zoneId === zone.id);
    if (station && station.iceArrivalsNextHour >= 3) {
      reasonsList.push({
        text: `ICE/IC-Ankunftswelle am ${station.station} (${station.iceArrivalsNextHour} Züge, ${station.averageDelayMinutes}m Verspätung).`,
        weight: airportRailScore
      });
    }
  }

  // Add transit disruptions
  if (transitScore >= 5) {
    reasonsList.push({
      text: `ÖPNV-Störung / Ausfälle in der Zone zwingen Fahrgäste auf Taxis umzusteigen.`,
      weight: transitScore
    });
  }

  // Add time reason
  if (timeScore >= 12) {
    if (zone.tags.includes('nightlife')) {
      reasonsList.push({
        text: `Wochenend-Clubbetrieb und Nachtleben-Peak.`,
        weight: timeScore
      });
    } else {
      reasonsList.push({
        text: `Berufsverkehr und Rush-Hour-Fahrten im Stadtgebiet.`,
        weight: timeScore
      });
    }
  }

  // Add synergy reasons
  synergyReasons.forEach((syn) => {
    reasonsList.push({
      text: syn,
      weight: 25 // prioritize synergy descriptions
    });
  });

  // Sort by weight descending
  reasonsList.sort((a, b) => b.weight - a.weight);

  // Fallback if list is empty
  if (reasonsList.length === 0) {
    reasonsList.push({ text: `Solide Grundnachfrage in der Zone ${zone.name}.`, weight: 1 });
  }

  return reasonsList.map(r => r.text).slice(0, 3);
}

function generateRecommendation(score: number, window: string): string {
  if (score >= 80) {
    return window === 'now' ? 'Sofort hinfahren!' : 'In 15 Minuten vor Ort positionieren!';
  } else if (score >= 60) {
    return 'Gute Nachfrage, hinfahren falls in der Nähe.';
  } else if (score >= 40) {
    return 'Moderate Nachfrage, Position halten.';
  }
  return 'Wenig Aktivität, andere Zone bevorzugen.';
}

function generateWhatChangedText(
  delta: number,
  activeSynergies: string[],
  weather: WeatherDetails,
  nowWeather: WeatherDetails,
  zone: Zone
): string {
  const prefix = delta > 0 ? `Nachfrage steigt +${delta} Punkte` : `Nachfrage sinkt ${delta} Punkte`;
  const triggers: string[] = [];

  if (activeSynergies.includes('rain_event_end')) {
    triggers.push('wegen Regenbeginn und Eventende');
  } else if (activeSynergies.includes('ber_wave_storm')) {
    triggers.push('wegen Ankunftswelle und schwerem Gewitter');
  } else {
    // Single triggers
    if (delta > 0) {
      if (weather.precipitationIntensity > nowWeather.precipitationIntensity) {
        triggers.push('durch einsetzenden Regen');
      }
      if (zone.tags.includes('nightlife') && new Date().getHours() >= 22) {
        triggers.push('durch startenden Nachtleben-Peak');
      }
    } else {
      if (weather.precipitationIntensity < nowWeather.precipitationIntensity) {
        triggers.push('durch abklingenden Regen');
      }
    }
  }

  return `${prefix} ${triggers.join(' und ')}.`;
}
