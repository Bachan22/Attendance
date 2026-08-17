import React from 'react';
import { useAttendance } from '../context/AttendanceContext';

export const HistoryView: React.FC = () => {
  const { history, subjects } = useAttendance();

  return (
    <div className="space-y-5 pb-10">
      <div className="pb-2 border-b border-neutral-200">
        <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">Attendance History</h1>
        <p className="text-xs text-neutral-500 mt-0.5">Audit log of period updates and calculated ESC aggregates.</p>
      </div>

      {/* Mobile Timeline Cards (< 1024px) */}
      <div className="space-y-3 lg:hidden">
        {history.map(item => {
          const sub = subjects.find(s => s.id === item.subjectId);
          return (
            <div key={item.id} className="card-minimal p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-neutral-500 font-bold">{item.date}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 text-neutral-800 border border-neutral-200">
                  {item.periodUpdated} • {item.source}
                </span>
              </div>

              <div>
                <h4 className="text-sm font-bold text-neutral-900">{sub?.name || 'Subject'}</h4>
                <span className="text-xs text-neutral-500">{item.type}</span>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-neutral-100 text-xs font-mono">
                <div>
                  <span className="text-neutral-500 block text-[10px]">Previous</span>
                  <span className="font-semibold text-neutral-700">{item.oldPresent} / {item.oldTotal}</span>
                </div>
                <div>
                  <span className="text-neutral-500 block text-[10px]">New Period</span>
                  <span className="font-bold text-black">{item.newPresent} / {item.newTotal}</span>
                </div>
                <div>
                  <span className="text-neutral-500 block text-[10px]">Calculated ESC</span>
                  <span className="font-black text-neutral-900">
                    {item.calculatedEscPresent} / {item.calculatedEscTotal} ({item.calculatedEscPercentage !== null ? `${item.calculatedEscPercentage}%` : '--'})
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table View (>= 1024px) */}
      <div className="hidden lg:block card-minimal p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 text-neutral-500 uppercase tracking-wider font-semibold">
                <th className="pb-3 px-3">Date</th>
                <th className="pb-3 px-3">Subject & Type</th>
                <th className="pb-3 px-3 text-center">Period Updated</th>
                <th className="pb-3 px-3 text-center font-mono">Previous</th>
                <th className="pb-3 px-3 text-center font-mono">New Period Total</th>
                <th className="pb-3 px-3 text-center font-mono">Calculated ESC Total</th>
                <th className="pb-3 px-3 text-center">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {history.map(item => {
                const sub = subjects.find(s => s.id === item.subjectId);

                return (
                  <tr key={item.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-3 px-3 font-mono text-neutral-500">{item.date}</td>
                    <td className="py-3 px-3 font-bold text-neutral-900">
                      {sub?.name || 'Subject'} ({item.type})
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-neutral-100 text-neutral-800 border border-neutral-200">
                        {item.periodUpdated}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-neutral-500">
                      {item.oldPresent} / {item.oldTotal}
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold text-black">
                      {item.newPresent} / {item.newTotal}
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-semibold text-neutral-700">
                      {item.calculatedEscPresent} / {item.calculatedEscTotal} ({item.calculatedEscPercentage !== null ? `${item.calculatedEscPercentage}%` : '--'})
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-neutral-100 text-neutral-800 border border-neutral-200">
                        {item.source}
                      </span>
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
