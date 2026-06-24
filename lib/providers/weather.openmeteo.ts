import { WeatherDetails } from '../../types';

export async function fetchRealWeather(): Promise<Record<string, WeatherDetails>> {
  // Berlin Mitte coordinates
  const lat = 52.52;
  const lon = 13.41;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m&timezone=Europe%2FBerlin&forecast_days=2`;

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 3000); // 3 seconds timeout

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(id);

    if (!res.ok) {
      throw new Error(`Open-Meteo API returned status ${res.status}`);
    }

    const data = await res.json();
    if (!data.hourly || !data.hourly.time) {
      throw new Error('Invalid Open-Meteo response structure');
    }

    const hourly = data.hourly;
    const weatherByWindow: Record<string, WeatherDetails> = {};

    // Get current time to calculate window projections
    const nowMs = Date.now();
    const windows = [
      { key: 'now', offsetMs: 0 },
      { key: '30', offsetMs: 30 * 60 * 1000 },
      { key: '60', offsetMs: 60 * 60 * 1000 },
      { key: '120', offsetMs: 120 * 60 * 1000 }
    ];

    for (const win of windows) {
      const targetTimeMs = nowMs + win.offsetMs;
      
      // Find the closest hour index in the API response
      let closestIndex = 0;
      let minDiff = Infinity;

      for (let i = 0; i < hourly.time.length; i++) {
        const hourMs = new Date(hourly.time[i]).getTime();
        const diff = Math.abs(hourMs - targetTimeMs);
        if (diff < minDiff) {
          minDiff = diff;
          closestIndex = i;
        }
      }

      const weatherCode = hourly.weather_code[closestIndex];
      // WMO Weather interpretation Codes: 95, 96, 99 are thunderstorm
      const isThunderstorm = [95, 96, 99].includes(weatherCode);

      weatherByWindow[win.key] = {
        temp: hourly.temperature_2m[closestIndex],
        precipitationProbability: hourly.precipitation_probability[closestIndex] ?? 0,
        precipitationIntensity: hourly.precipitation[closestIndex] ?? 0,
        windSpeed: hourly.wind_speed_10m[closestIndex] ?? 0,
        isThunderstorm,
        conditionText: getWeatherConditionText(weatherCode)
      };
    }

    return weatherByWindow;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}

function getWeatherConditionText(code: number): string {
  if (code === 0) return 'Klarer Himmel';
  if ([1, 2, 3].includes(code)) return 'Bewölkt';
  if ([45, 48].includes(code)) return 'Nebel';
  if ([51, 53, 55].includes(code)) return 'Nieselregen';
  if ([61, 63, 65].includes(code)) return 'Regen';
  if ([71, 73, 75].includes(code)) return 'Schneefall';
  if ([80, 81, 82].includes(code)) return 'Regenschauer';
  if ([95, 96, 99].includes(code)) return 'Gewitter';
  return 'Unbekannt';
}
