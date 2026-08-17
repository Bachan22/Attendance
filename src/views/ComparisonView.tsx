import React from 'react';
import { useAttendance } from '../context/AttendanceContext';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const ComparisonView: React.FC = () => {
  const { getSubjectComparisons } = useAttendance();
  const comparisons = getSubjectComparisons();

  const chartData = comparisons.map(c => ({
    name: c.subjectName.replace('Theoretical Computer Science', 'TCS').replace('Artificial Intelligence and Machine Learning', 'AIML').replace('Advanced Analytics & Interactive Design', 'AAID').replace('Employability Enhancement Program-IV (Web Technology Lab)', 'EEP Lab').replace('Cryptography and System Security', 'CSS').replace('Soft Computing', 'SC'),
    'IAE-1': c.iae1Percentage !== null ? c.iae1Percentage : 0,
    'IAE-2': c.iae2Percentage !== null ? c.iae2Percentage : 0,
    'ESC': c.escPercentage !== null ? c.escPercentage : 0,
  }));

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="pb-2 border-b border-neutral-200">
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">IAE-1 vs IAE-2 vs ESC</h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Side-by-side comparative analysis of historical IAE-1 baseline, independent IAE-2, and ESC overall attendance.
        </p>
      </div>

      {/* Chart */}
      <div className="card-minimal p-6">
        <h3 className="text-sm font-bold text-neutral-900 mb-4">Period Percentage Comparison (%)</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F1F1" />
              <XAxis dataKey="name" stroke="#737373" fontSize={10} angle={-15} textAnchor="end" />
              <YAxis stroke="#737373" fontSize={10} domain={[0, 100]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#171717', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '11px' }}
              />
              <Bar dataKey="IAE-1" fill="#737373" radius={[4, 4, 0, 0]} />
              <Bar dataKey="IAE-2" fill="#404040" radius={[4, 4, 0, 0]} />
              <Bar dataKey="ESC" fill="#000000" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="card-minimal p-6">
        <h3 className="text-sm font-bold text-neutral-900 mb-4">Detailed Comparative Matrix</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-neutral-200 text-neutral-500 uppercase tracking-wider font-semibold">
                <th className="pb-3 px-3">Subject & Type</th>
                <th className="pb-3 px-3 text-center">IAE-1 Ratio</th>
                <th className="pb-3 px-3 text-center font-mono">IAE-1 %</th>
                <th className="pb-3 px-3 text-center">IAE-2 Independent Ratio</th>
                <th className="pb-3 px-3 text-center font-mono">IAE-2 %</th>
                <th className="pb-3 px-3 text-center">ESC Cumulative</th>
                <th className="pb-3 px-3 text-center font-mono">ESC %</th>
                <th className="pb-3 px-3 text-center">Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {comparisons.map(c => (
                <tr key={`${c.subjectId}-${c.type}`} className="hover:bg-neutral-50 transition-colors">
                  <td className="py-3 px-3 font-bold text-neutral-900">{c.subjectName}</td>
                  <td className="py-3 px-3 text-center font-mono text-neutral-600">{c.iae1Ratio}</td>
                  <td className="py-3 px-3 text-center font-mono font-bold text-neutral-800">
                    {c.iae1Percentage !== null ? `${c.iae1Percentage}%` : '--'}
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-neutral-600">{c.iae2Ratio}</td>
                  <td className="py-3 px-3 text-center font-mono font-bold text-neutral-900">
                    {c.iae2Percentage !== null ? `${c.iae2Percentage}%` : '--'}
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-neutral-600">{c.escRatio}</td>
                  <td className="py-3 px-3 text-center font-mono font-black text-black">
                    {c.escPercentage !== null ? `${c.escPercentage}%` : '--'}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      c.trend === 'IMPROVED' ? 'badge-status-safe' :
                      c.trend === 'DECLINED' ? 'badge-status-critical' :
                      'bg-neutral-100 text-neutral-600 border border-neutral-200'
                    }`}>
                      {c.trend}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
