import React from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { Plus } from 'lucide-react';

interface SubjectsViewProps {
  onOpenUpdateModal: (subjectId?: string) => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({ onOpenUpdateModal }) => {
  const { subjects, activePeriod, getPeriodRecord, settings } = useAttendance();

  return (
    <div className="space-y-6 pb-10">
      <div className="pb-2 border-b border-neutral-200">
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Subjects</h1>
        <p className="text-xs text-neutral-500 mt-0.5">Course overview for <span className="font-semibold text-neutral-900">{activePeriod === 'ESC' ? 'ESC / OVERALL' : activePeriod}</span>.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {subjects.map(sub => {
          const tRec = getPeriodRecord(sub.id, 'Theory', activePeriod);
          const pRec = getPeriodRecord(sub.id, 'Practical', activePeriod);

          const hasTheory = tRec.total > 0 || activePeriod === 'IAE-1' || activePeriod === 'IAE-2';
          const hasPractical = pRec.total > 0 || activePeriod === 'IAE-1' || activePeriod === 'IAE-2';

          return (
            <div key={sub.id} className="card-minimal p-5 space-y-4">
              <div className="flex items-start justify-between border-b border-neutral-100 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
                    {sub.code}
                  </span>
                  <h3 className="text-base font-bold text-neutral-900 mt-1">{sub.name}</h3>
                </div>
                <button
                  onClick={() => onOpenUpdateModal(sub.id)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-neutral-800 text-xs font-semibold transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Edit
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {hasTheory ? (
                  <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span className="text-neutral-700">Theory</span>
                      <span className={(tRec.percentage === null || tRec.percentage >= settings.requirements.theory) ? 'text-[#2F7D4A] font-bold' : 'text-[#B83A3A] font-bold'}>
                        {tRec.percentage !== null ? `${tRec.percentage}%` : '--'}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-neutral-500">{tRec.present} / {tRec.total} lectures</div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-400 text-center flex items-center justify-center">
                    No Theory
                  </div>
                )}

                {hasPractical ? (
                  <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span className="text-neutral-700">Practical</span>
                      <span className={(pRec.percentage === null || pRec.percentage >= settings.requirements.practical) ? 'text-[#2F7D4A] font-bold' : 'text-[#B83A3A] font-bold'}>
                        {pRec.percentage !== null ? `${pRec.percentage}%` : '--'}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-neutral-500">{pRec.present} / {pRec.total} practicals</div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-400 text-center flex items-center justify-center">
                    No Practical
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
