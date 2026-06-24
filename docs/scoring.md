# RainRide Berlin - Demand Scoring Model

The Demand Score represents the likelihood (0 to 100) of a ride request (taxi/Uber) originating within a specific Berlin zone during the selected time window (Now, +30m, +60m, +120m).

## Base Formula Weights

The score is calculated as a weighted sum of six key categories:

| Component | Weight | Max Points | Metrics Evaluated |
| :--- | :---: | :---: | :--- |
| **Wetter (Weather)** | 30% | 30 | Rain probability, intensity, wind speed, low temperature (<8°C), thunderstorms. |
| **Events** | 20% | 20 | Scheduled events in/near the zone, attendance size, start/end time offsets. |
| **Flughafen/Bahnhof** | 15% | 15 | Live arrivals at BER airport and major railway stations (ICE/IC schedules). |
| **Tageszeit & Wochentag** | 15% | 15 | Rush hours, weekend nightlife peaks, business hours, public holidays. |
| **ÖPNV-Störungen** | 10% | 10 | Bus/U-Bahn/S-Bahn delays, cancellations, line closures, and strikes near the zone. |
| **Hotspot-Basiswert** | 10% | 10 | Static historic demand density baseline of the specific zone. |

$$\text{Demand Score} = S_{\text{Weather}} + S_{\text{Events}} + S_{\text{Transit}} + S_{\text{AirportRail}} + S_{\text{Time}} + S_{\text{Baseline}} + \text{Synergy Bonuses}$$
*(Capped at 100, floored at 0)*

---

## Category Scoring Rules

### 1. Weather (Max 30 pts)
*   **Precipitation Probability:** Linear scaling up to 15 points (e.g. 80% probability = 12 points).
*   **Precipitation Intensity:** Heavy rain or snow adds up to 10 points.
*   **Temperature Impact:** Under 8°C adds 3 points; under 0°C adds 5 points.
*   **Wind Speed:** Over 30 km/h adds 3 points.
*   **Gewitter (Thunderstorm):** Direct bump of +10 points (capped within the 30-point category).

### 2. Events (Max 20 pts)
*   **Event Schedule Timing:**
    *   *Arrival phase* (30-60 mins before start): +5 to +10 points (depending on size).
    *   *Departure phase* (0-45 mins after end): +15 to +20 points (high taxi demand).
*   **Size Scaling:** Small (<1k people) = 3 pts; Medium (1k-5k) = 8 pts; Large (5k-15k) = 15 pts; Mega (15k+) = 20 pts.
*   **Distance Decay:** Applies if the event venue is near but not inside the zone (halves score per 1 km distance).

### 3. Flughafen/Bahnhof (Max 15 pts)
*   **BER Airport:** Score spikes when flight arrival waves land (e.g. 5+ flights arriving in a 30-minute window).
*   **Rail Hubs:** Calculated for Hauptbahnhof, Südkreuz, Ostbahnhof, Gesundbrunnen, and Zoologischer Garten. Spikes during ICE/IC arrival times. Delays on rail lines shift this score forward into the next time window.

### 4. Time & Day (Max 15 pts)
*   **Rush Hours:** Mon-Fri 07:30-09:30 and 16:30-18:30 (+10 points).
*   **Nightlife Peaks:** Fri-Sat & Sat-Sun 22:00-05:00 (+15 points in nightlife tags like Friedrichshain, Kreuzberg).
*   **Holidays:** Public holidays shift weekday profiles to Sunday profiles, increasing leisure hotspot scores.

### 5. ÖPNV Störungen (Max 10 pts)
*   **Disruption Weighting:**
    *   Minor delay (<10 mins): +2 points.
    *   Major delay / cancellation (>10 mins): +5 points.
    *   Line closure / SEV (replacement bus): +8 points.
    *   Transit Strike (Streik): +10 points (total replacement of transit capacity by taxi/car sharing).

### 6. Baseline (Max 10 pts)
*   Static historical demand of the zone (e.g., Alexanderplatz has base 10, Rosenthaler Platz has base 8, whereas Tempelhof has base 3).

---

## Synergy Bonuses (Dynamic Overlays)

When multiple negative or high-demand conditions occur simultaneously, they multiply demand exponentially. We add **Synergy Bonuses** directly to the final score (still capped at 100):

1.  **Regenbeginn + Eventende (+25 pts):** Rain starting exactly when a concert/match ends makes getting a cab extremely competitive.
2.  **Regen + ÖPNV-Störung (+15 pts):** People refuse to walk in the rain to replacement buses and order rides instead.
3.  **Freitagabend + Event (+10 pts):** Weekend energy combined with event crowds.
4.  **Club-Endzeit + Regen (+20 pts):** Clubgoers leaving at 4:00 AM in Friedrichshain/Kreuzberg during rain.
5.  **BER-Ankunftswelle + Schlechtes Wetter (+20 pts):** Travelers arriving at BER refuse public transit due to rain/storm and crowd the taxi ranks.
6.  **Bahnhof-Verspätungen + Regen (+15 pts):** Delayed passengers arriving at Hauptbahnhof in the rain seeking immediate shelter.

---

## Time-Window Projection

*   **Now:** Uses current live readings.
*   **+30m / +60m / +120m:** Projections utilize forecast data (hourly weather, scheduled event ending times, scheduled flight/rail arrivals, and predicted transit disruptions).
*   **Delta Calculation ("What changed?"):** Computes $Score_{target} - Score_{now}$. If delta exceeds 15 points, a descriptive note is added to highlight the trigger (e.g. *"Demand rises by +22 points due to rain starting and event ending at Uber Arena"*).
