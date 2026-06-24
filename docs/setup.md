# RainRide Berlin - Setup Guide

This guide explains how to install dependencies, configure environment variables, and run the RainRide Berlin POC locally.

## Prerequisites
- Node.js (v18.x or later recommended)
- npm (installed with Node.js)

## Installation

1. Clone or copy the project files to your directory.
2. Open a terminal inside the project directory:
   ```bash
   cd rainride-berlin
   ```
3. Install dependencies:
   ```bash
   npm install
   ```

## Configuration

Copy the example environment file to `.env.local` (or `.env`):
```bash
cp .env.example .env.local
```

Open `.env.local` and configure your API options. The application runs **100% functional with free, open-source providers** out-of-the-box. Optional API keys can be provided to unlock premium feeds.

| Variable | Description | Default |
| :--- | :--- | :--- |
| `OPENMETEO_ENABLED` | Toggle Open-Meteo weather API | `true` |
| `VBB_ENABLED` | Toggle VBB transit API | `true` |
| `BVG_ENABLED` | Toggle BVG transit API | `true` |
| `OPENSKY_ENABLED` | Toggle OpenSky Network airport API | `true` |
| `USE_MOCK_FALLBACK` | Toggle mock fallbacks on API failures | `true` |
| `MAPBOX_TOKEN` | Optional Mapbox token for styled map tiles | *(empty)* |
| `TICKETMASTER_API_KEY` | Optional Ticketmaster API key | *(empty)* |
| `EVENTBRITE_API_KEY` | Optional Eventbrite API key | *(empty)* |
| `AVIATIONSTACK_API_KEY` | Optional Aviationstack API key | *(empty)* |
| `FLIGHTLABS_API_KEY` | Optional Flightlabs API key | *(empty)* |

## Running the Application

Start the local development server:
```bash
npm run dev
```

Open your browser and navigate to:
[http://localhost:3000](http://localhost:3000)

## API Endpoints

- **Demand Predictions**: `/api/demand?window=now` (Supports `now`, `30`, `60`, `120`, and optional `scenario` query parameters).
- **Data Source Diagnostics**: `/api/debug/sources` (Returns raw API diagnostic info, cache levels, and latency).
