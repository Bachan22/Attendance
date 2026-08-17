import React, { useState } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import type { SubjectType } from '../types/attendance';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    subjects,
    getIAE1Record,
    updatePeriodAttendance,
    resetToDefaults,
  } = useAttendance();

  const [dates, setDates] = useState(settings.dates);
  const [requirements, setRequirements] = useState(settings.requirements);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [editingBaselineKey, setEditingBaselineKey] = useState<string | null>(null);
  const [editTotal, setEditTotal] = useState<string>('');
  const [editPresent, setEditPresent] = useState<string>('');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ dates, requirements });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 1500);
  };

  const handleStartEditBaseline = (subjectId: string, type: SubjectType, total: number, present: number) => {
    setEditingBaselineKey(`${subjectId}-${type}`);
    setEditTotal(total.toString());
    setEditPresent(present.toString());
  };

  const handleSaveBaselineEdit = (subjectId: string, type: SubjectType) => {
    const numTotal = parseInt(editTotal, 10) || 0;
    const numPresent = parseInt(editPresent, 10) || 0;
    if (numPresent <= numTotal) {
      updatePeriodAttendance(
        subjectId,
        type,
        'IAE-1',
        numTotal,
        numPresent,
        'Manual',
        'Updated IAE-1 Baseline'
      );
    }
    setEditingBaselineKey(null);
  };

  const baselineList: Array<{
    subjectId: string;
    subjectName: string;
    type: SubjectType;
    total: number;
    present: number;
    percentage: number | null;
  }> = [];

  subjects.forEach(sub => {
    ['Theory', 'Practical'].forEach(t => {
      const type = t as SubjectType;
      const rec = getIAE1Record(sub.id, type);
      if (rec.total > 0) {
        baselineList.push({
          subjectId: sub.id,
          subjectName: sub.name,
          type,
          total: rec.total,
          present: rec.present,
          percentage: rec.percentage,
        });
      }
    });
  });

  return (
    <div className="space-y-6 pb-10 max-w-4xl mx-auto">
      <div className="pb-2 border-b border-neutral-200">
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">Settings & Dates</h1>
        <p className="text-xs text-neutral-500 mt-0.5">Manage exam dates, thresholds, and independent IAE-1 baseline snapshot.</p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Dates */}
          <div className="card-minimal p-6 space-y-4">
            <h3 className="text-sm font-bold text-neutral-900 border-b border-neutral-100 pb-2">Academic Dates</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">IAE-1 End Date</label>
                <input
                  type="date"
                  value={dates.iae1EndDate}
                  onChange={e => setDates({ ...dates, iae1EndDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">IAE-2 Start Date</label>
                <input
                  type="date"
                  value={dates.iae2StartDate}
                  onChange={e => setDates({ ...dates, iae2StartDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">IAE-2 Exam Date</label>
                <input
                  type="date"
                  value={dates.iae2ExamDate}
                  onChange={e => setDates({ ...dates, iae2ExamDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">ESC Exam Date</label>
                <input
                  type="date"
                  value={dates.escExamDate}
                  onChange={e => setDates({ ...dates, escExamDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:border-black"
                />
              </div>
            </div>
          </div>

          {/* Requirements */}
          <div className="card-minimal p-6 space-y-4">
            <h3 className="text-sm font-bold text-neutral-900 border-b border-neutral-100 pb-2">Target Thresholds</h3>
            <div className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between font-medium mb-1">
                  <span className="text-neutral-700">Theory Requirement</span>
                  <span className="font-bold text-neutral-900">{requirements.theory}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={95}
                  value={requirements.theory}
                  onChange={e => setRequirements({ ...requirements, theory: parseInt(e.target.value, 10) })}
                  className="w-full accent-black cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between font-medium mb-1">
                  <span className="text-neutral-700">Practical Requirement</span>
                  <span className="font-bold text-neutral-900">{requirements.practical}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={95}
                  value={requirements.practical}
                  onChange={e => setRequirements({ ...requirements, practical: parseInt(e.target.value, 10) })}
                  className="w-full accent-black cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 card-minimal">
          <span className="text-xs text-neutral-500">
            {saveSuccess ? '✓ Settings saved.' : 'Click to save modifications.'}
          </span>
          <button
            type="submit"
            className="px-4 py-2 bg-black text-white text-xs font-bold rounded-xl hover:bg-neutral-800 transition-colors shadow-xs"
          >
            Save Configuration
          </button>
        </div>
      </form>

      {/* Baseline Manager */}
      <div className="card-minimal p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-neutral-900">IAE-1 Historical Baseline Table</h3>
            <p className="text-xs text-neutral-500">Locked historical baseline snapshot</p>
          </div>
          <button
            onClick={resetToDefaults}
            className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold"
          >
            Reset All Data
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 text-neutral-500 uppercase tracking-wider font-semibold">
                <th className="pb-3 px-3">Subject</th>
                <th className="pb-3 px-3 text-center">Type</th>
                <th className="pb-3 px-3 text-center font-mono">Total</th>
                <th className="pb-3 px-3 text-center font-mono">Present</th>
                <th className="pb-3 px-3 text-center font-mono">Attendance %</th>
                <th className="pb-3 px-3 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {baselineList.map(rec => {
                const isEditing = editingBaselineKey === `${rec.subjectId}-${rec.type}`;

                return (
                  <tr key={`${rec.subjectId}-${rec.type}`} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-3 px-3 font-bold text-neutral-900">{rec.subjectName}</td>
                    <td className="py-3 px-3 text-center font-semibold text-neutral-500">{rec.type}</td>
                    <td className="py-3 px-3 text-center font-mono">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editTotal}
                          onChange={e => setEditTotal(e.target.value)}
                          className="w-14 px-2 py-0.5 border border-black rounded text-center"
                        />
                      ) : (
                        rec.total
                      )}
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold text-neutral-900">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editPresent}
                          onChange={e => setEditPresent(e.target.value)}
                          className="w-14 px-2 py-0.5 border border-black rounded text-center"
                        />
                      ) : (
                        rec.present
                      )}
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-black">
                      {rec.percentage !== null ? `${rec.percentage}%` : '--'}
                    </td>
                    <td className="py-3 px-3 text-right">
                      {isEditing ? (
                        <button
                          onClick={() => handleSaveBaselineEdit(rec.subjectId, rec.type)}
                          className="px-2 py-1 bg-black text-white rounded text-[10px] font-bold"
                        >
                          Save
                        </button>
                      ) : (
                        <button
                          onClick={() => handleStartEditBaseline(rec.subjectId, rec.type, rec.total, rec.present)}
                          className="px-2 py-1 border border-neutral-200 hover:bg-neutral-100 rounded text-[10px] font-semibold text-neutral-700"
                        >
                          Edit
                        </button>
                      )}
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
