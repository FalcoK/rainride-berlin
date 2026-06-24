'use client';

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { 
  RefreshCw, 
  MapPin, 
  Sliders, 
  Activity, 
  Navigation, 
  Info, 
  Flame,
  AlertTriangle,
  Compass
} from 'lucide-react';
import { ZoneDemand, ProviderStatuses, ShowcaseScenario } from '@/types';
import { getDistanceKm } from '@/lib/geo';
import { loadAllData } from '@/lib/providers';
import { calculateDemandScores } from '@/lib/scoring';

// Dynamically import Leaflet map component to prevent SSR crashes during compilation
const DemandMap = dynamic(() => import('@/components/DemandMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[300px] sm:min-h-[500px] bg-slate-950/40 rounded-3xl border border-slate-900 flex flex-col items-center justify-center text-slate-500 animate-pulse">
      <Compass className="w-8 h-8 text-blue-500 animate-spin mb-2" />
      <span className="text-xs">Lade interaktive Karte...</span>
    </div>
  )
});

// Import subcomponents
import TimeWindowToggle from '@/components/TimeWindowToggle';
import ScoreLegend from '@/components/ScoreLegend';
import DataSourceStatus from '@/components/DataSourceStatus';
import ScenarioControls from '@/components/ScenarioControls';
import ZoneCard from '@/components/ZoneCard';
import ReasonPanel from '@/components/ReasonPanel';

export default function Dashboard() {
  const [timeWindow, setTimeWindow] = useState<'now' | '30' | '60' | '120'>('now');
  const [scenario, setScenario] = useState<ShowcaseScenario>('normal');
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  
  // Geolocation state
  const [driverCoords, setDriverCoords] = useState<{ lat: number; lng: number }>({
    lat: 52.5200,
    lng: 13.4050 // Berlin Mitte default
  });
  const [gpsStatus, setGpsStatus] = useState<'searching' | 'active' | 'denied'>('searching');

  // API data states
  const [zones, setZones] = useState<ZoneDemand[]>([]);
  const [providerStatuses, setProviderStatuses] = useState<ProviderStatuses>({
    weather: 'unavailable',
    events: 'unavailable',
    transit: 'unavailable',
    airport: 'unavailable',
    rail: 'unavailable',
    holidays: 'unavailable'
  });
  const [warnings, setWarnings] = useState<string[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // 1. Fetch Geolocation on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setDriverCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          });
          setGpsStatus('active');
        },
        (err) => {
          console.warn('Geolocation denied or failed. Fallback to Berlin Mitte.', err);
          setGpsStatus('denied');
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setGpsStatus('denied');
    }
  }, []);

  // 2. Load and calculate Demand Data directly in the browser (static export friendly!)
  const fetchDemandData = async (
    windowVal: 'now' | '30' | '60' | '120',
    scenVal: ShowcaseScenario,
    isSilent = false
  ) => {
    if (!isSilent) setLoading(true);
    else setIsRefreshing(true);
    
    setError(null);
    try {
      // 1. Load data from all providers. Standard CORS-free APIs (like Open-Meteo,
      // Kulturdaten, Feiertage) fetch live, others fall back to mocks automatically.
      const loadedData = await loadAllData(scenVal);

      // 2. To calculate deltas/changes, we always calculate 'now' first
      const nowDemands = calculateDemandScores('now', loadedData, undefined, scenVal);

      let finalDemands = nowDemands;
      if (windowVal !== 'now') {
        // Calculate target window, passing nowDemands to evaluate deltas
        finalDemands = calculateDemandScores(windowVal, loadedData, nowDemands, scenVal);
      }
      
      setZones(finalDemands);
      setProviderStatuses(loadedData.providerStatuses);
      setWarnings(loadedData.warnings || []);
      setLastUpdated(new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (err: any) {
      console.error('Failed calculating demand data client-side:', err);
      setError(err.message || 'Ein unerwarteter Fehler ist aufgetreten.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  // Trigger fetch when parameters change
  useEffect(() => {
    fetchDemandData(timeWindow, scenario);
  }, [timeWindow, scenario]);

  // 3. Compute distances from driver to zones and enrich data
  const zonesWithDistance = useMemo(() => {
    return zones.map((zone) => {
      const distance = getDistanceKm(driverCoords.lat, driverCoords.lng, zone.lat, zone.lng);
      return {
        ...zone,
        distanceKm: distance
      };
    });
  }, [zones, driverCoords]);

  // 4. Extract Top 5 Zones
  const top5Zones = useMemo(() => {
    return [...zonesWithDistance]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }, [zonesWithDistance]);

  // Selected zone object helper
  const selectedZone = useMemo(() => {
    if (!selectedZoneId) return null;
    return zonesWithDistance.find(z => z.zoneId === selectedZoneId) || null;
  }, [selectedZoneId, zonesWithDistance]);

  const handleRefresh = () => {
    fetchDemandData(timeWindow, scenario, true);
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 font-sans antialiased pb-12 selection:bg-blue-600 selection:text-white">
      
      {/* Background radial glows for premium vibe */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] bg-indigo-900/5 rounded-full blur-[150px] pointer-events-none z-0" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <header className="py-5 border-b border-slate-900/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <span className="text-lg font-black text-white">🌧️</span>
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-white flex items-center">
                RainRide Berlin
                <span className="ml-2.5 inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-blue-500/15 text-blue-400 border border-blue-500/20">
                  POC v1.0
                </span>
              </h1>
              <p className="text-[10px] text-slate-500 font-medium">Taxi & Uber Demand Predictor</p>
            </div>
          </div>

          {/* GPS and Sync indicators */}
          <div className="flex items-center space-x-3 text-xs">
            {/* GPS Indicator */}
            <div className="flex items-center px-3 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400">
              <MapPin className={`w-3.5 h-3.5 mr-1.5 ${gpsStatus === 'active' ? 'text-blue-400' : 'text-slate-500'}`} />
              <span>
                {gpsStatus === 'active' ? 'GPS Aktiv' : gpsStatus === 'searching' ? 'Suche GPS...' : 'Berlin Mitte'}
              </span>
            </div>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing || loading}
              className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-slate-300 px-3.5 py-1.5 rounded-xl border border-slate-800 hover:border-slate-700 transition duration-200"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`} />
              <span>{lastUpdated ? `Aktualisiert: ${lastUpdated}` : 'Laden...'}</span>
            </button>
          </div>
        </header>

        {/* Dynamic Alerts / Warnings */}
        {warnings.length > 0 && (
          <div className="mt-4 bg-yellow-500/5 border border-yellow-500/10 p-3 rounded-2xl flex items-start space-x-2.5">
            <AlertTriangle className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div className="text-[11px] text-yellow-500/90 leading-relaxed">
              <strong>Entwickler-Hinweis:</strong> {warnings.slice(0, 2).join(' | ')}
            </div>
          </div>
        )}

        {/* Projection Switcher */}
        <section className="mt-6 mb-8">
          <div className="text-center mb-3">
            <h2 className="text-[10px] uppercase font-black tracking-widest text-slate-500">Zeitfenster wählen</h2>
          </div>
          <TimeWindowToggle currentWindow={timeWindow} onChange={setTimeWindow} />
        </section>

        {/* Dashboard Grid */}
        {error ? (
          <div className="bg-rose-500/10 border border-rose-500/20 rounded-3xl p-8 text-center max-w-lg mx-auto my-12">
            <AlertTriangle className="w-12 h-12 text-rose-400 mx-auto mb-4" />
            <h3 className="text-base font-bold text-white">Ladefehler</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">{error}</p>
            <button
              onClick={handleRefresh}
              className="mt-5 bg-rose-600 hover:bg-rose-500 text-white py-2 px-6 rounded-xl text-xs font-bold transition duration-200"
            >
              Erneut versuchen
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left: Map & Analysis (7 cols) */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* The Map */}
              <div className="bg-slate-950/40 border border-slate-900 p-2.5 rounded-[32px] shadow-lg backdrop-blur-md h-[400px] sm:h-[550px]">
                <DemandMap
                  zones={zonesWithDistance}
                  selectedZoneId={selectedZoneId}
                  onSelectZone={setSelectedZoneId}
                  driverLat={driverCoords.lat}
                  driverLng={driverCoords.lng}
                  mapboxToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
                />
              </div>

              {/* Showcasing Controls */}
              <ScenarioControls currentScenario={scenario} onSelectScenario={setScenario} />

              {/* Legend & Diagnostics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <ScoreLegend />
                <DataSourceStatus statuses={providerStatuses} />
              </div>
            </div>

            {/* Right: Demand Rankings & Details (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Selected Zone Reason Panel */}
              <ReasonPanel zone={selectedZone} />

              {/* Top 5 Hotspots */}
              <div className="bg-slate-950/80 border border-slate-900 rounded-[28px] p-5 shadow-lg backdrop-blur-md">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-900">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center">
                    <Flame className="w-3.5 h-3.5 mr-1.5 text-orange-500 animate-pulse" />
                    Top 5 Demand Hotspots
                  </h3>
                  <span className="text-[10px] text-slate-500 font-bold">Sortiert nach Score</span>
                </div>

                {loading ? (
                  <div className="space-y-3.5 py-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="h-28 bg-slate-900/30 rounded-2xl animate-pulse" />
                    ))}
                  </div>
                ) : top5Zones.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 text-xs">
                    Keine Hotspots erfasst.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {top5Zones.map((zone) => (
                      <ZoneCard
                        key={zone.zoneId}
                        zone={zone}
                        driverLat={driverCoords.lat}
                        driverLng={driverCoords.lng}
                        distanceKm={zone.distanceKm}
                        onClick={() => setSelectedZoneId(zone.zoneId)}
                        isSelected={selectedZoneId === zone.zoneId}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Informative Footer */}
              <div className="bg-slate-950/40 border border-slate-900/55 rounded-2xl p-4 text-[10px] text-slate-500 leading-relaxed">
                <div className="flex items-center space-x-1.5 mb-1 text-slate-400 font-bold">
                  <Info className="w-3 h-3 text-blue-400 flex-shrink-0" />
                  <span>Über RainRide Berlin</span>
                </div>
                Diese Anwendung berechnet in Echtzeit Wahrscheinlichkeiten für Fahraufträge in Berlin. Ein Demand Score von 80+ zeigt kritische Nachfragespitzen durch Eventenden, ÖPNV-Ausfälle oder Regenbeginn. Nutzen Sie die Szenarien, um die App im Testmodus kennenzulernen.
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
