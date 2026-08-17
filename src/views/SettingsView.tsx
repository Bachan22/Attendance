import React, { useState } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { RefreshCw, CheckCircle2 } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    resetToDefaults,
    lastApiSync,
  } = useAttendance();

  const [dates, setDates] = useState(settings.dates);
  const [requirements, setRequirements] = useState(settings.requirements);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ dates, requirements });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 1500);
  };

  const handleSyncNow = () => {
    setIsSyncing(true);
    // Simulate API sync delay
    setTimeout(() => {
      setIsSyncing(false);
    }, 1500);
  };

  return (
    <div className="space-y-6 pb-10 max-w-4xl mx-auto">
      <div className="pb-2 border-b border-neutral-200">
        <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">Settings & Dates</h1>
        <p className="text-xs text-neutral-500 mt-0.5">Manage API connection, exam dates, and attendance thresholds.</p>
      </div>

      {/* API Sync Section */}
      <div className="card-minimal p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
          <h3 className="text-sm font-bold text-neutral-900">Attendance API</h3>
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" />
            Connected
          </span>
        </div>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 text-xs">
          <div>
            <span className="text-neutral-500 block mb-0.5 font-medium">Last Sync:</span>
            <span className="font-bold text-neutral-900">{lastApiSync || 'Never'}</span>
          </div>
          
          <button
            onClick={handleSyncNow}
            disabled={isSyncing}
            className={`touch-target flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors border ${
              isSyncing 
                ? 'bg-neutral-100 text-neutral-400 border-neutral-200 cursor-not-allowed' 
                : 'bg-white text-black border-neutral-300 hover:bg-neutral-50'
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing...' : 'Sync Now'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Dates */}
          <div className="card-minimal p-5 sm:p-6 space-y-4">
            <h3 className="text-sm font-bold text-neutral-900 border-b border-neutral-100 pb-2">Academic Dates</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-neutral-700 font-medium mb-1">IAE-1 End Date</label>
                <input
                  type="date"
                  value={dates.iae1EndDate}
                  onChange={e => setDates({ ...dates, iae1EndDate: e.target.value })}
                  className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">IAE-2 Start Date</label>
                <input
                  type="date"
                  value={dates.iae2StartDate}
                  onChange={e => setDates({ ...dates, iae2StartDate: e.target.value })}
                  className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">IAE-2 Exam Date</label>
                <input
                  type="date"
                  value={dates.iae2ExamDate}
                  onChange={e => setDates({ ...dates, iae2ExamDate: e.target.value })}
                  className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="block text-neutral-700 font-medium mb-1">ESC Exam Date</label>
                <input
                  type="date"
                  value={dates.escExamDate}
                  onChange={e => setDates({ ...dates, escExamDate: e.target.value })}
                  className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:border-black"
                />
              </div>
            </div>
          </div>

          {/* Requirements */}
          <div className="card-minimal p-5 sm:p-6 space-y-4">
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
                  className="w-full accent-black cursor-pointer touch-target"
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
                  className="w-full accent-black cursor-pointer touch-target"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-4 card-minimal">
          <span className="text-xs text-neutral-500 order-2 sm:order-1 text-center sm:text-left">
            {saveSuccess ? '✓ Settings saved.' : 'Click to save modifications.'}
          </span>
          <button
            type="submit"
            className="touch-target order-1 sm:order-2 px-5 py-2.5 bg-black text-white text-xs font-bold rounded-xl hover:bg-neutral-800 transition-colors shadow-xs w-full sm:w-auto"
          >
            Save Configuration
          </button>
        </div>
      </form>

      {/* Dangerous Zone */}
      <div className="card-minimal p-5 sm:p-6 space-y-4 border-red-200">
        <h3 className="text-sm font-bold text-red-700 border-b border-red-100 pb-2">Data Management</h3>
        <p className="text-xs text-neutral-600">This will erase all local attendance and timetable data.</p>
        <button
          onClick={() => {
            if (window.confirm('Are you sure you want to reset all data? This cannot be undone.')) {
              resetToDefaults();
            }
          }}
          className="touch-target px-4 py-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold transition-colors"
        >
          Reset All Data
        </button>
      </div>
    </div>
  );
};
