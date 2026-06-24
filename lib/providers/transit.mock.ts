import { TransitDetails, ShowcaseScenario } from '../../types';

export function fetchMockTransit(scenario?: ShowcaseScenario): TransitDetails[] {
  const defaultDisruptions: TransitDetails[] = [
    {
      line: 'U8',
      type: 'subway',
      severity: 'minor',
      description: 'Signalstörung am Hermannplatz. Verspätungen auf der gesamten Linie U8.',
      delayMinutes: 6,
      affectedZones: ['neukoelln', 'alexanderplatz', 'rosenthaler_platz']
    },
    {
      line: 'S3',
      type: 'suburban',
      severity: 'major',
      description: 'Weichenschaden zwischen Ostbahnhof und Warschauer Straße. Zugverkehr unregelmäßig.',
      delayMinutes: 18,
      affectedZones: ['ostbahnhof', 'warschauer_strasse', 'mercedes_benz_arena']
    },
    {
      line: 'M10',
      type: 'tram',
      severity: 'closure',
      description: 'Gleisbauarbeiten an der Warschauer Str. SEV mit Bussen eingerichtet.',
      delayMinutes: 0,
      affectedZones: ['warschauer_strasse', 'friedrichshain', 'prenzlauer_berg']
    }
  ];

  // Showcase scenario overrides
  if (scenario === 'bvg_strike' || scenario === 'combo_storm') {
    const isStrike = scenario === 'bvg_strike';
    return [
      {
        line: 'U-Bahn-Netz',
        type: 'subway',
        severity: 'strike',
        description: isStrike 
          ? 'BVG Warnstreik! Der gesamte U-Bahn-Betrieb in Berlin ist vorübergehend eingestellt.'
          : 'Schwere Unwetterschäden im U-Bahn-Netz. Zahlreiche Streckenabschnitte wegen Überflutung gesperrt.',
        delayMinutes: 0,
        affectedZones: [
          'alexanderplatz', 'mitte', 'potsdamer_platz', 'friedrichstrasse', 
          'warschauer_strasse', 'kreuzberg', 'neukoelln', 'friedrichshain', 
          'prenzlauer_berg', 'kurfuerstendamm', 'zoologischer_garten', 
          'charlottenburg', 'schoeneberg', 'wedding', 'gesundbrunnen', 
          'moabit', 'hackescher_markt', 'rosenthaler_platz'
        ]
      },
      {
        line: 'Tram-Netz',
        type: 'tram',
        severity: 'strike',
        description: isStrike
          ? 'BVG Warnstreik! Straßenbahnen verkehren am heutigen Tag nicht.'
          : 'Sturmschäden blockieren Tram-Gleise im gesamten Ost-Zentrum.',
        delayMinutes: 0,
        affectedZones: ['alexanderplatz', 'warschauer_strasse', 'friedrichshain', 'prenzlauer_berg', 'hackescher_markt']
      },
      {
        line: 'S-Bahn-Netz',
        type: 'suburban',
        severity: 'major',
        description: isStrike
          ? 'Erhöhtes Fahrgastaufkommen bei der S-Bahn wegen BVG-Streik. Verspätungen und Überlastung.'
          : 'Sturmschäden an Oberleitungen. S-Bahn-Verkehr auf der Stadtbahn stark verzögert.',
        delayMinutes: 25,
        affectedZones: ['hauptbahnhof', 'friedrichstrasse', 'alexanderplatz', 'warschauer_strasse', 'ostbahnhof', 'zoologischer_garten']
      }
    ];
  }

  return defaultDisruptions;
}
