import React, { useState } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import type { AttendancePeriod } from '../types/attendance';

interface RiskCenterViewProps {
  onOpenUpdateModal: (subjectId?: string) => void;
}

export const RiskCenterView: React.FC<RiskCenterViewProps> = ({ onOpenUpdateModal }) => {
  const { subjects, getRiskStatus, settings } = useAttendance();
  const [filterPeriod, setFilterPeriod] = useState<AttendancePeriod>('ESC');

  const riskList: {
    subjectId: string;
    subjectName: string;
    code: string;
    type: 'Theory' | 'Practical';
    risk: ReturnType<typeof getRiskStatus>;
  }[] = [];

  subjects.forEach(sub => {
    ['Theory', 'Practical'].forEach(t => {
      const type = t as 'Theory' | 'Practical';
      const risk = getRiskStatus(sub.id, type, filterPeriod);
      riskList.push({
        subjectId: sub.id,
        subjectName: sub.name,
        code: sub.code,
        type,
        risk,
      });
    });
  });

  riskList.sort((a, b) => {
    const priority = { CRITICAL: 1, AT_RISK: 2, SAFE: 3 };
    const pctA = a.risk.percentage ?? 100;
    const pctB = b.risk.percentage ?? 100;
    if (priority[a.risk.status] !== priority[b.risk.status]) {
      return priority[a.risk.status] - priority[b.risk.status];
    }
    return pctA - pctB;
  });

  return (
    <div className="space-y-6 pb-10 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Attendance Risk Center</h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Prioritized risk list based on {settings.requirements.theory}% target requirement.
          </p>
        </div>

        {/* Filter Period */}
        <div className="flex items-center gap-1 p-1 bg-neutral-100 border border-neutral-200 rounded-xl">
          {(['IAE-1', 'IAE-2', 'ESC'] as AttendancePeriod[]).map(p => (
            <button
              key={p}
              onClick={() => setFilterPeriod(p)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                filterPeriod === p ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
              }`}
            >
              {p === 'ESC' ? 'ESC / OVERALL' : p}
            </button>
          ))}
        </div>
      </div>

      {/* Clean Minimal Risk List */}
      <div className="card-minimal p-6 divide-y divide-neutral-100">
        {riskList.map(({ subjectId, subjectName, code, type, risk }) => (
          <div key={`${subjectId}-${type}`} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-sm text-neutral-900">{subjectName}</span>
                <span className="text-[10px] font-semibold text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">{type}</span>
                <span className="text-[10px] font-mono text-neutral-400">{code}</span>
              </div>
              <p className="text-xs text-neutral-500">
                {risk.percentage === null ? (
                  <span className="text-neutral-400 font-medium">No classes recorded yet for this period.</span>
                ) : risk.status === 'CRITICAL' ? (
                  <span className="text-[#B83A3A] font-semibold">Must attend next {risk.classesToAttend} consecutive classes</span>
                ) : risk.status === 'AT_RISK' ? (
                  <span className="text-[#B7791F] font-semibold">Safe to miss {risk.safeAbsences} class before warning threshold</span>
                ) : (
                  <span className="text-[#2F7D4A] font-medium">Safe to miss up to {risk.safeAbsences} future classes</span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-xl font-extrabold font-mono text-neutral-900 block">
                  {risk.percentage !== null ? `${risk.percentage}%` : '--'}
                </span>
                <span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded ${
                  risk.percentage === null ? 'bg-neutral-100 text-neutral-600' :
                  risk.status === 'CRITICAL' ? 'badge-status-critical' :
                  risk.status === 'AT_RISK' ? 'badge-status-warning' :
                  'badge-status-safe'
                }`}>
                  {risk.percentage === null ? 'No Data' : risk.status === 'CRITICAL' ? 'Critical' : risk.status === 'AT_RISK' ? 'Warning' : 'Safe'}
                </span>
              </div>

              <button
                onClick={() => onOpenUpdateModal(subjectId)}
                className="px-3 py-1.5 rounded-xl border border-neutral-200 hover:bg-neutral-100 text-neutral-800 text-xs font-semibold transition-colors"
              >
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
