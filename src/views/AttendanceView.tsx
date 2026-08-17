import React, { useState } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { PeriodSelector } from '../components/PeriodSelector';
import { Plus } from 'lucide-react';
import type { SubjectType } from '../types/attendance';

interface AttendanceViewProps {
  onOpenUpdateModal: (subjectId?: string) => void;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({ onOpenUpdateModal }) => {
  const { subjects, activePeriod, getPeriodRecord, settings } = useAttendance();
  const [filterType, setFilterType] = useState<'All' | 'Theory' | 'Practical'>('All');

  const rows: {
    id: string;
    name: string;
    code: string;
    type: SubjectType;
    total: number;
    present: number;
    absent: number;
    percentage: number | null;
  }[] = [];

  subjects.forEach(sub => {
    ['Theory', 'Practical'].forEach(t => {
      const type = t as SubjectType;
      const rec = getPeriodRecord(sub.id, type, activePeriod);
      if (rec.total > 0 || activePeriod === 'IAE-1' || activePeriod === 'IAE-2') {
        rows.push({
          id: sub.id,
          name: sub.name,
          code: sub.code,
          type,
          total: rec.total,
          present: rec.present,
          absent: rec.absent,
          percentage: rec.percentage,
        });
      }
    });
  });

  const filteredRows = rows.filter(r => {
    if (filterType === 'All') return true;
    return r.type === filterType;
  });

  return (
    <div className="space-y-6 pb-10">
      {/* Header & Control Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">
            Attendance Records
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Viewing records for <span className="font-semibold text-neutral-900">{activePeriod === 'ESC' ? 'ESC / OVERALL' : activePeriod}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <PeriodSelector />
          <button
            onClick={() => onOpenUpdateModal()}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-black text-white text-xs font-semibold hover:bg-neutral-800 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Update Attendance</span>
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="card-minimal p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-bold text-neutral-900">Subject Attendance List</h3>
          {/* Type Filter */}
          <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-lg text-xs font-medium border border-neutral-200">
            {(['All', 'Theory', 'Practical'] as const).map(t => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1 rounded-md transition-colors ${
                  filterType === t ? 'bg-white text-black font-semibold shadow-xs' : 'text-neutral-600 hover:text-black'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 text-neutral-500 uppercase tracking-wider font-semibold">
                <th className="pb-3 px-3">Subject</th>
                <th className="pb-3 px-3 text-center">Type</th>
                <th className="pb-3 px-3 text-center font-mono">Present</th>
                <th className="pb-3 px-3 text-center font-mono">Total</th>
                <th className="pb-3 px-3 text-center font-mono">Absent</th>
                <th className="pb-3 px-3 text-center font-mono">Attendance %</th>
                <th className="pb-3 px-3 text-center">Status</th>
                <th className="pb-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredRows.map(r => {
                const req = r.type === 'Theory' ? settings.requirements.theory : settings.requirements.practical;
                const isSafe = r.percentage === null || r.percentage >= req;

                return (
                  <tr key={`${r.id}-${r.type}`} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-3.5 px-3">
                      <span className="font-bold text-neutral-900 block">{r.name}</span>
                      <span className="text-[10px] text-neutral-500 font-mono">{r.code}</span>
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-neutral-100 text-neutral-700 border border-neutral-200">
                        {r.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono font-bold text-neutral-900">{r.present}</td>
                    <td className="py-3.5 px-3 text-center font-mono text-neutral-600">{r.total}</td>
                    <td className="py-3.5 px-3 text-center font-mono text-neutral-500">{r.absent}</td>
                    <td className="py-3.5 px-3 text-center font-mono font-black text-sm text-neutral-900">
                      {r.percentage !== null ? `${r.percentage}%` : '--'}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${isSafe ? 'badge-status-safe' : 'badge-status-critical'}`}>
                        {r.percentage === null ? 'No Data' : isSafe ? 'Safe' : 'Critical'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button
                        onClick={() => onOpenUpdateModal(r.id)}
                        className="px-3 py-1 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-neutral-800 text-[11px] font-semibold transition-colors"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
