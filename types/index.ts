export type ProviderStatus = 'real' | 'fallback' | 'unavailable';

export interface ProviderStatuses {
  weather: ProviderStatus;
  events: ProviderStatus;
  transit: ProviderStatus;
  airport: ProviderStatus;
  rail: ProviderStatus;
  holidays: ProviderStatus;
}

export interface WeatherDetails {
  temp: number; // °C
  precipitationProbability: number; // 0 - 100
  precipitationIntensity: number; // mm/hour
  windSpeed: number; // km/h
  isThunderstorm: boolean;
  conditionText: string;
}

export interface EventDetails {
  id: string;
  title: string;
  venue: string;
  attendance: number;
  startTime: string; // ISO string
  endTime: string; // ISO string
  zoneId: string;
}

export interface TransitDetails {
  line: string; // e.g. "U8", "S3"
  type: 'subway' | 'suburban' | 'tram' | 'bus' | 'regional';
  severity: 'minor' | 'major' | 'closure' | 'strike';
  description: string;
  delayMinutes: number;
  affectedZones: string[]; // List of zone IDs
}

export interface AirportDetails {
  arrivalsNextHour: number;
  isArrivalWave: boolean;
  delayMinutes: number;
  description: string;
}

export interface RailDetails {
  station: string; // "Hauptbahnhof", etc.
  iceArrivalsNextHour: number;
  averageDelayMinutes: number;
  description: string;
  zoneId: string;
}

export interface HolidayDetails {
  isHoliday: boolean;
  holidayName?: string;
  isSchoolVacation: boolean;
}

export interface Zone {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radius: number; // in meters
  baseDemand: number; // 0 - 10
  tags: string[]; // e.g. ["transit", "nightlife", "shopping", "event-hub"]
}

export interface ZoneDemand {
  zoneId: string;
  name: string;
  lat: number;
  lng: number;
  score: number; // 0 - 100
  baseScore: number;
  weatherScore: number;
  eventsScore: number;
  airportRailScore: number;
  timeScore: number;
  transitDisruptionScore: number;
  synergyScore: number;
  reasons: string[];
  recommendation: string; // "Jetzt hinfahren", "In 10 Minuten positionieren", etc.
  scoreDelta: number; // change from previous window or baseline
  whatChangedText?: string;
}

export interface DemandResponse {
  zones: ZoneDemand[];
  providerStatus: ProviderStatuses;
  generatedAt: string;
  timeWindow: 'now' | '30' | '60' | '120';
  scenario: string;
  warnings: string[];
}

export type ShowcaseScenario =
  | 'normal'
  | 'heavy_rain'
  | 'rain_incoming'
  | 'friday_night'
  | 'event_ending'
  | 'bvg_strike'
  | 'ber_wave'
  | 'club_night'
  | 'rail_delay'
  | 'combo_storm';
