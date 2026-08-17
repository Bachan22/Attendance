import React from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { PeriodSelector } from '../components/PeriodSelector';
import type { SubjectType } from '../types/attendance';
import { Pencil } from 'lucide-react';

interface AttendanceViewProps {
  onOpenUpdateModal: (subjectId: string, type: SubjectType) => void;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({ onOpenUpdateModal }) => {
  const { subjects, activePeriod, getPeriodRecord, getPeriodSummary } = useAttendance();

  const theorySummary = getPeriodSummary(activePeriod, 'Theory');
  const practicalSummary = getPeriodSummary(activePeriod, 'Practical');

  const renderTable = (type: SubjectType, summary: ReturnType<typeof getPeriodSummary>) => {
    // Filter subjects that have either >0 total OR we are currently in an editable period
    // (IAE-2 should show all 0/0 rows so they can be edited)
    const validSubjects = subjects.filter(sub => {
      const rec = getPeriodRecord(sub.id, type, activePeriod);
      return rec.total > 0 || activePeriod === 'IAE-1' || activePeriod === 'IAE-2';
    });

    if (validSubjects.length === 0) return null;

    return (
      <div className="mb-8">
        <h2 className="text-sm font-bold text-neutral-900 tracking-wider uppercase mb-2">
          {type === 'Theory' ? 'THEORY' : 'PRACTICAL'}
        </h2>
        
        <div className="border border-neutral-300 rounded-lg overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-neutral-100 border-b border-neutral-300">
                <tr>
                  <th className="py-2.5 px-3 sm:px-4 font-semibold text-neutral-800 uppercase w-full">Subject</th>
                  <th className="py-2.5 px-2 sm:px-4 font-semibold text-neutral-800 uppercase text-center whitespace-nowrap">
                    <span className="hidden sm:inline">Total {type === 'Theory' ? 'Lectures' : 'Practicals'}</span>
                    <span className="sm:hidden">Total</span>
                  </th>
                  <th className="py-2.5 px-2 sm:px-4 font-semibold text-neutral-800 uppercase text-center whitespace-nowrap">
                    <span className="hidden sm:inline">{type === 'Theory' ? 'Present' : 'Attended'}</span>
                    <span className="sm:hidden">{type === 'Theory' ? 'Pres' : 'Att'}</span>
                  </th>
                  <th className="py-2.5 px-2 sm:px-4 font-semibold text-neutral-800 uppercase text-center">(%)</th>
                  {activePeriod === 'IAE-1' && <th className="py-2.5 px-2 sm:px-3 text-center"></th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {validSubjects.map(sub => {
                  const rec = getPeriodRecord(sub.id, type, activePeriod);
                  return (
                    <tr key={sub.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="py-2.5 px-3 sm:px-4 text-neutral-900 leading-snug">
                        {sub.name}
                      </td>
                      <td className="py-2.5 px-2 sm:px-4 text-center font-mono text-neutral-700">
                        {rec.total}
                      </td>
                      <td className="py-2.5 px-2 sm:px-4 text-center font-mono text-neutral-700">
                        {rec.present}
                      </td>
                      <td className={`py-2.5 px-2 sm:px-4 text-center font-mono font-semibold ${
                        rec.percentage !== null && rec.percentage < 75 ? 'text-[#B83A3A]' : 'text-neutral-900'
                      }`}>
                        {rec.percentage !== null ? rec.percentage : '--'}
                      </td>
                      {activePeriod === 'IAE-1' && (
                        <td className="py-2.5 px-2 sm:px-3 text-center">
                          <button
                            onClick={() => onOpenUpdateModal(sub.id, type)}
                            className="p-1.5 text-neutral-400 hover:text-black hover:bg-neutral-200 rounded transition-colors"
                            title={`Edit ${type} Attendance`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-neutral-50 border-t border-neutral-300 font-bold text-neutral-900">
                <tr>
                  <td className="py-3 px-3 sm:px-4">TOTAL</td>
                  <td className="py-3 px-2 sm:px-4 text-center font-mono">{summary.total}</td>
                  <td className="py-3 px-2 sm:px-4 text-center font-mono">{summary.present}</td>
                  <td className="py-3 px-2 sm:px-4 text-center font-mono"></td>
                  {activePeriod === 'IAE-1' && <td></td>}
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
        
        <div className="mt-3 text-sm font-semibold text-neutral-800 text-center sm:text-left sm:ml-4">
          Overall {type === 'Theory' ? '' : 'Practical '}Attendance: {summary.percentage !== null ? `${summary.percentage}%` : '--'}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto pb-10">
      {/* Header & Period Selector */}
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 pb-4 border-b border-neutral-200 gap-4">
        <h1 className="text-xl font-bold text-neutral-900 w-full sm:w-auto">
          Attendance
        </h1>
        <div className="w-full sm:w-auto">
          <PeriodSelector />
        </div>
      </div>

      {/* Tables */}
      <div className="space-y-2">
        {renderTable('Theory', theorySummary)}
        {renderTable('Practical', practicalSummary)}
      </div>
    </div>
  );
};
