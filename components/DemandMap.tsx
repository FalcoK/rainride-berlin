import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ZoneDemand } from '../types';

interface DemandMapProps {
  zones: ZoneDemand[];
  selectedZoneId: string | null;
  onSelectZone: (zoneId: string) => void;
  driverLat: number;
  driverLng: number;
  mapboxToken?: string;
}

export const DemandMap: React.FC<DemandMapProps> = ({
  zones,
  selectedZoneId,
  onSelectZone,
  driverLat,
  driverLng,
  mapboxToken
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const circlesRef = useRef<Record<string, L.Circle>>({});
  const driverMarkerRef = useRef<L.Marker | null>(null);

  // Determine circle style based on demand score
  const getZoneStyle = (score: number, isSelected: boolean) => {
    let color = '#10b981'; // green (low)
    if (score >= 80) color = '#f43f5e'; // red (critical)
    else if (score >= 60) color = '#f97316'; // orange (high)
    else if (score >= 30) color = '#f59e0b'; // yellow (moderate)

    return {
      color: isSelected ? '#3b82f6' : color, // blue border if selected
      fillColor: color,
      fillOpacity: isSelected ? 0.6 : 0.35,
      weight: isSelected ? 3.5 : 1.5,
      dashArray: isSelected ? '5, 5' : undefined
    };
  };

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // 1. Initialize map centered on Berlin Mitte
    const map = L.map(mapContainerRef.current, {
      center: [52.5186, 13.4083],
      zoom: 12,
      zoomControl: false // we will add it to the bottom-right for mobile ergonomics
    });
    mapInstanceRef.current = map;

    // Add zoom control to bottom right
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // 2. Select tile layer (Mapbox dark style or CartoDB free Dark Matter)
    let tileUrl = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
    let attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

    if (mapboxToken) {
      tileUrl = `https://api.mapbox.com/styles/v1/mapbox/dark-v11/tiles/{z}/{x}/{y}?access_token=${mapboxToken}`;
      attribution = 'Map data &copy; OpenStreetMap, Imagery &copy; Mapbox';
    }

    L.tileLayer(tileUrl, {
      attribution,
      maxZoom: 19
    }).addTo(map);

    // Override default marker icons to avoid build bundling issues in Leaflet
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
    });

    return () => {
      // Clean up map instance on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [mapboxToken]);

  // Handle Driver Position Updates
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Define a custom glowing icon for the driver (taxi icon or blue pulse)
    const driverIcon = L.divIcon({
      className: 'driver-location-marker',
      html: `
        <div class="relative w-7 h-7 flex items-center justify-center">
          <div class="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-60"></div>
          <div class="w-4.5 h-4.5 bg-blue-600 border-2 border-white rounded-full flex items-center justify-center shadow-lg shadow-blue-900/50">
            <span class="text-[9px] font-black text-white">🚕</span>
          </div>
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    if (driverMarkerRef.current) {
      driverMarkerRef.current.setLatLng([driverLat, driverLng]);
    } else {
      driverMarkerRef.current = L.marker([driverLat, driverLng], { icon: driverIcon }).addTo(map);
    }
  }, [driverLat, driverLng]);

  // Handle Zones circle drawings and updates
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Remove obsolete circles
    Object.keys(circlesRef.current).forEach((id) => {
      if (!zones.some(z => z.zoneId === id)) {
        circlesRef.current[id].remove();
        delete circlesRef.current[id];
      }
    });

    // Create or update circles
    zones.forEach((zone) => {
      const isSelected = selectedZoneId === zone.zoneId;
      const style = getZoneStyle(zone.score, isSelected);

      if (circlesRef.current[zone.zoneId]) {
        const circle = circlesRef.current[zone.zoneId];
        circle.setLatLng([zone.lat, zone.lng]);
        circle.setStyle(style);
      } else {
        const circle = L.circle([zone.lat, zone.lng], {
          radius: 500, // standard radius for visual map display
          ...style
        }).addTo(map);

        // Map click on circle
        circle.on('click', () => {
          onSelectZone(zone.zoneId);
        });

        // Add a clean tooltip with name and score
        circle.bindTooltip(`
          <div class="font-bold text-xs text-slate-900 flex items-center space-x-1">
            <span>${zone.name}</span>
            <span class="ml-1.5 bg-slate-900 text-white px-1.5 py-0.5 rounded text-[10px] font-black">${zone.score}</span>
          </div>
        `, {
          permanent: false,
          direction: 'top',
          opacity: 0.9
        });

        circlesRef.current[zone.zoneId] = circle;
      }
    });
  }, [zones, selectedZoneId, onSelectZone]);

  // Pan to selected zone if it changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedZoneId) return;

    const selectedZone = zones.find(z => z.zoneId === selectedZoneId);
    if (selectedZone) {
      map.panTo([selectedZone.lat, selectedZone.lng], { animate: true, duration: 0.8 });
    }
  }, [selectedZoneId, zones]);

  return (
    <div className="relative w-full h-full min-h-[300px] sm:min-h-[500px] rounded-3xl overflow-hidden border border-slate-800 shadow-inner">
      <div ref={mapContainerRef} className="w-full h-full absolute inset-0 z-0 bg-slate-950" />
      
      {/* Driver pulsing overlay style */}
      <style jsx global>{`
        .driver-location-marker {
          background: transparent !important;
          border: none !important;
        }
        .leaflet-tooltip {
          background: rgba(255, 255, 255, 0.95) !important;
          border: 1px solid #cbd5e1 !important;
          border-radius: 8px !important;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1) !important;
          padding: 4px 8px !important;
        }
      `}</style>
    </div>
  );
};
export default DemandMap;
