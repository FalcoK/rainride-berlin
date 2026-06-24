import { RailDetails, ShowcaseScenario } from '../../types';

export function fetchMockRail(scenario?: ShowcaseScenario): RailDetails[] {
  const defaultRail: RailDetails[] = [
    {
      station: 'Hauptbahnhof',
      iceArrivalsNextHour: 6,
      averageDelayMinutes: 4,
      description: 'Zugverkehr am Hauptbahnhof läuft weitgehend planmäßig.',
      zoneId: 'hauptbahnhof'
    },
    {
      station: 'Ostbahnhof',
      iceArrivalsNextHour: 3,
      averageDelayMinutes: 2,
      description: 'Planmäßiger Fernverkehr am Ostbahnhof.',
      zoneId: 'ostbahnhof'
    },
    {
      station: 'Gesundbrunnen',
      iceArrivalsNextHour: 4,
      averageDelayMinutes: 5,
      description: 'Geringfügige Verspätungen im Nord-Süd-Tunnel.',
      zoneId: 'gesundbrunnen'
    },
    {
      station: 'Zoologischer Garten',
      iceArrivalsNextHour: 2,
      averageDelayMinutes: 3,
      description: 'Regionalverkehr am Bahnhof Zoo planmäßig.',
      zoneId: 'zoologischer_garten'
    }
  ];

  // Showcase scenarios
  if (scenario === 'rail_delay' || scenario === 'combo_storm') {
    const isStorm = scenario === 'combo_storm';
    return [
      {
        station: 'Hauptbahnhof',
        iceArrivalsNextHour: 8,
        averageDelayMinutes: isStorm ? 65 : 35,
        description: isStorm
          ? 'Bahnhotspot-Chaos: Schwere Sturmschäden auf den Zulaufstrecken. ICEs gestaut, massive Verspätungen!'
          : 'DB Großstörung: Stellwerksausfall auf der Ost-West-Trasse. ICE-Ankünfte um 35 Min verzögert!',
        zoneId: 'hauptbahnhof'
      },
      {
        station: 'Ostbahnhof',
        iceArrivalsNextHour: 4,
        averageDelayMinutes: isStorm ? 50 : 25,
        description: 'Fernzüge stauen sich im östlichen Stadtbahnbereich.',
        zoneId: 'ostbahnhof'
      },
      {
        station: 'Gesundbrunnen',
        iceArrivalsNextHour: 3,
        averageDelayMinutes: isStorm ? 40 : 20,
        description: 'Züge werden teilweise über den Außenring umgeleitet.',
        zoneId: 'gesundbrunnen'
      },
      {
        station: 'Zoologischer Garten',
        iceArrivalsNextHour: 2,
        averageDelayMinutes: 12,
        description: 'Verspätete Regionalexpress-Linien.',
        zoneId: 'zoologischer_garten'
      }
    ];
  }

  return defaultRail;
}
