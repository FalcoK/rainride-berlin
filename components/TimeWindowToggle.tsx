import React from 'react';

interface TimeWindowToggleProps {
  currentWindow: 'now' | '30' | '60' | '120';
  onChange: (window: 'now' | '30' | '60' | '120') => void;
}

export const TimeWindowToggle: React.FC<TimeWindowToggleProps> = ({
  currentWindow,
  onChange
}) => {
  const options: Array<{ key: 'now' | '30' | '60' | '120'; label: string; sub: string }> = [
    { key: 'now', label: 'Jetzt', sub: 'Live' },
    { key: '30', label: '+30 Min', sub: 'Trend' },
    { key: '60', label: '+60 Min', sub: 'Kommend' },
    { key: '120', label: '+120 Min', sub: 'Prognose' }
  ];

  return (
    <div className="bg-slate-900/90 border border-slate-800 p-1.5 rounded-2xl flex w-full max-w-md mx-auto shadow-lg backdrop-blur-md">
      {options.map((opt) => {
        const isActive = currentWindow === opt.key;
        return (
          <button
            key={opt.key}
            onClick={() => onChange(opt.key)}
            className={`flex-1 py-2 px-1 rounded-xl transition-all duration-300 flex flex-col items-center justify-center ${
              isActive
                ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-900/30 scale-102'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <span className="text-sm tracking-wide">{opt.label}</span>
            <span className={`text-[10px] ${isActive ? 'text-blue-200' : 'text-slate-500'}`}>
              {opt.sub}
            </span>
          </button>
        );
      })}
    </div>
  );
};
export default TimeWindowToggle;
