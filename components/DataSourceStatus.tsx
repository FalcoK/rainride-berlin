import React from 'react';
import { ProviderStatuses, ProviderStatus } from '../types';
import { CloudRain, Calendar, Train, Plane, CalendarDays, Activity } from 'lucide-react';

interface DataSourceStatusProps {
  statuses: ProviderStatuses;
}

export const DataSourceStatus: React.FC<DataSourceStatusProps> = ({ statuses }) => {
  const sources = [
    { key: 'weather', name: 'Wetter (Open-Meteo)', icon: CloudRain },
    { key: 'events', name: 'Events (Kulturdaten)', icon: Calendar },
    { key: 'transit', name: 'ÖPNV (VBB/BVG)', icon: Train },
    { key: 'airport', name: 'BER Flughafen (OpenSky)', icon: Plane },
    { key: 'rail', name: 'Bahn (DB Arrivals)', icon: Train },
    { key: 'holidays', name: 'Feiertage (BE API)', icon: CalendarDays }
  ];

  const renderBadge = (status: ProviderStatus) => {
    switch (status) {
      case 'real':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live / Echtzeit
          </span>
        );
      case 'fallback':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-amber-400" />
            Mock / Fallback
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-rose-400" />
            Offline
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-950/80 border border-slate-900 rounded-2xl p-4 shadow-md backdrop-blur-sm">
      <div className="flex items-center justify-between mb-3 border-b border-slate-900 pb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center">
          <Activity className="w-3.5 h-3.5 mr-1.5 text-blue-400" />
          Datenquellen Diagnose
        </h3>
      </div>
      <div className="space-y-2.5">
        {sources.map((src) => {
          const status = statuses[src.key as keyof ProviderStatuses] || 'unavailable';
          const Icon = src.icon;
          return (
            <div key={src.key} className="flex items-center justify-between text-xs">
              <div className="flex items-center text-slate-300">
                <Icon className="w-3.5 h-3.5 mr-2 text-slate-500" />
                <span>{src.name}</span>
              </div>
              <div>{renderBadge(status)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default DataSourceStatus;
