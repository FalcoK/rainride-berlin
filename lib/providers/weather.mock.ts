import { WeatherDetails, ShowcaseScenario } from '../../types';

export function fetchMockWeather(scenario?: ShowcaseScenario): Record<string, WeatherDetails> {
  const defaultWeather = (timeKey: string): WeatherDetails => {
    // Generates normal, slightly cloudy Berlin summer weather by default
    return {
      temp: 18,
      precipitationProbability: 10,
      precipitationIntensity: 0,
      windSpeed: 12,
      isThunderstorm: false,
      conditionText: 'Leicht bewölkt'
    };
  };

  const weatherByWindow: Record<string, WeatherDetails> = {
    now: defaultWeather('now'),
    '30': defaultWeather('30'),
    '60': defaultWeather('60'),
    '120': defaultWeather('120')
  };

  // Override based on active showcase scenario
  if (scenario === 'heavy_rain' || scenario === 'combo_storm') {
    const isStorm = scenario === 'combo_storm';
    const rainWeather = {
      temp: 7,
      precipitationProbability: 95,
      precipitationIntensity: 8.5, // mm/h (Heavy)
      windSpeed: isStorm ? 38 : 18,
      isThunderstorm: isStorm,
      conditionText: isStorm ? 'Starkregen & Gewitter' : 'Starkregen'
    };
    weatherByWindow.now = { ...rainWeather };
    weatherByWindow['30'] = { ...rainWeather };
    weatherByWindow['60'] = { ...rainWeather };
    weatherByWindow['120'] = { ...rainWeather, precipitationIntensity: 4.0, conditionText: 'Mäßiger Regen' };
  } else if (scenario === 'rain_incoming') {
    // Rain starts in 20 minutes
    weatherByWindow.now = {
      temp: 14,
      precipitationProbability: 15,
      precipitationIntensity: 0,
      windSpeed: 15,
      isThunderstorm: false,
      conditionText: 'Bewölkt, windig'
    };
    weatherByWindow['30'] = {
      temp: 11,
      precipitationProbability: 85,
      precipitationIntensity: 4.5, // Rain starts
      windSpeed: 22,
      isThunderstorm: false,
      conditionText: 'Regenbeginn'
    };
    weatherByWindow['60'] = {
      temp: 9,
      precipitationProbability: 90,
      precipitationIntensity: 7.0, // Peak rain
      windSpeed: 25,
      isThunderstorm: false,
      conditionText: 'Anhaltender Regen'
    };
    weatherByWindow['120'] = {
      temp: 10,
      precipitationProbability: 40,
      precipitationIntensity: 0.8, // Clearing
      windSpeed: 18,
      isThunderstorm: false,
      conditionText: 'Regenschauer abklingend'
    };
  }

  return weatherByWindow;
}
