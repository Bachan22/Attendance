import React, { useState, useEffect } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import type { SubjectType, CalendarLecture, AttendancePeriod } from '../types/attendance';
import { Plus, Check, Trash2, Calendar } from 'lucide-react';

export const CalendarView: React.FC = () => {
  const { calendar, subjects, settings, saveCalendarForDate } = useAttendance();

  // Get current local date in YYYY-MM-DD format
  const getTodayString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());
  const [dayLectures, setDayLectures] = useState<CalendarLecture[]>([]);
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [type, setType] = useState<SubjectType>('Theory');

  const [success, setSuccess] = useState<string | null>(null);

  // Sync local dayLectures state when selectedDate changes or when global calendar updates (if not editing)
  useEffect(() => {
    const existing = calendar.filter(l => l.date === selectedDate);
    setDayLectures(JSON.parse(JSON.stringify(existing))); // Deep copy
    setSuccess(null);
  }, [selectedDate, calendar]);

  const classifyPeriod = (lectureDate: string): AttendancePeriod => {
    if (lectureDate <= settings.dates.iae1EndDate) return 'IAE-1';
    if (lectureDate <= settings.dates.iae2ExamDate) return 'IAE-2';
    return 'ESC';
  };

  const handleAddLecture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId) return;

    const period = classifyPeriod(selectedDate);
    const newLec: CalendarLecture = {
      id: `lec-temp-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      date: selectedDate,
      subjectId,
      type,
      time: '09:00 AM',
      unit: 'Scheduled Class',
      status: 'Upcoming',
      period,
    };

    setDayLectures(prev => [...prev, newLec]);
    setSuccess(null);
  };

  const handleStatusChange = (id: string, status: 'Attended' | 'Missed' | 'Upcoming') => {
    setDayLectures(prev =>
      prev.map(l => (l.id === id ? { ...l, status } : l))
    );
    setSuccess(null);
  };

  const handleDeleteLecture = (id: string) => {
    setDayLectures(prev => prev.filter(l => l.id !== id));
    setSuccess(null);
  };

  const handleSave = () => {
    saveCalendarForDate(selectedDate, dayLectures);
    setSuccess('Daily attendance saved successfully.');
    setTimeout(() => setSuccess(null), 2500);
  };

  // Format date for user display: e.g. "Tuesday, 18 August 2026"
  const formatDateDisplay = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="max-w-xl mx-auto pb-12 px-2 sm:px-0 space-y-6">
      {/* Header */}
      <div className="pb-3 border-b border-neutral-200">
        <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">Timetable / Daily Attendance</h1>
        <p className="text-xs text-neutral-500 mt-0.5">Manage classes day-by-day and mark attendance.</p>
      </div>

      {/* Date Selector */}
      <div className="card-minimal p-4 space-y-3">
        <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider">Select Date</label>
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-neutral-400 shrink-0" />
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="touch-target flex-1 px-3.5 py-2 border border-neutral-300 rounded-xl text-sm font-semibold focus:outline-none focus:border-black bg-white"
          />
        </div>
        <div className="text-xs font-bold text-neutral-800 pt-1">
          {formatDateDisplay(selectedDate)}
        </div>
      </div>

      {/* Daily Lecture Add Form */}
      <div className="card-minimal p-4 space-y-3">
        <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Add Lecture for this Day</h3>
        <form onSubmit={handleAddLecture} className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-neutral-700 mb-1">Subject</label>
            <select
              value={subjectId}
              onChange={e => setSubjectId(e.target.value)}
              className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs font-medium focus:outline-none focus:border-black bg-white"
            >
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-neutral-700 mb-1">Type</label>
              <select
                value={type}
                onChange={e => setType(e.target.value as SubjectType)}
                className="touch-target w-full px-3 py-2 rounded-xl border border-neutral-300 text-xs focus:outline-none focus:border-black bg-white"
              >
                <option value="Theory">Theory</option>
                <option value="Practical">Practical</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="touch-target w-full py-2 bg-black text-white text-xs font-bold rounded-xl hover:bg-neutral-800 transition-colors flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Class</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Lectures List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Scheduled Classes</h3>
          <span className="text-[10px] font-mono font-bold bg-neutral-100 border border-neutral-200 px-2 py-0.5 rounded text-neutral-700">
            {dayLectures.length} Class(es)
          </span>
        </div>

        {dayLectures.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-neutral-200 rounded-2xl bg-neutral-50/50">
            <p className="text-xs text-neutral-400 font-semibold">No lectures scheduled for this date.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {dayLectures.map(lec => {
              const sub = subjects.find(s => s.id === lec.subjectId);
              return (
                <div key={lec.id} className="card-minimal p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-neutral-100 text-neutral-600 border border-neutral-200 uppercase tracking-wider mb-1">
                      {lec.type}
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-neutral-900 truncate">
                      {sub?.name || 'Lecture'}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleStatusChange(lec.id, 'Attended')}
                      className={`touch-target px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        lec.status === 'Attended'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-500'
                      }`}
                    >
                      Present
                    </button>
                    <button
                      onClick={() => handleStatusChange(lec.id, 'Missed')}
                      className={`touch-target px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        lec.status === 'Missed'
                          ? 'bg-red-100 text-red-800 border border-red-300'
                          : 'bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-500'
                      }`}
                    >
                      Absent
                    </button>
                    <button
                      onClick={() => handleDeleteLecture(lec.id)}
                      className="touch-target p-2 text-neutral-400 hover:text-red-600 rounded-lg hover:bg-red-50/50 transition-colors"
                      title="Delete Class"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Save Button */}
            <div className="pt-2">
              <button
                onClick={handleSave}
                className="touch-target w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors shadow-xs flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Save Attendance</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      {success && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          <Check className="w-4 h-4 animate-bounce" />
          <span>{success}</span>
        </div>
      )}
    </div>
  );
};
