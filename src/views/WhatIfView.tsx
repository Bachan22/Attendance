import React, { useState } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import type { AttendancePeriod, SubjectType } from '../types/attendance';

export const WhatIfView: React.FC = () => {
  const {
    subjects,
    getPeriodRecord,
    calculateConsecutiveClassesNeeded,
    calculateMaxSafeAbsences,
    calculateDaysOffImpact,
  } = useAttendance();

  const [period, setPeriod] = useState<AttendancePeriod>('ESC');
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id || '');
  const [type, setType] = useState<SubjectType>('Theory');
  const [targetPct, setTargetPct] = useState<number>(75);

  // Active Calculator Tab
  const [calcTab, setCalcTab] = useState<'classes_needed' | 'safe_absences' | 'future_sim' | 'days_off'>('classes_needed');

  // Future Sim State
  const [futureLectures, setFutureLectures] = useState<number>(10);
  const [futureAttended, setFutureAttended] = useState<number>(8);

  // Days Off State
  const [startDate, setStartDate] = useState<string>('2026-09-15');
  const [endDate, setEndDate] = useState<string>('2026-09-17');

  const currentSubject = subjects.find(s => s.id === subjectId);
  const currentRec = getPeriodRecord(subjectId, type, period);

  // 1. Classes Needed Result
  const classesNeededResult = calculateConsecutiveClassesNeeded(currentRec.present, currentRec.total, targetPct);

  // 2. Safe Absences Result
  const safeAbsencesResult = calculateMaxSafeAbsences(currentRec.present, currentRec.total, targetPct);

  // 3. Future Sim Result
  const simFutureTotal = currentRec.total + futureLectures;
  const simFuturePresent = currentRec.present + Math.min(futureAttended, futureLectures);
  const simFuturePct = simFutureTotal > 0 ? Number(((simFuturePresent / simFutureTotal) * 100).toFixed(2)) : 0;
  const simIsSafe = simFuturePct >= targetPct;

  // 4. Days Off Result
  const daysOffResult = calculateDaysOffImpact(startDate, endDate, subjectId, type, period);
  const subjectImpact = daysOffResult.affectedSubjects.find(s => s.subjectId === subjectId && s.type === type);

  return (
    <div className="space-y-5 pb-12 max-w-4xl mx-auto">
      {/* Header */}
      <div className="pb-2 border-b border-neutral-200">
        <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">Attendance Calculator</h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Simulate target requirements, safe absences, future lectures, and timetable date-range days off.
        </p>
      </div>

      {/* Main Controls Card */}
      <div className="card-minimal p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
          {/* Period Selection */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Viewing Period</label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-100 border border-neutral-200 rounded-xl">
              {(['IAE-2', 'ESC'] as AttendancePeriod[]).map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`touch-target py-2 text-xs font-bold rounded-lg transition-colors ${
                    period === p ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
                  }`}
                >
                  {p === 'ESC' ? 'ESC' : 'IAE-2'}
                </button>
              ))}
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Subject</label>
            <select
              value={subjectId}
              onChange={e => setSubjectId(e.target.value)}
              className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-neutral-900 text-xs font-medium focus:outline-none focus:border-black"
            >
              {subjects.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Type */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Type</label>
            <div className="grid grid-cols-2 gap-1 p-1 bg-neutral-100 border border-neutral-200 rounded-xl">
              {(['Theory', 'Practical'] as SubjectType[]).map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`touch-target py-2 text-xs font-semibold rounded-lg transition-colors ${
                    type === t ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Editable Target Percentage */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Target Attendance</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={50}
                max={100}
                value={targetPct}
                onChange={e => setTargetPct(parseInt(e.target.value, 10) || 75)}
                className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-neutral-900 text-xs font-bold font-mono focus:outline-none focus:border-black"
              />
              <span className="text-sm font-bold text-neutral-900">%</span>
            </div>
          </div>
        </div>

        {/* Current State Banner */}
        <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs">
          <div>
            <span className="font-bold text-neutral-900">{currentSubject?.name} ({type})</span>
            <span className="text-neutral-500 block text-[11px]">Period: {period === 'ESC' ? 'ESC / OVERALL' : period}</span>
          </div>
          <div className="text-right">
            <span className="text-base font-extrabold font-mono text-neutral-900">
              {currentRec.percentage !== null ? `${currentRec.percentage}%` : '--'}
            </span>
            <span className="text-[11px] text-neutral-500 block font-mono">
              {currentRec.present} / {currentRec.total}
            </span>
          </div>
        </div>
      </div>

      {/* Sub-Calculator Horizontal Touch Tabs */}
      <div className="flex items-center gap-1 p-1 bg-neutral-100 border border-neutral-200 rounded-xl text-xs font-medium overflow-x-auto no-scrollbar">
        <button
          onClick={() => setCalcTab('classes_needed')}
          className={`touch-target flex-1 px-3 py-2 rounded-lg transition-colors font-bold whitespace-nowrap ${
            calcTab === 'classes_needed' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
          }`}
        >
          Classes Needed
        </button>
        <button
          onClick={() => setCalcTab('safe_absences')}
          className={`touch-target flex-1 px-3 py-2 rounded-lg transition-colors font-bold whitespace-nowrap ${
            calcTab === 'safe_absences' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
          }`}
        >
          Safe Absences
        </button>
        <button
          onClick={() => setCalcTab('future_sim')}
          className={`touch-target flex-1 px-3 py-2 rounded-lg transition-colors font-bold whitespace-nowrap ${
            calcTab === 'future_sim' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
          }`}
        >
          Future Simulator
        </button>
        <button
          onClick={() => setCalcTab('days_off')}
          className={`touch-target flex-1 px-3 py-2 rounded-lg transition-colors font-bold whitespace-nowrap ${
            calcTab === 'days_off' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
          }`}
        >
          Days Off Simulator
        </button>
      </div>

      {/* TAB 1: Classes Needed */}
      {calcTab === 'classes_needed' && (
        <div className="card-minimal p-5 sm:p-6 space-y-4">
          <h3 className="text-sm font-bold text-neutral-900 border-b border-neutral-100 pb-2">
            Consecutive Classes Needed to Reach {targetPct}%
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-xl border border-neutral-200 bg-white">
              <span className="text-xs text-neutral-500 font-medium block">Current Attendance</span>
              <span className="text-3xl font-extrabold text-neutral-900 font-mono mt-1 block">
                {currentRec.percentage !== null ? `${currentRec.percentage}%` : '0%'}
              </span>
              <span className="text-xs text-neutral-500 font-mono">{currentRec.present} / {currentRec.total}</span>
            </div>

            <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50">
              <span className="text-xs text-neutral-500 font-medium block">Projected Goal</span>
              <span className="text-3xl font-extrabold text-neutral-900 font-mono mt-1 block">
                {classesNeededResult.projectedPercentage}%
              </span>
              <span className="text-xs text-neutral-600 font-mono">
                {classesNeededResult.projectedPresent} / {classesNeededResult.projectedTotal}
              </span>
            </div>
          </div>

          {/* Visually Dominant Result Box */}
          <div className="p-5 rounded-xl bg-black text-white flex flex-col items-center justify-center text-center space-y-1">
            <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">You Need To Attend</span>
            <span className="text-4xl font-black font-mono text-white">
              {classesNeededResult.classesNeeded}
            </span>
            <span className="text-xs font-bold text-neutral-200">
              consecutive {type === 'Theory' ? 'lectures' : 'practicals'} to reach {targetPct}%
            </span>
          </div>
        </div>
      )}

      {/* TAB 2: Safe Absences */}
      {calcTab === 'safe_absences' && (
        <div className="card-minimal p-5 sm:p-6 space-y-4">
          <h3 className="text-sm font-bold text-neutral-900 border-b border-neutral-100 pb-2">
            Maximum Safe Absences (Target: {targetPct}%)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-xl border border-neutral-200 bg-white">
              <span className="text-xs text-neutral-500 font-medium block">Current Attendance</span>
              <span className="text-3xl font-extrabold text-neutral-900 font-mono mt-1 block">
                {currentRec.percentage !== null ? `${currentRec.percentage}%` : '0%'}
              </span>
              <span className="text-xs text-neutral-500 font-mono">{currentRec.present} / {currentRec.total}</span>
            </div>

            <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50">
              <span className="text-xs text-neutral-500 font-medium block">Post-Absence Projected</span>
              <span className="text-3xl font-extrabold text-neutral-900 font-mono mt-1 block">
                {safeAbsencesResult.projectedPercentage}%
              </span>
              <span className="text-xs text-neutral-600 font-mono">
                {safeAbsencesResult.projectedPresent} / {safeAbsencesResult.projectedTotal}
              </span>
            </div>
          </div>

          {/* Visually Dominant Result Box */}
          <div className="p-5 rounded-xl bg-black text-white flex flex-col items-center justify-center text-center space-y-1">
            <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">You Can Safely Miss</span>
            <span className="text-4xl font-black font-mono text-white">
              {safeAbsencesResult.safeAbsences}
            </span>
            <span className="text-xs font-bold text-neutral-200">
              classes without falling below {targetPct}%
            </span>
          </div>
        </div>
      )}

      {/* TAB 3: Future Simulation with Mobile Quick Presets */}
      {calcTab === 'future_sim' && (
        <div className="card-minimal p-5 sm:p-6 space-y-4">
          <h3 className="text-sm font-bold text-neutral-900 border-b border-neutral-100 pb-2">
            Future Lecture Simulator
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-neutral-700">Upcoming Future Lectures</label>
                {/* Mobile Quick Presets */}
                <div className="flex gap-1">
                  {[1, 3, 5, 10].map(n => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setFutureLectures(n);
                        setFutureAttended(n);
                      }}
                      className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 hover:bg-black hover:text-white transition-colors border border-neutral-200"
                    >
                      +{n}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="number"
                min={1}
                max={50}
                value={futureLectures}
                onChange={e => setFutureLectures(parseInt(e.target.value, 10) || 1)}
                className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-bold font-mono focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Lectures You Will Attend</label>
              <input
                type="number"
                min={0}
                max={futureLectures}
                value={futureAttended}
                onChange={e => setFutureAttended(parseInt(e.target.value, 10) || 0)}
                className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-bold font-mono focus:outline-none focus:border-black"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 pt-1">
            <div className="p-3.5 rounded-xl border border-neutral-200 bg-white">
              <span className="text-[11px] text-neutral-500 font-medium block">Current State</span>
              <span className="text-xl sm:text-2xl font-black text-neutral-900 font-mono block">{currentRec.present} / {currentRec.total}</span>
              <span className="text-xs text-neutral-500">{currentRec.percentage !== null ? `${currentRec.percentage}%` : '--'}</span>
            </div>

            <div className={`p-3.5 rounded-xl border ${simIsSafe ? 'bg-emerald-50/50 border-emerald-200' : 'bg-red-50/50 border-red-200'}`}>
              <span className="text-[11px] text-neutral-500 font-medium block">Projected State</span>
              <span className={`text-xl sm:text-2xl font-black font-mono block ${simIsSafe ? 'text-[#2F7D4A]' : 'text-[#B83A3A]'}`}>
                {simFuturePresent} / {simFutureTotal}
              </span>
              <span className="text-xs font-bold">{simFuturePct}%</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Days Off Date-Range Simulator */}
      {calcTab === 'days_off' && (
        <div className="card-minimal p-5 sm:p-6 space-y-4">
          <h3 className="text-sm font-bold text-neutral-900 border-b border-neutral-100 pb-2">
            Timetable Date-Range Days-Off Simulator
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-medium focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-medium focus:outline-none focus:border-black"
              />
            </div>
          </div>

          {/* Timetable Inspection Summary */}
          <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2 text-xs">
            <span className="font-bold text-neutral-900 block">Timetable Analysis for Selected Dates</span>
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2 bg-white rounded-lg border border-neutral-200">
                <span className="text-[10px] text-neutral-400 block">Total Scheduled</span>
                <span className="font-bold text-neutral-900">{daysOffResult.totalClassesScheduled} classes</span>
              </div>
              <div className="p-2 bg-white rounded-lg border border-neutral-200">
                <span className="text-[10px] text-neutral-400 block">Theory Classes</span>
                <span className="font-bold text-neutral-900">{daysOffResult.theoryCount}</span>
              </div>
              <div className="p-2 bg-white rounded-lg border border-neutral-200">
                <span className="text-[10px] text-neutral-400 block">Practical Classes</span>
                <span className="font-bold text-neutral-900">{daysOffResult.practicalCount}</span>
              </div>
            </div>
          </div>

          {/* Impact on Selected Subject */}
          {subjectImpact && (
            <div className={`p-5 rounded-xl border space-y-4 ${
              subjectImpact.isBelowTarget ? 'bg-red-50 border-red-200 text-red-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-base font-black tracking-wide">
                    {subjectImpact.isBelowTarget ? 'NOT SAFE' : 'SAFE'}
                  </h4>
                  <p className="text-xs font-medium opacity-90 mt-0.5">
                    {subjectImpact.isBelowTarget 
                      ? 'Your attendance will fall below your target if you miss these lectures.' 
                      : 'You can take these days off without falling below your target.'}
                  </p>
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  subjectImpact.isBelowTarget ? 'bg-red-200 text-red-900' : 'bg-emerald-200 text-emerald-900'
                }`}>
                  {subjectImpact.isBelowTarget ? 'At Risk' : 'Safe Absence'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-current/10 text-xs font-medium">
                <div>
                  <span className="opacity-70 block mb-0.5">Current Attendance</span>
                  <span className="font-bold text-sm block font-mono">
                    {subjectImpact.currentPercentage !== null ? `${subjectImpact.currentPercentage}%` : '--'} ({subjectImpact.currentPresent}/{subjectImpact.currentTotal})
                  </span>
                </div>
                <div>
                  <span className="opacity-70 block mb-0.5">Affected Lectures</span>
                  <span className="font-bold text-sm block font-mono">{subjectImpact.classesMissed}</span>
                </div>
                <div>
                  <span className="opacity-70 block mb-0.5">Projected Attendance</span>
                  <span className="font-bold text-sm block font-mono">
                    {subjectImpact.projectedPercentage !== null ? `${subjectImpact.projectedPercentage}%` : '--'} ({subjectImpact.projectedPresent}/{subjectImpact.projectedTotal})
                  </span>
                </div>
                <div>
                  <span className="opacity-70 block mb-0.5">Target</span>
                  <span className="font-bold text-sm block font-mono">{targetPct}%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
