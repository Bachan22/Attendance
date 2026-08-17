import React, { useState } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { PeriodSelector } from '../components/PeriodSelector';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import type { SubjectType } from '../types/attendance';
import { CalendarDays, AlertTriangle, Clock } from 'lucide-react';

export interface DashboardViewProps {
  onOpenUpdateModal: (subjectId?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onOpenUpdateModal }) => {
  const { subjects, activePeriod, getPeriodSummary, getPeriodRecord, getRiskStatus, settings, lastApiSync, calendar } = useAttendance();
  const [filterType, setFilterType] = useState<'All' | 'Theory' | 'Practical'>('All');

  const theorySummary = getPeriodSummary(activePeriod, 'Theory');
  const practicalSummary = getPeriodSummary(activePeriod, 'Practical');

  const overallTotal = theorySummary.total + practicalSummary.total;
  const overallPresent = theorySummary.present + practicalSummary.present;
  const overallPct = overallTotal > 0 ? Number(((overallPresent / overallTotal) * 100).toFixed(2)) : null;

  const trendData = [
    { month: 'Jul', attendance: 82 },
    { month: 'Aug (IAE-1)', attendance: 83.93 },
    { month: 'Current', attendance: overallPct || 83.93 },
  ];

  // Today's Agenda Classes
  const todayStr = '2026-08-07'; // Default sample date matching schedule
  const todayClasses = calendar.filter(l => l.date === todayStr || l.date === '2026-08-06');

  const subjectRows: {
    id: string;
    name: string;
    code: string;
    type: SubjectType;
    total: number;
    present: number;
    percentage: number | null;
    status: 'CRITICAL' | 'AT_RISK' | 'SAFE';
  }[] = [];

  subjects.forEach(sub => {
    ['Theory', 'Practical'].forEach(t => {
      const type = t as SubjectType;
      const rec = getPeriodRecord(sub.id, type, activePeriod);
      if (rec.total > 0 || activePeriod === 'IAE-1' || activePeriod === 'IAE-2') {
        const risk = getRiskStatus(sub.id, type, activePeriod);
        subjectRows.push({
          id: sub.id,
          name: sub.name,
          code: sub.code,
          type,
          total: rec.total,
          present: rec.present,
          percentage: rec.percentage,
          status: risk.status,
        });
      }
    });
  });

  const filteredRows = subjectRows.filter(r => {
    if (filterType === 'All') return true;
    return r.type === filterType;
  });

  const riskList = [...subjectRows].sort((a, b) => {
    const priority = { CRITICAL: 1, AT_RISK: 2, SAFE: 3 };
    const pctA = a.percentage !== null ? a.percentage : 100;
    const pctB = b.percentage !== null ? b.percentage : 100;
    return priority[a.status] - priority[b.status] || pctA - pctB;
  });

  return (
    <div className="space-y-5 pb-10">
      {/* 1. Mobile Priority Header & Segmented Period Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">
            Good evening, Gurubachan.
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Attendance overview for <span className="font-semibold text-neutral-900">{activePeriod === 'ESC' ? 'ESC / OVERALL' : activePeriod}</span>.
          </p>
        </div>

        <div className="w-full sm:w-auto">
          <PeriodSelector />
        </div>
      </div>

      {/* 2. Primary Attendance Metric Cards (Stacked on Mobile) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* ESC / Overall Card */}
        <div className="card-minimal p-5 flex flex-col justify-between bg-black text-white border-black">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">ESC / Overall Attendance</span>
            <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-2">
              {overallPct !== null ? `${overallPct}%` : '--'}
            </div>
            <div className="text-xs font-mono text-neutral-300 mt-1">
              {overallPresent} / {overallTotal} total classes
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-800 flex items-center justify-between text-[11px] text-neutral-400">
            <span>Last portal update:</span>
            <span className="text-white font-semibold">{lastApiSync ? lastApiSync.split(',')[0] : '17 Aug 2026'}</span>
          </div>
        </div>

        {/* Theory Card */}
        <div className="card-minimal p-5 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">Theory Attendance</span>
            <div className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-2">
              {theorySummary.percentage !== null ? `${theorySummary.percentage}%` : '--'}
            </div>
            <div className="text-xs font-mono text-neutral-500 mt-1">
              {theorySummary.present} / {theorySummary.total} lectures
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px]">
            <span className="text-neutral-500">Target: {settings.requirements.theory}%</span>
            <span className={`font-bold ${(theorySummary.percentage === null || theorySummary.percentage >= settings.requirements.theory) ? 'text-[#2F7D4A]' : 'text-[#B83A3A]'}`}>
              {theorySummary.percentage === null ? 'No Data' : theorySummary.percentage >= settings.requirements.theory ? 'On Target' : 'Below Target'}
            </span>
          </div>
        </div>

        {/* Practical Card */}
        <div className="card-minimal p-5 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">Practical Attendance</span>
            <div className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-2">
              {practicalSummary.percentage !== null ? `${practicalSummary.percentage}%` : '--'}
            </div>
            <div className="text-xs font-mono text-neutral-500 mt-1">
              {practicalSummary.present} / {practicalSummary.total} practicals
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px]">
            <span className="text-neutral-500">Target: {settings.requirements.practical}%</span>
            <span className={`font-bold ${(practicalSummary.percentage === null || practicalSummary.percentage >= settings.requirements.practical) ? 'text-[#2F7D4A]' : 'text-[#B83A3A]'}`}>
              {practicalSummary.percentage === null ? 'No Data' : practicalSummary.percentage >= settings.requirements.practical ? 'On Target' : 'Below Target'}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Today's Classes & Risky Subjects Banner for Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Main Area: Subject List & Today's Schedule */}
        <div className="lg:col-span-8 space-y-5">
          {/* Today's Classes Agenda Card */}
          <div className="card-minimal p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-black" />
                <h3 className="text-sm font-bold text-neutral-900">Today's Classes</h3>
              </div>
              <span className="text-[10px] font-mono font-semibold text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded">
                Friday, 7 Aug
              </span>
            </div>

            <div className="space-y-2">
              {todayClasses.map(lec => {
                const sub = subjects.find(s => s.id === lec.subjectId);
                return (
                  <div key={lec.id} className="flex items-center justify-between p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-xs">
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-neutral-400 shrink-0" />
                      <div>
                        <span className="font-bold text-neutral-900 block">{sub?.name} ({lec.type})</span>
                        <span className="text-[10px] text-neutral-500">{lec.time} • {lec.unit}</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      lec.status === 'Attended' ? 'badge-status-safe' :
                      lec.status === 'Missed' ? 'badge-status-critical' :
                      'bg-white text-neutral-700 border border-neutral-200'
                    }`}>
                      {lec.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subject Attendance List (Responsive Mobile Cards & Desktop Table) */}
          <div className="card-minimal p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-neutral-900">Subject Overview</h3>
                <p className="text-xs text-neutral-500">Theory & Practical records</p>
              </div>

              {/* Type Filter */}
              <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-lg text-xs font-medium border border-neutral-200">
                {(['All', 'Theory', 'Practical'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setFilterType(t)}
                    className={`px-2.5 py-1 rounded-md transition-colors text-xs ${
                      filterType === t ? 'bg-white text-black font-semibold shadow-xs' : 'text-neutral-600 hover:text-black'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Subject Cards (Visible < 1024px) */}
            <div className="space-y-3 lg:hidden">
              {filteredRows.map(r => (
                <div key={`${r.id}-${r.type}`} className="p-4 rounded-xl border border-neutral-200 bg-white space-y-2.5">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
                        {r.code} • {r.type}
                      </span>
                      <h4 className="text-sm font-bold text-neutral-900 mt-1">{r.name}</h4>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      r.status === 'CRITICAL' ? 'badge-status-critical' :
                      r.status === 'AT_RISK' ? 'badge-status-warning' :
                      'badge-status-safe'
                    }`}>
                      {r.status === 'CRITICAL' ? 'Critical' : r.status === 'AT_RISK' ? 'Warning' : 'Safe'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <div>
                      <span className="text-xs text-neutral-500 font-mono">{r.present} / {r.total} lectures</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-base font-black text-neutral-900 font-mono">
                        {r.percentage !== null ? `${r.percentage}%` : '--'}
                      </span>
                      <button
                        onClick={() => onOpenUpdateModal(r.id)}
                        className="touch-target px-3 py-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-neutral-800 text-xs font-semibold"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View (Visible >= 1024px) */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500 uppercase tracking-wider font-semibold">
                    <th className="pb-3 px-3">Subject</th>
                    <th className="pb-3 px-3 text-center">Type</th>
                    <th className="pb-3 px-3 text-center font-mono">Present / Total</th>
                    <th className="pb-3 px-3 text-center font-mono">Attendance %</th>
                    <th className="pb-3 px-3 text-center">Status</th>
                    <th className="pb-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredRows.map(r => (
                    <tr key={`${r.id}-${r.type}`} className="hover:bg-neutral-50 transition-colors">
                      <td className="py-3 px-3 font-bold text-neutral-900">{r.name}</td>
                      <td className="py-3 px-3 text-center font-semibold text-neutral-500">{r.type}</td>
                      <td className="py-3 px-3 text-center font-mono font-bold">{r.present} / {r.total}</td>
                      <td className="py-3 px-3 text-center font-mono font-black">{r.percentage !== null ? `${r.percentage}%` : '--'}</td>
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          r.status === 'CRITICAL' ? 'badge-status-critical' :
                          r.status === 'AT_RISK' ? 'badge-status-warning' :
                          'badge-status-safe'
                        }`}>
                          {r.status === 'CRITICAL' ? 'Critical' : r.status === 'AT_RISK' ? 'Warning' : 'Safe'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => onOpenUpdateModal(r.id)}
                          className="px-3 py-1 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-xs font-semibold"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Sidebar Area: Risk & Simplified Trend */}
        <div className="lg:col-span-4 space-y-5">
          {/* Prioritized Attendance Risk List */}
          <div className="card-minimal p-5">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-neutral-900">Attendance Risk</h3>
            </div>
            <p className="text-xs text-neutral-500 mb-3">Prioritized by threshold safety</p>

            <div className="space-y-2.5">
              {riskList.slice(0, 4).map(item => (
                <div key={`${item.id}-${item.type}`} className="flex items-center justify-between text-xs py-2 border-b border-neutral-100 last:border-0">
                  <div>
                    <span className="font-bold text-neutral-900 block">{item.name}</span>
                    <span className="text-[10px] text-neutral-500">{item.type} • {item.code}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-neutral-900">{item.percentage !== null ? `${item.percentage}%` : '--'}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.status === 'CRITICAL' ? 'badge-status-critical' :
                      item.status === 'AT_RISK' ? 'badge-status-warning' :
                      'badge-status-safe'
                    }`}>
                      {item.status === 'CRITICAL' ? 'Critical' : item.status === 'AT_RISK' ? 'Warning' : 'Safe'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Attendance Trend Chart */}
          <div className="card-minimal p-5">
            <h3 className="text-sm font-bold text-neutral-900 mb-1">Attendance Progression</h3>
            <p className="text-xs text-neutral-500 mb-4">Overall progression line</p>

            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F1F1" />
                  <XAxis dataKey="month" stroke="#A3A3A3" fontSize={10} />
                  <YAxis stroke="#A3A3A3" fontSize={10} domain={[60, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#171717', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '11px' }}
                  />
                  <Line type="monotone" dataKey="attendance" stroke="#000000" strokeWidth={2} dot={{ r: 4, fill: '#000' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
