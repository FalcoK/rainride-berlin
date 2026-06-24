import React from 'react';
import { ShowcaseScenario } from '../types';
import { Sparkles, Sun, CloudRain, Clock, Calendar, ShieldAlert, Plane, Music, Flame } from 'lucide-react';

interface ScenarioControlsProps {
  currentScenario: ShowcaseScenario;
  onSelectScenario: (scenario: ShowcaseScenario) => void;
}

export const ScenarioControls: React.FC<ScenarioControlsProps> = ({
  currentScenario,
  onSelectScenario
}) => {
  const scenarios: Array<{
    key: ShowcaseScenario;
    label: string;
    description: string;
    icon: any;
    color: string;
  }> = [
    {
      key: 'normal',
      label: 'Normaler Tag',
      description: 'Echte Live-Daten ohne Simulation.',
      icon: Sun,
      color: 'hover:border-emerald-500/40 active:bg-emerald-950/20'
    },
    {
      key: 'heavy_rain',
      label: 'Starker Regen',
      description: 'Anhaltender Regen erhöht das Grundbedürfnis.',
      icon: CloudRain,
      color: 'hover:border-blue-500/40 active:bg-blue-950/20'
    },
    {
      key: 'rain_incoming',
      label: 'Regen in 20m',
      description: 'Regen setzt in 20 Minuten ein (+30m Peak).',
      icon: Clock,
      color: 'hover:border-indigo-500/40 active:bg-indigo-950/20'
    },
    {
      key: 'friday_night',
      label: 'Freitagabend',
      description: 'Hohes Freizeitvolumen in Nightlife-Zonen.',
      icon: Sparkles,
      color: 'hover:border-purple-500/40 active:bg-purple-950/20'
    },
    {
      key: 'event_ending',
      label: 'Konzert-Ende',
      description: 'Coldplay Konzert an der Uber Arena endet.',
      icon: Calendar,
      color: 'hover:border-pink-500/40 active:bg-pink-950/20'
    },
    {
      key: 'bvg_strike',
      label: 'ÖPNV-Streik',
      description: 'BVG Streik zwingt alle auf Straße (Taxi/Uber).',
      icon: ShieldAlert,
      color: 'hover:border-red-500/40 active:bg-red-950/20'
    },
    {
      key: 'ber_wave',
      label: 'BER Welle',
      description: 'Ankunftswelle von 24 Flügen am BER.',
      icon: Plane,
      color: 'hover:border-cyan-500/40 active:bg-cyan-950/20'
    },
    {
      key: 'club_night',
      label: 'Clubnacht',
      description: 'Nachtschwärmer verlassen Clubs um 3:00 Uhr.',
      icon: Music,
      color: 'hover:border-rose-500/40 active:bg-rose-950/20'
    },
    {
      key: 'combo_storm',
      label: 'Sturm & Chaos',
      description: 'Regen + Event-Ende + ÖPNV-Ausfall (Super-Synergie!).',
      icon: Flame,
      color: 'hover:border-orange-500/40 active:bg-orange-950/20'
    }
  ];

  return (
    <div className="bg-slate-950/80 border border-slate-900 rounded-2xl p-4 shadow-md backdrop-blur-sm">
      <div className="flex items-center justify-between mb-3 border-b border-slate-900 pb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center">
          <Sparkles className="w-3.5 h-3.5 mr-1.5 text-yellow-400" />
          Showcase Simulations-Board
        </h3>
      </div>
      <p className="text-[11px] text-slate-500 mb-4">
        Aktiviere Szenarien, um die Auswirkungen von Synergie-Boni (z.B. Regen + Konzertende) auf die Demand Scores live zu testen.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {scenarios.map((scen) => {
          const isActive = currentScenario === scen.key;
          const Icon = scen.icon;
          return (
            <button
              key={scen.key}
              onClick={() => onSelectScenario(scen.key)}
              className={`flex flex-col text-left p-3 rounded-xl border transition-all duration-200 ${scen.color} ${
                isActive
                  ? 'border-yellow-500/60 bg-yellow-950/10 shadow-md shadow-yellow-900/10 scale-[1.01]'
                  : 'border-slate-800 bg-slate-900/40'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Icon className={`w-4 h-4 ${isActive ? 'text-yellow-400' : 'text-slate-400'}`} />
                <span className={`text-xs font-bold ${isActive ? 'text-yellow-400' : 'text-slate-200'}`}>
                  {scen.label}
                </span>
              </div>
              <span className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                {scen.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
export default ScenarioControls;
