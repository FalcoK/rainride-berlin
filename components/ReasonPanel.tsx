import React from 'react';
import { ZoneDemand } from '../types';
import { ShieldQuestion, CloudRain, Calendar, Train, Clock, HelpCircle, Flame } from 'lucide-react';

interface ReasonPanelProps {
  zone: ZoneDemand | null;
}

export const ReasonPanel: React.FC<ReasonPanelProps> = ({ zone }) => {
  if (!zone) {
    return (
      <div className="bg-slate-950/60 border border-slate-900 rounded-2xl p-6 text-center h-full flex flex-col items-center justify-center min-h-[250px] backdrop-blur-sm">
        <ShieldQuestion className="w-10 h-10 text-slate-700 mb-3" />
        <h3 className="text-sm font-bold text-slate-400">Keine Zone ausgewählt</h3>
        <p className="text-[11px] text-slate-500 mt-1 max-w-[220px] mx-auto leading-relaxed">
          Klicke auf eine Zone auf der Karte oder in der Liste, um die genaue Demand-Analyse anzuzeigen.
        </p>
      </div>
    );
  }

  const items = [
    { label: 'Wetter-Einfluss', score: zone.weatherScore, max: 30, color: 'bg-blue-500', icon: CloudRain },
    { label: 'Veranstaltungen', score: zone.eventsScore, max: 20, color: 'bg-pink-500', icon: Calendar },
    { label: 'Flughafen & Bahnhöfe', score: zone.airportRailScore, max: 15, color: 'bg-cyan-500', icon: Train },
    { label: 'Tageszeit & Wochentag', score: zone.timeScore, max: 15, color: 'bg-purple-500', icon: Clock },
    { label: 'ÖPNV-Störungen', score: zone.transitDisruptionScore, max: 10, color: 'bg-red-500', icon: Train },
    { label: 'Hotspot-Basiswert', score: zone.baseScore, max: 10, color: 'bg-slate-500', icon: HelpCircle }
  ];

  return (
    <div className="bg-slate-950/80 border border-slate-900 rounded-2xl p-5 shadow-lg backdrop-blur-sm h-full">
      <div className="border-b border-slate-900 pb-3 mb-4">
        <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">Demand Analyse</span>
        <h3 className="text-base font-black text-white">{zone.name}</h3>
        <div className="flex items-baseline space-x-1.5 mt-1.5">
          <span className="text-2xl font-black text-white">{zone.score}</span>
          <span className="text-xs text-slate-500">/ 100 Punkte</span>
        </div>
      </div>

      {/* Visual Breakdown Bar Chart */}
      <div className="space-y-3.5">
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Score-Gewichtung</h4>
        {items.map((item) => {
          const percent = (item.score / item.max) * 100;
          const Icon = item.icon;
          return (
            <div key={item.label} className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <div className="flex items-center text-slate-300">
                  <Icon className="w-3.5 h-3.5 mr-1.5 opacity-60" />
                  <span>{item.label}</span>
                </div>
                <span className="font-semibold text-slate-200">
                  {item.score.toFixed(0)} <span className="text-slate-600 font-normal">/ {item.max}</span>
                </span>
              </div>
              <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${item.color} transition-all duration-500`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          );
        })}

        {/* Synergy Bonus Indicator */}
        {zone.synergyScore > 0 && (
          <div className="pt-2">
            <div className="flex justify-between items-center text-xs text-orange-400 font-bold mb-1.5">
              <div className="flex items-center">
                <Flame className="w-4 h-4 mr-1.5 text-orange-500 animate-pulse" />
                <span>Synergie-Boni (Zusatzpunkte)</span>
              </div>
              <span>+{zone.synergyScore} Pkt.</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed bg-orange-950/10 border border-orange-900/20 p-2.5 rounded-xl">
              Durch die Überlagerung mehrerer demand-fördernder Faktoren (z.B. Regen zeitgleich mit Eventende) steigen die Anfragen in dieser Zone exponentiell.
            </p>
          </div>
        )}
      </div>

      {/* Comprehensive Reasons List */}
      <div className="mt-5 border-t border-slate-900 pt-4 space-y-2.5">
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Primäre Nachfrage-Faktoren</h4>
        <div className="space-y-2">
          {zone.reasons.map((r, i) => (
            <div key={i} className="text-xs bg-slate-900/35 border border-slate-900/50 p-2.5 rounded-xl text-slate-300 leading-relaxed">
              {r}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default ReasonPanel;
