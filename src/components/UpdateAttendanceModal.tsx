import React, { useState, useEffect } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import type { SubjectType, PeriodRecord } from '../types/attendance';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';

interface UpdateAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSubjectId?: string;
  defaultType?: SubjectType;
}

export const UpdateAttendanceModal: React.FC<UpdateAttendanceModalProps> = ({
  isOpen,
  onClose,
  defaultSubjectId,
  defaultType = 'Theory',
}) => {
  const { subjects, getIAE1Record, getIAE2Record, updatePeriodAttendance } = useAttendance();

  const [subjectId, setSubjectId] = useState<string>(defaultSubjectId || subjects[0]?.id || '');
  const [type, setType] = useState<SubjectType>(defaultType);
  const [period, setPeriod] = useState<'IAE-2' | 'IAE-1'>('IAE-2');
  const [total, setTotal] = useState<string>('0');
  const [present, setPresent] = useState<string>('0');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (subjectId) {
      const targetRecord: PeriodRecord = period === 'IAE-1'
        ? getIAE1Record(subjectId, type)
        : getIAE2Record(subjectId, type);

      setTotal(targetRecord.total.toString());
      setPresent(targetRecord.present.toString());
    }
  }, [subjectId, type, period, isOpen]);

  useEffect(() => {
    if (defaultSubjectId) setSubjectId(defaultSubjectId);
    if (defaultType) setType(defaultType);
  }, [defaultSubjectId, defaultType, isOpen]);

  if (!isOpen) return null;

  const currentSubject = subjects.find(s => s.id === subjectId);
  const iae1Record = getIAE1Record(subjectId, type);
  const iae2Record = getIAE2Record(subjectId, type);

  const numTotal = parseInt(total, 10) || 0;
  const numPresent = parseInt(present, 10) || 0;

  const previewIae1 = period === 'IAE-1' ? { total: numTotal, present: numPresent } : iae1Record;
  const previewIae2 = period === 'IAE-2' ? { total: numTotal, present: numPresent } : iae2Record;

  const previewEscTotal = previewIae1.total + previewIae2.total;
  const previewEscPresent = previewIae1.present + previewIae2.present;
  const previewEscPercentage = previewEscTotal > 0 ? ((previewEscPresent / previewEscTotal) * 100).toFixed(2) : '--';
  const previewIae1Pct = previewIae1.total > 0 ? ((previewIae1.present / previewIae1.total) * 100).toFixed(2) : '--';
  const previewIae2Pct = previewIae2.total > 0 ? ((previewIae2.present / previewIae2.total) * 100).toFixed(2) : '--';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const res = updatePeriodAttendance(
      subjectId,
      type,
      period,
      numTotal,
      numPresent,
      'Manual',
      `Manual update for ${currentSubject?.name || 'Subject'} (${period})`
    );

    if (!res.success) {
      setError(res.error || 'Failed to update attendance');
    } else {
      setSuccessMsg(`Successfully updated ${period} record.`);
      setTimeout(() => {
        setSuccessMsg(null);
        onClose();
      }, 800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs">
      {/* Backdrop overlay click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Responsive Sheet (Bottom sheet on mobile, centered modal on sm+) */}
      <div className="relative w-full max-w-lg bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-7 border border-neutral-200 shadow-2xl max-h-[90vh] overflow-y-auto safe-area-bottom">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-200 sticky top-0 bg-white z-10">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-neutral-900 tracking-tight">Update Attendance</h3>
            <p className="text-[11px] text-neutral-500">Select period and enter lecture count</p>
          </div>
          <button
            onClick={onClose}
            className="touch-target p-2 rounded-full text-neutral-400 hover:text-black hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>{error}</div>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <div>{successMsg}</div>
            </div>
          )}

          {/* Period Selector */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Target Period</label>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-neutral-100 border border-neutral-200 rounded-xl">
              {(['IAE-2', 'IAE-1'] as const).map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`touch-target py-2 text-xs font-bold rounded-lg transition-colors ${
                    period === p ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
                  }`}
                >
                  {p === 'IAE-2' ? 'IAE-2 Period' : 'IAE-1 (Baseline)'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Subject</label>
              <select
                value={subjectId}
                onChange={e => setSubjectId(e.target.value)}
                className="touch-target w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-neutral-900 text-xs font-medium focus:outline-none focus:border-black"
              >
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Type</label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-neutral-100 border border-neutral-200 rounded-xl">
                {(['Theory', 'Practical'] as SubjectType[]).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`touch-target py-2 text-xs font-bold rounded-lg transition-colors ${
                      type === t ? 'bg-black text-white' : 'text-neutral-600 hover:text-black'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Inputs starting from 0 */}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">{period} Total Lectures</label>
              <input
                type="number"
                min={0}
                value={total}
                onChange={e => setTotal(e.target.value)}
                required
                className="touch-target w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-neutral-900 text-xs font-mono font-bold focus:outline-none focus:border-black"
                placeholder="e.g. 0"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">{period} Lectures Present</label>
              <input
                type="number"
                min={0}
                max={numTotal}
                value={present}
                onChange={e => setPresent(e.target.value)}
                required
                className="touch-target w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-neutral-900 text-xs font-mono font-bold focus:outline-none focus:border-black"
                placeholder="e.g. 0"
              />
            </div>
          </div>

          {/* Live Preview Panel */}
          <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Live Calculated Aggregate</span>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 bg-white rounded-lg border border-neutral-200">
                <span className="text-[10px] text-neutral-400 block">IAE-1 Baseline</span>
                <span className="font-bold text-neutral-900 text-[11px]">{previewIae1.present}/{previewIae1.total} ({previewIae1Pct}%)</span>
              </div>
              <div className="p-2 bg-white rounded-lg border border-neutral-200">
                <span className="text-[10px] text-neutral-400 block">IAE-2 Period</span>
                <span className="font-bold text-neutral-900 text-[11px]">{previewIae2.present}/{previewIae2.total} ({previewIae2Pct}%)</span>
              </div>
              <div className="p-2 bg-white rounded-lg border border-neutral-200">
                <span className="text-[10px] text-neutral-400 block">ESC Overall</span>
                <span className="font-bold text-neutral-900 text-[11px]">{previewEscPresent}/{previewEscTotal} ({previewEscPercentage}%)</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-100">
            <button
              type="button"
              onClick={onClose}
              className="touch-target px-4 py-2.5 rounded-xl text-xs font-semibold text-neutral-600 hover:text-black transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="touch-target px-5 py-2.5 rounded-xl bg-black text-white text-xs font-bold hover:bg-neutral-800 transition-colors shadow-xs"
            >
              Save {period} Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
