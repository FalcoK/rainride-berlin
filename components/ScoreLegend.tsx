import React from 'react';

export const ScoreLegend: React.FC = () => {
  const levels = [
    { label: 'Gering', range: '<30', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    { label: 'Mäßig', range: '30-60', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    { label: 'Hoch', range: '60-80', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
    { label: 'Kritisch', range: '80+', color: 'bg-rose-500/20 text-rose-400 border-rose-500/30' }
  ];

  return (
    <div className="bg-slate-950/80 border border-slate-900 rounded-2xl p-4 shadow-md backdrop-blur-sm">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Demand Score Legende</h3>
      <div className="grid grid-cols-4 gap-2">
        {levels.map((lvl) => (
          <div
            key={lvl.label}
            className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center ${lvl.color}`}
          >
            <span className="text-[11px] font-semibold">{lvl.label}</span>
            <span className="text-[10px] opacity-80 mt-0.5">{lvl.range}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
export default ScoreLegend;
