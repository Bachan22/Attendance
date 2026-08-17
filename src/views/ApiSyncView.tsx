import React, { useState } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export const ApiSyncView: React.FC = () => {
  const { syncFromApi, lastApiSync } = useAttendance();

  const DEFAULT_TEST_PAYLOAD = JSON.stringify(
    [
      {
        subjectId: 'tcs',
        type: 'Theory',
        iae1: { total: 20, present: 18 },
        iae2: { total: 8, present: 7 },
      },
      {
        subjectId: 'sc',
        type: 'Theory',
        iae1: { total: 14, present: 13 },
        iae2: { total: 4, present: 4 },
      },
      {
        subjectId: 'aiml',
        type: 'Theory',
        iae1: { total: 20, present: 16 },
        iae2: { total: 5, present: 4 },
      },
    ],
    null,
    2
  );

  const [jsonInput, setJsonInput] = useState(DEFAULT_TEST_PAYLOAD);
  const [logs, setLogs] = useState<string[]>([]);
  const [syncResultMsg, setSyncResultMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRunSync = async () => {
    setErrorMsg(null);
    setSyncResultMsg(null);
    try {
      const { updatedCount, logs: syncLogs } = await syncFromApi();
      setLogs(syncLogs);
      setSyncResultMsg(`Successfully processed API payload. Updated ${updatedCount} period records.`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid API operation.');
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">College API Integration</h1>
          <p className="text-xs text-neutral-500 mt-0.5">Simulate portal sync providing independent period attendance data.</p>
        </div>
        {lastApiSync && (
          <span className="text-xs font-mono text-neutral-500 bg-neutral-100 px-3 py-1.5 rounded-lg border border-neutral-200">
            Last Synced: {lastApiSync}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-minimal p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-neutral-900">API Payload (JSON)</h3>
            <button
              onClick={() => setJsonInput(DEFAULT_TEST_PAYLOAD)}
              className="text-xs text-neutral-600 hover:text-black font-medium"
            >
              Reset Test Scenario
            </button>
          </div>

          <textarea
            value={jsonInput}
            onChange={e => setJsonInput(e.target.value)}
            rows={11}
            className="w-full p-3.5 bg-neutral-900 text-neutral-100 font-mono text-xs rounded-xl focus:outline-none"
          />

          <button
            onClick={handleRunSync}
            className="w-full py-2.5 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-xl transition-colors shadow-xs"
          >
            Execute Portal API Sync
          </button>
        </div>

        <div className="lg:col-span-5 card-minimal p-6 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm font-bold text-neutral-900 pb-2 border-b border-neutral-200">Sync Execution Logs</h3>

            {errorMsg && (
              <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {syncResultMsg && (
              <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{syncResultMsg}</span>
              </div>
            )}

            <div className="mt-3 p-3 rounded-xl bg-neutral-900 text-neutral-300 font-mono text-xs h-56 overflow-y-auto space-y-1">
              {logs.length === 0 ? (
                <span className="text-neutral-500">Log output will appear here.</span>
              ) : (
                logs.map((log, idx) => <div key={idx}>&gt; {log}</div>)
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
