# RainRide Berlin - Data Sources Registry

This registry documents all real, open-source, and mock fallback data sources integrated into the RainRide Berlin POC.

| Source Name | Endpoint URL | API Key Needed | Free | Data Quality | Rate Limits / Limitations | Implementation Status |
| :--- | :--- | :---: | :---: | :--- | :--- | :---: |
| **Open-Meteo Weather** | `https://api.open-meteo.com/v1/forecast` | No | Yes | Excellent (Hourly forecast, temp, precipitation, wind) | 10,000 req/day per IP | **Real** (with Mock fallback) |
| **VBB Transit API** | `https://v6.vbb.transport.rest` | No | Yes | High (Real-time delays, departures, line disruptions) | 100 req/min, HAFAS wrapper | **Real** (with Mock fallback) |
| **Kulturdaten Berlin** | `https://kulturdaten.berlin/api` | No | Yes | High (Public cultural events, locations, details) | Community-maintained | **Real** (with Mock fallback) |
| **Feiertage API** | `https://feiertage-api.de/api/` | No | Yes | High (German federal state holidays, Berlin support) | No strict limit | **Real** (with Mock fallback) |
| **OpenSky Network (BER)** | `https://opensky-network.org/api` | No | Yes | Medium (ADS-B state vectors, no flight schedules) | 4,000 req/day (anonymous) | **Fallback** (uses schedule mocks) |
| **DB Rail API** | `https://v6.db.transport.rest` | No | Yes | High (ICE/IC arrivals, platform, delay data) | 100 req/min | **Real** (with Mock fallback) |
| **Ticketmaster (Optional)** | `https://app.ticketmaster.com/discovery/v2/` | Yes | Yes (Tiers) | High (Major concerts/sports) | 5,000 req/day | **Todo** (configurable via key) |
| **Aviationstack (Optional)** | `https://api.aviationstack.com/v1/` | Yes | Yes (Tiers) | High (Live schedules, arrivals) | 500 req/month on free tier | **Todo** (configurable via key) |

## Fallback Strategy
If a real API request:
1. Times out (hard limit: 3000ms),
2. Returns a status code other than 200,
3. Throws a parsing error,
4. Has its toggle disabled in the environment (e.g. `VBB_ENABLED=false`),

the provider automatically activates its respective `mock` implementation. The API response flags the source status as `fallback`, which is displayed in the driver UI.
