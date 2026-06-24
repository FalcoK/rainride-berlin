import { AirportDetails, ShowcaseScenario } from '../../types';

export function fetchMockAirport(scenario?: ShowcaseScenario): AirportDetails {
  const hour = new Date().getHours();
  
  // Default scheduled wave pattern based on time of day
  let arrivalsNextHour = 4;
  let delayMinutes = 0;
  let description = 'Normaler Flugbetrieb am BER.';

  // Peak times: 08:00-10:00, 13:00-15:00, 18:00-21:00
  if ((hour >= 8 && hour <= 10) || (hour >= 18 && hour <= 21)) {
    arrivalsNextHour = 12;
    description = 'Erhöhtes Aufkommen (Abendwelle ankommender Flüge).';
  } else if (hour >= 23 || hour < 6) {
    arrivalsNextHour = 1; // night flight restrictions
    description = 'Nachtruhe / Minimaler Flugbetrieb.';
  }

  // Showcase scenarios
  if (scenario === 'ber_wave' || scenario === 'combo_storm') {
    const isStorm = scenario === 'combo_storm';
    return {
      arrivalsNextHour: 24,
      isArrivalWave: true,
      delayMinutes: isStorm ? 45 : 15,
      description: isStorm 
        ? 'BER Chaos: 24 Flüge landen verzögert wegen schwerem Gewitter. Hohe Nachfrage!'
        : 'BER Ankunftswelle: 24 internationale Flüge landen in den nächsten 60 Minuten. Taxistand überlastet!'
    };
  }

  return {
    arrivalsNextHour,
    isArrivalWave: arrivalsNextHour >= 10,
    delayMinutes,
    description
  };
}
