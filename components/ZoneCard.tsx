import React from 'react';
import { ZoneDemand } from '../types';
import { Navigation, TrendingUp, TrendingDown, ShieldAlert, Award } from 'lucide-react';

interface ZoneCardProps {
  zone: ZoneDemand;
  driverLat: number;
  driverLng: number;
  distanceKm: number;
  onClick: () => void;
  isSelected: boolean;
}

export const ZoneCard: React.FC<ZoneCardProps> = ({
  zone,
  driverLat,
  driverLng,
  distanceKm,
  onClick,
  isSelected
}) => {
  // Determine score colors
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
    if (score >= 60) return 'text-orange-400 border-orange-500/30 bg-orange-500/10';
    if (score >= 30) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return 'bg-rose-500 text-white';
    if (score >= 60) return 'bg-orange-500 text-white';
    if (score >= 30) return 'bg-amber-500 text-slate-900';
    return 'bg-emerald-500 text-slate-950';
  };

  const handleNavigate = (e: React.MouseEvent) => {
    e.stopPropagation(); // prevent card click
    const url = `https://www.google.com/maps/dir/?api=1&destination=${zone.lat},${zone.lng}`;
    window.open(url, '_blank');
  };

  return (
    <div
      onClick={onClick}
      className={`border rounded-2xl p-4 cursor-pointer transition-all duration-300 ${
        isSelected
          ? 'border-blue-500 bg-slate-900/90 shadow-lg shadow-blue-900/10 scale-[1.01]'
          : 'border-slate-800 bg-slate-900/40 hover:bg-slate-850/60'
      }`}
    >
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center space-x-2">
            <h4 className="text-sm font-bold text-white">{zone.name}</h4>
            {zone.score >= 80 && (
              <Award className="w-3.5 h-3.5 text-yellow-400" />
            )}
          </div>
          <span className="text-[11px] text-slate-400 block mt-0.5">
            Entfernung: {distanceKm.toFixed(1)} km
          </span>
        </div>
        <div className="flex items-center space-x-2">
          {/* Delta Indicator */}
          {zone.scoreDelta !== 0 && (
            <div className={`flex items-center text-[10px] px-1.5 py-0.5 rounded-md ${
              zone.scoreDelta > 0 
                ? 'bg-emerald-500/15 text-emerald-400' 
                : 'bg-rose-500/15 text-rose-400'
            }`}>
              {zone.scoreDelta > 0 ? (
                <TrendingUp className="w-3 h-3 mr-0.5" />
              ) : (
                <TrendingDown className="w-3 h-3 mr-0.5" />
              )}
              {zone.scoreDelta > 0 ? `+${zone.scoreDelta}` : zone.scoreDelta}
            </div>
          )}
          
          {/* Score Bubble */}
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm shadow-inner ${getScoreBadge(zone.score)}`}>
            {zone.score}
          </div>
        </div>
      </div>

      {/* What changed highlight */}
      {zone.whatChangedText && (
        <div className="mt-2.5 bg-blue-950/20 border border-blue-900/25 px-2.5 py-1.5 rounded-lg flex items-start space-x-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-blue-400 mt-0.5 flex-shrink-0" />
          <p className="text-[10px] text-blue-300 leading-normal">{zone.whatChangedText}</p>
        </div>
      )}

      {/* Recommendation banner */}
      <div className={`mt-3 border text-[11px] font-bold px-2.5 py-1.5 rounded-xl text-center ${getScoreColor(zone.score)}`}>
        {zone.recommendation}
      </div>

      {/* Reasons (Top 2 for space) */}
      <div className="mt-3 space-y-1.5">
        {zone.reasons.slice(0, 2).map((r, i) => (
          <div key={i} className="text-[10px] text-slate-400 flex items-start">
            <span className="text-slate-600 mr-1.5">•</span>
            <span className="leading-relaxed">{r}</span>
          </div>
        ))}
      </div>

      {/* Action Button */}
      <button
        onClick={handleNavigate}
        className="mt-4 w-full bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-slate-200 py-2 rounded-xl text-xs font-bold transition duration-200 flex items-center justify-center space-x-1.5 shadow-sm border border-slate-700/50"
      >
        <Navigation className="w-3.5 h-3.5 text-blue-400" />
        <span>Navigation öffnen</span>
      </button>
    </div>
  );
};
export default ZoneCard;
