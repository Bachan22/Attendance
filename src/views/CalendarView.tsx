import React, { useState } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import type { SubjectType, AttendancePeriod } from '../types/attendance';
import { ChevronLeft, ChevronRight, Plus, CheckCircle2, XCircle, CalendarDays, ListFilter, Trash2 } from 'lucide-react';

export const CalendarView: React.FC = () => {
  const { calendar, subjects, settings, addCalendarLecture, updateCalendarLectureStatus, deleteCalendarLecture } = useAttendance();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'agenda' | 'month'>('agenda');

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [type, setType] = useState<SubjectType>('Theory');

  const classifyPeriod = (lectureDate: string): AttendancePeriod => {
    if (lectureDate <= settings.dates.iae1EndDate) return 'IAE-1';
    if (lectureDate <= settings.dates.iae2ExamDate) return 'IAE-2';
    return 'ESC';
  };

  const handleAddLecture = (e: React.FormEvent) => {
    e.preventDefault();
    const period = classifyPeriod(date);
    addCalendarLecture({
      date,
      subjectId,
      type,
      time: '09:00 AM',
      unit: 'Scheduled Class',
      status: 'Upcoming',
      period,
    });
    setIsAddModalOpen(false);
  };

  // Group lectures by date for Agenda view
  const groupedLectures: Record<string, typeof calendar> = {};
  calendar.forEach(lec => {
    if (!groupedLectures[lec.date]) groupedLectures[lec.date] = [];
    groupedLectures[lec.date].push(lec);
  });

  const sortedDates = Object.keys(groupedLectures).sort();

  return (
    <div className="space-y-5 pb-10">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-200">
        <div className="flex items-center gap-3">
          <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">August 2026</h1>
          <div className="flex items-center gap-1 border border-neutral-200 rounded-lg p-0.5 bg-white">
            <button className="touch-target p-1.5 text-neutral-600 hover:text-black rounded">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="touch-target p-1.5 text-neutral-600 hover:text-black rounded">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="flex items-center gap-1 p-1 bg-neutral-100 border border-neutral-200 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setViewMode('agenda')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${
                viewMode === 'agenda' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
              }`}
            >
              <ListFilter className="w-3.5 h-3.5" />
              <span>Agenda</span>
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${
                viewMode === 'month' ? 'bg-black text-white shadow-xs' : 'text-neutral-600 hover:text-black'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Month</span>
            </button>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="touch-target flex items-center gap-1 px-3.5 py-2 rounded-xl bg-black text-white text-xs font-bold hover:bg-neutral-800 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Class</span>
          </button>
        </div>
      </div>

      {/* AGENDA VIEW (Mobile Default) */}
      {viewMode === 'agenda' && (
        <div className="space-y-4">
          {sortedDates.map(dateKey => (
            <div key={dateKey} className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-neutral-500 pt-1">
                <span>{dateKey}</span>
                <div className="flex-1 h-px bg-neutral-200" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {groupedLectures[dateKey].map(lec => {
                  const sub = subjects.find(s => s.id === lec.subjectId);
                  return (
                    <div key={lec.id} className="card-minimal p-4 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-mono font-bold text-neutral-900">{lec.time}</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 text-neutral-700 border border-neutral-200">
                            {lec.period}
                          </span>
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-neutral-900">{sub?.name || 'Lecture'}</h4>
                        <span className="text-xs text-neutral-500">{lec.type} • {lec.unit}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => updateCalendarLectureStatus(lec.id, 'Attended')}
                          className={`touch-target p-2 rounded-lg transition-colors ${
                            lec.status === 'Attended' ? 'bg-emerald-100 text-[#2F7D4A]' : 'text-neutral-300 hover:text-black'
                          }`}
                          title="Attended"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => updateCalendarLectureStatus(lec.id, 'Missed')}
                          className={`touch-target p-2 rounded-lg transition-colors ${
                            lec.status === 'Missed' ? 'bg-red-100 text-[#B83A3A]' : 'text-neutral-300 hover:text-black'
                          }`}
                          title="Missed"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => deleteCalendarLecture(lec.id)}
                          className="touch-target p-2 rounded-lg transition-colors text-neutral-300 hover:text-red-600"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MONTH GRID VIEW */}
      {viewMode === 'month' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {calendar.map(lec => {
            const sub = subjects.find(s => s.id === lec.subjectId);
            return (
              <div key={lec.id} className="card-minimal p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono font-semibold text-neutral-500">{lec.time}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 text-neutral-700 border border-neutral-200">
                      {lec.period}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400">{lec.date}</span>
                  </div>
                  <h4 className="text-sm font-bold text-neutral-900">{sub?.name || 'Lecture'}</h4>
                  <span className="text-xs text-neutral-500">{lec.type} • {lec.unit}</span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => updateCalendarLectureStatus(lec.id, 'Attended')}
                    className={`touch-target p-2 rounded-lg transition-colors ${
                      lec.status === 'Attended' ? 'bg-emerald-100 text-[#2F7D4A]' : 'text-neutral-300 hover:text-black'
                    }`}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => updateCalendarLectureStatus(lec.id, 'Missed')}
                    className={`touch-target p-2 rounded-lg transition-colors ${
                      lec.status === 'Missed' ? 'bg-red-100 text-[#B83A3A]' : 'text-neutral-300 hover:text-black'
                    }`}
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => deleteCalendarLecture(lec.id)}
                    className="touch-target p-2 rounded-lg transition-colors text-neutral-300 hover:text-red-600"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Class Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-6 border border-neutral-200 space-y-4 safe-area-bottom">
            <h3 className="text-base font-bold text-neutral-900">Add Class Entry</h3>
            <form onSubmit={handleAddLecture} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Subject</label>
                <select
                  value={subjectId}
                  onChange={e => setSubjectId(e.target.value)}
                  className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-medium focus:outline-none focus:border-black"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Type</label>
                  <select
                    value={type}
                    onChange={e => setType(e.target.value as SubjectType)}
                    className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:border-black"
                  >
                    <option value="Theory">Theory</option>
                    <option value="Practical">Practical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="touch-target px-3 py-1.5 text-xs text-neutral-600 hover:text-black font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="touch-target px-4 py-2 bg-black text-white text-xs font-bold rounded-xl hover:bg-neutral-800"
                >
                  Add Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
