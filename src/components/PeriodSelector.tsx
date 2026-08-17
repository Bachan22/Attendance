import React from 'react';
import { useAttendance } from '../context/AttendanceContext';
import type { AttendancePeriod } from '../types/attendance';

interface PeriodSelectorProps {
  className?: string;
}

export const PeriodSelector: React.FC<PeriodSelectorProps> = ({ className = '' }) => {
  const { activePeriod, setActivePeriod } = useAttendance();

  const periods: { id: AttendancePeriod; label: string; subtext: string }[] = [
    { id: 'IAE-1', label: 'IAE-1', subtext: 'Baseline' },
    { id: 'IAE-2', label: 'IAE-2', subtext: 'Period' },
    { id: 'ESC', label: 'ESC / OVERALL', subtext: 'Cumulative' },
  ];

  return (
    <div className={`inline-flex items-center p-1 bg-neutral-100 border border-neutral-200 rounded-xl ${className}`}>
      {periods.map(p => {
        const isActive = activePeriod === p.id;
        return (
          <button
            key={p.id}
            onClick={() => setActivePeriod(p.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-150 flex flex-col items-center justify-center ${
              isActive
                ? 'bg-black text-white shadow-xs'
                : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60'
            }`}
          >
            <span className="font-bold tracking-tight">{p.label}</span>
          </button>
        );
      })}
    </div>
  );
};
