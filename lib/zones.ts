import { Zone } from '../types';

export const ZONES: Zone[] = [
  {
    id: 'alexanderplatz',
    name: 'Alexanderplatz',
    lat: 52.5219,
    lng: 13.4132,
    radius: 500,
    baseDemand: 9,
    tags: ['shopping', 'transit', 'sightseeing']
  },
  {
    id: 'mitte',
    name: 'Mitte (Zentrum)',
    lat: 52.5186,
    lng: 13.4083,
    radius: 800,
    baseDemand: 8,
    tags: ['business', 'sightseeing', 'dining']
  },
  {
    id: 'potsdamer_platz',
    name: 'Potsdamer Platz',
    lat: 52.5096,
    lng: 13.3759,
    radius: 600,
    baseDemand: 8,
    tags: ['business', 'shopping', 'transit', 'entertainment']
  },
  {
    id: 'hauptbahnhof',
    name: 'Hauptbahnhof',
    lat: 52.5251,
    lng: 13.3694,
    radius: 500,
    baseDemand: 10,
    tags: ['transit', 'rail-hub', 'business']
  },
  {
    id: 'friedrichstrasse',
    name: 'Friedrichstraße',
    lat: 52.5203,
    lng: 13.3873,
    radius: 400,
    baseDemand: 8,
    tags: ['business', 'shopping', 'transit']
  },
  {
    id: 'warschauer_strasse',
    name: 'Warschauer Straße',
    lat: 52.5060,
    lng: 13.4502,
    radius: 600,
    baseDemand: 9,
    tags: ['nightlife', 'transit', 'event-hub']
  },
  {
    id: 'ostbahnhof',
    name: 'Ostbahnhof',
    lat: 52.5067,
    lng: 13.4347,
    radius: 500,
    baseDemand: 7,
    tags: ['transit', 'rail-hub']
  },
  {
    id: 'kreuzberg',
    name: 'Kreuzberg (Schlesisches Tor)',
    lat: 52.5012,
    lng: 13.4418,
    radius: 600,
    baseDemand: 8,
    tags: ['nightlife', 'dining', 'residential']
  },
  {
    id: 'neukoelln',
    name: 'Neukölln (Hermannplatz)',
    lat: 52.4872,
    lng: 13.4251,
    radius: 700,
    baseDemand: 7,
    tags: ['nightlife', 'dining', 'transit']
  },
  {
    id: 'friedrichshain',
    name: 'Friedrichshain (Boxhagener Platz)',
    lat: 52.5104,
    lng: 13.4559,
    radius: 500,
    baseDemand: 8,
    tags: ['nightlife', 'dining', 'residential']
  },
  {
    id: 'prenzlauer_berg',
    name: 'Prenzlauer Berg (Kollwitzplatz)',
    lat: 52.5358,
    lng: 13.4169,
    radius: 600,
    baseDemand: 7,
    tags: ['dining', 'residential']
  },
  {
    id: 'kurfuerstendamm',
    name: 'Kurfürstendamm',
    lat: 52.5022,
    lng: 13.3311,
    radius: 800,
    baseDemand: 9,
    tags: ['shopping', 'business', 'dining']
  },
  {
    id: 'zoologischer_garten',
    name: 'Zoologischer Garten',
    lat: 52.5073,
    lng: 13.3324,
    radius: 500,
    baseDemand: 9,
    tags: ['transit', 'rail-hub', 'shopping']
  },
  {
    id: 'charlottenburg',
    name: 'Charlottenburg (Wilmersdorfer Str.)',
    lat: 52.5059,
    lng: 13.3065,
    radius: 600,
    baseDemand: 6,
    tags: ['shopping', 'residential']
  },
  {
    id: 'schoeneberg',
    name: 'Schöneberg (Nollendorfplatz)',
    lat: 52.4993,
    lng: 13.3539,
    radius: 500,
    baseDemand: 7,
    tags: ['nightlife', 'dining', 'residential']
  },
  {
    id: 'wedding',
    name: 'Wedding (Leopoldplatz)',
    lat: 52.5469,
    lng: 13.3592,
    radius: 600,
    baseDemand: 5,
    tags: ['transit', 'residential']
  },
  {
    id: 'gesundbrunnen',
    name: 'Gesundbrunnen',
    lat: 52.5484,
    lng: 13.3886,
    radius: 500,
    baseDemand: 7,
    tags: ['transit', 'rail-hub', 'shopping']
  },
  {
    id: 'messe_berlin',
    name: 'Messe Berlin',
    lat: 52.5065,
    lng: 13.2731,
    radius: 800,
    baseDemand: 6,
    tags: ['event-hub', 'business']
  },
  {
    id: 'olympiastadion',
    name: 'Olympiastadion',
    lat: 52.5146,
    lng: 13.2395,
    radius: 1000,
    baseDemand: 4,
    tags: ['event-hub']
  },
  {
    id: 'mercedes_benz_arena',
    name: 'Mercedes-Benz Arena (Uber Arena)',
    lat: 52.5046,
    lng: 13.4428,
    radius: 600,
    baseDemand: 8,
    tags: ['event-hub', 'nightlife', 'entertainment']
  },
  {
    id: 'ber_airport',
    name: 'BER Airport (T1/T2)',
    lat: 52.3667,
    lng: 13.5033,
    radius: 1500,
    baseDemand: 10,
    tags: ['transit', 'airport']
  },
  {
    id: 'tempelhof',
    name: 'Tempelhof (Tempelhofer Feld)',
    lat: 52.4797,
    lng: 13.3888,
    radius: 800,
    baseDemand: 4,
    tags: ['sightseeing', 'residential']
  },
  {
    id: 'moabit',
    name: 'Moabit (Turmstraße)',
    lat: 52.5262,
    lng: 13.3421,
    radius: 600,
    baseDemand: 5,
    tags: ['residential', 'dining']
  },
  {
    id: 'hackescher_markt',
    name: 'Hackescher Markt',
    lat: 52.5228,
    lng: 13.4023,
    radius: 400,
    baseDemand: 8,
    tags: ['shopping', 'dining', 'sightseeing', 'nightlife']
  },
  {
    id: 'rosenthaler_platz',
    name: 'Rosenthaler Platz',
    lat: 52.5299,
    lng: 13.4015,
    radius: 400,
    baseDemand: 8,
    tags: ['dining', 'nightlife', 'residential']
  }
];
