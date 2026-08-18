import React, { useState, useEffect } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { PeriodSelector } from '../components/PeriodSelector';
import type { SubjectType } from '../types/attendance';
import { Check, X, AlertCircle, Edit2 } from 'lucide-react';

interface AttendanceViewProps {
  onOpenUpdateModal?: (subjectId: string, type: SubjectType) => void;
}

export const AttendanceView: React.FC<AttendanceViewProps> = () => {
  const { subjects, activePeriod, getPeriodRecord, saveMultipleAttendance } = useAttendance();

  const [isEditing, setIsEditing] = useState(false);
  const [editValues, setEditValues] = useState<Record<string, { total: number; present: number }>>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Turn off editing if active period changes
  useEffect(() => {
    setIsEditing(false);
    setError(null);
    setSuccess(null);
  }, [activePeriod]);

  const handleStartEdit = () => {
    const initialEdits: Record<string, { total: number; present: number }> = {};
    subjects.forEach(sub => {
      ['Theory', 'Practical'].forEach(t => {
        const type = t as SubjectType;
        const rec = getPeriodRecord(sub.id, type, activePeriod);
        initialEdits[`${sub.id}-${type}`] = { total: rec.total, present: rec.present };
      });
    });
    setEditValues(initialEdits);
    setIsEditing(true);
    setError(null);
    setSuccess(null);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditValues({});
    setError(null);
  };

  const handleInputChange = (subjectId: string, type: SubjectType, field: 'total' | 'present', val: number) => {
    setEditValues(prev => {
      const key = `${subjectId}-${type}`;
      const current = prev[key] || { total: 0, present: 0 };
      const updated = { ...current, [field]: val };
      
      // Auto-correct to make sure present doesn't exceed total
      if (field === 'total' && updated.present > updated.total) {
        updated.present = updated.total;
      }
      if (field === 'present' && updated.present > updated.total) {
        updated.total = updated.present;
      }
      return {
        ...prev,
        [key]: updated,
      };
    });
  };

  const handleSave = () => {
    setError(null);
    setSuccess(null);

    // Validate
    for (const key in editValues) {
      const { total, present } = editValues[key];
      if (total < 0 || present < 0) {
        setError('Attendance counts cannot be negative.');
        return;
      }
      if (present > total) {
        setError('Present classes cannot exceed total classes.');
        return;
      }
    }

    if (activePeriod === 'ESC') {
      setError('ESC Overall is read-only.');
      return;
    }

    const res = saveMultipleAttendance(activePeriod, editValues);
    if (res.success) {
      setSuccess('Attendance updated successfully.');
      setIsEditing(false);
      setTimeout(() => setSuccess(null), 2000);
    } else {
      setError(res.error || 'Failed to save attendance.');
    }
  };

  const getLiveSummary = (type: SubjectType) => {
    let totalSum = 0;
    let presentSum = 0;

    subjects.forEach(sub => {
      const key = `${sub.id}-${type}`;
      const rec = isEditing && editValues[key] ? editValues[key] : getPeriodRecord(sub.id, type, activePeriod);
      
      // Only include rows in summary if they are visible/active
      const actualRec = getPeriodRecord(sub.id, type, activePeriod);
      if (actualRec.total > 0 || activePeriod === 'IAE-1' || activePeriod === 'IAE-2') {
        totalSum += rec.total;
        presentSum += rec.present;
      }
    });

    const absentSum = Math.max(0, totalSum - presentSum);
    const percentage = totalSum > 0 ? Number(((presentSum / totalSum) * 100).toFixed(2)) : null;

    return {
      total: totalSum,
      present: presentSum,
      absent: absentSum,
      percentage,
    };
  };

  const renderTable = (type: SubjectType) => {
    // Visible rows:
    // Display all rows if in editable period (to allow configuring baseline), or only those with classes recorded if in ESC
    const validSubjects = subjects.filter(sub => {
      const rec = getPeriodRecord(sub.id, type, activePeriod);
      return rec.total > 0 || activePeriod === 'IAE-1' || activePeriod === 'IAE-2';
    });

    if (validSubjects.length === 0) return null;

    const summary = getLiveSummary(type);

    return (
      <div className="mb-8">
        <h2 className="text-xs font-bold text-neutral-500 tracking-wider uppercase mb-3">
          {type === 'Theory' ? 'THEORY LECTURES' : 'PRACTICALS'}
        </h2>
        
        <div className="border border-neutral-200 rounded-2xl overflow-hidden bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr>
                  <th className="py-3.5 px-4 font-bold text-neutral-800 uppercase w-full">Subject</th>
                  <th className="py-3.5 px-3 font-bold text-neutral-800 uppercase text-center whitespace-nowrap w-24">
                    Total
                  </th>
                  <th className="py-3.5 px-3 font-bold text-neutral-800 uppercase text-center whitespace-nowrap w-24">
                    Present
                  </th>
                  <th className="py-3.5 px-4 font-bold text-neutral-800 uppercase text-center w-24">(%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {validSubjects.map(sub => {
                  const key = `${sub.id}-${type}`;
                  const currentTotal = isEditing && editValues[key] ? editValues[key].total : getPeriodRecord(sub.id, type, activePeriod).total;
                  const currentPresent = isEditing && editValues[key] ? editValues[key].present : getPeriodRecord(sub.id, type, activePeriod).present;
                  const percentage = currentTotal > 0 ? Number(((currentPresent / currentTotal) * 100).toFixed(2)) : null;

                  return (
                    <tr key={sub.id} className="hover:bg-neutral-50/55 transition-colors">
                      <td className="py-3 px-4 font-semibold text-neutral-900 leading-snug">
                        {sub.name}
                      </td>
                      <td className="py-3 px-3 text-center">
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            value={currentTotal}
                            onChange={e => handleInputChange(sub.id, type, 'total', Math.max(0, parseInt(e.target.value, 10) || 0))}
                            className="w-16 sm:w-20 px-2 py-1.5 border border-neutral-300 rounded-lg text-center font-mono font-bold focus:outline-none focus:border-black"
                          />
                        ) : (
                          <span className="font-mono font-semibold text-neutral-700">{currentTotal}</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center">
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            max={currentTotal}
                            value={currentPresent}
                            onChange={e => handleInputChange(sub.id, type, 'present', Math.max(0, parseInt(e.target.value, 10) || 0))}
                            className="w-16 sm:w-20 px-2 py-1.5 border border-neutral-300 rounded-lg text-center font-mono font-bold focus:outline-none focus:border-black"
                          />
                        ) : (
                          <span className="font-mono font-semibold text-neutral-700">{currentPresent}</span>
                        )}
                      </td>
                      <td className={`py-3 px-4 text-center font-mono font-bold text-xs sm:text-sm ${
                        percentage !== null && percentage < 75 ? 'text-red-600' : 'text-neutral-900'
                      }`}>
                        {percentage !== null ? `${percentage}%` : '--'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-neutral-50/70 border-t border-neutral-200 font-bold text-neutral-900">
                <tr>
                  <td className="py-3 px-4">TOTAL</td>
                  <td className="py-3 px-3 text-center font-mono font-extrabold">{summary.total}</td>
                  <td className="py-3 px-3 text-center font-mono font-extrabold">{summary.present}</td>
                  <td className={`py-3 px-4 text-center font-mono font-extrabold text-xs sm:text-sm ${
                    summary.percentage !== null && summary.percentage < 75 ? 'text-red-600' : 'text-neutral-900'
                  }`}>
                    {summary.percentage !== null ? `${summary.percentage}%` : '--'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto pb-10 px-2 sm:px-0">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between mb-6 pb-4 border-b border-neutral-200 gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-neutral-900">
            Attendance Sheet
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            {activePeriod === 'ESC' 
              ? 'Read-only cumulative summary of IAE-1 + IAE-2' 
              : `Directly edit attendance baseline for ${activePeriod}`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <PeriodSelector />
          
          {activePeriod !== 'ESC' && (
            <div className="flex gap-2">
              {!isEditing ? (
                <button
                  onClick={handleStartEdit}
                  className="touch-target flex items-center justify-center gap-1.5 px-4 py-2 bg-black text-white text-xs font-bold rounded-xl hover:bg-neutral-800 transition-colors shadow-xs"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Update Attendance</span>
                </button>
              ) : (
                <>
                  <button
                    onClick={handleSave}
                    className="touch-target flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition-colors shadow-xs"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="touch-target flex items-center justify-center gap-1.5 px-4 py-2 bg-neutral-200 text-neutral-700 text-xs font-bold rounded-xl hover:bg-neutral-300 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Message Alerts */}
      {error && (
        <div className="mb-4 flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-4 flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold animate-pulse">
          <Check className="w-4 h-4" />
          <span>{success}</span>
        </div>
      )}

      {/* Tables */}
      <div className="space-y-4">
        {renderTable('Theory')}
        {renderTable('Practical')}
      </div>
    </div>
  );
};
