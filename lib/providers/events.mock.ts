import { EventDetails, ShowcaseScenario } from '../../types';

export function fetchMockEvents(scenario?: ShowcaseScenario): EventDetails[] {
  const now = new Date();

  // Helper to generate times relative to now
  const relativeTime = (minutesOffset: number) => {
    return new Date(now.getTime() + minutesOffset * 60 * 1000).toISOString();
  };

  const defaultEvents: EventDetails[] = [
    {
      id: 'mock-event-1',
      title: 'Adele Live in Berlin',
      venue: 'Mercedes-Benz Arena (Uber Arena)',
      attendance: 17000,
      startTime: relativeTime(-150), // Started 2.5 hours ago
      endTime: relativeTime(30),     // Ends in 30 minutes
      zoneId: 'mercedes_benz_arena'
    },
    {
      id: 'mock-event-2',
      title: 'Hertha BSC vs. FC Schalke 04',
      venue: 'Olympiastadion',
      attendance: 74000,
      startTime: relativeTime(120),  // Starts in 2 hours
      endTime: relativeTime(240),    // Ends in 4 hours
      zoneId: 'olympiastadion'
    },
    {
      id: 'mock-event-3',
      title: 'IFA Unterhaltungselektronik-Messe',
      venue: 'Messe Berlin',
      attendance: 45000,
      startTime: relativeTime(-480), // Started 8 hours ago
      endTime: relativeTime(-30),    // Ended 30 minutes ago
      zoneId: 'messe_berlin'
    },
    {
      id: 'mock-event-4',
      title: 'Comedy-Gala: Kurt Krömer & Friends',
      venue: 'Tempodrom',
      attendance: 3500,
      startTime: relativeTime(-90),  // Started 1.5 hours ago
      endTime: relativeTime(15),     // Ends in 15 minutes
      zoneId: 'potsdamer_platz'
    },
    {
      id: 'mock-event-5',
      title: 'Gisbert zu Knyphausen Konzert',
      venue: 'Columbiahalle',
      attendance: 2800,
      startTime: relativeTime(45),   // Starts in 45 minutes
      endTime: relativeTime(165),
      zoneId: 'tempelhof'
    },
    {
      id: 'mock-event-6',
      title: 'Alba Berlin vs. FC Bayern München',
      venue: 'Max-Schmeling-Halle',
      attendance: 8500,
      startTime: relativeTime(-120), // Started 2 hours ago
      endTime: relativeTime(0),      // Ending EXACTLY NOW
      zoneId: 'prenzlauer_berg'
    },
    {
      id: 'mock-event-7',
      title: 'Der König der Löwen - Musical',
      venue: 'Theater des Westens',
      attendance: 1600,
      startTime: relativeTime(-180), // Ended 1 hour ago
      endTime: relativeTime(-60),
      zoneId: 'zoologischer_garten'
    }
  ];

  // Override or inject for active showcase scenarios
  if (scenario === 'event_ending' || scenario === 'combo_storm') {
    return [
      {
        id: 'scenario-event-ending',
        title: 'Coldplay - World Tour Concert (SOLD OUT)',
        venue: 'Mercedes-Benz Arena (Uber Arena)',
        attendance: 17500,
        startTime: relativeTime(-135), // Started 2h 15m ago
        endTime: relativeTime(-10),    // Ended EXACTLY 10 minutes ago (High taxi demand NOW!)
        zoneId: 'mercedes_benz_arena'
      },
      ...defaultEvents.filter(e => e.zoneId !== 'mercedes_benz_arena') // Remove conflicting events in the same zone
    ];
  }

  if (scenario === 'club_night') {
    // Inject late night club events ending soon
    return [
      {
        id: 'club-event-1',
        title: 'Berghain Clubnight - Closing Set',
        venue: 'Berghain',
        attendance: 2500,
        startTime: relativeTime(-600),
        endTime: relativeTime(45), // Ends in 45 minutes
        zoneId: 'kreuzberg'
      },
      {
        id: 'club-event-2',
        title: 'Watergate Showcase - Electronic Beats',
        venue: 'Watergate',
        attendance: 1200,
        startTime: relativeTime(-360),
        endTime: relativeTime(15), // Ends in 15 minutes
        zoneId: 'warschauer_strasse'
      },
      {
        id: 'club-event-3',
        title: 'Kater Blau Sunday Session',
        venue: 'Kater Blau',
        attendance: 1500,
        startTime: relativeTime(-480),
        endTime: relativeTime(-15), // Ended 15 minutes ago
        zoneId: 'friedrichshain'
      },
      ...defaultEvents // keep standard events too
    ];
  }

  return defaultEvents;
}
