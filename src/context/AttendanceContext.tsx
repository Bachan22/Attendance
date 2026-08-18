import React, { createContext, useContext, useState, useEffect } from 'react';
import type {
  AttendancePeriod,
  SubjectType,
  UpdateSource,
  Subject,
  PeriodRecord,
  SubjectAttendanceRecord,
  AttendanceHistoryEntry,
  CalendarLecture,
  SettingsConfig,
  RiskStatus,
  SubjectComparison,
} from '../types/attendance';
import {
  INITIAL_SUBJECTS,
  INITIAL_SUBJECT_RECORDS,
  INITIAL_SETTINGS,
  INITIAL_HISTORY,
  INITIAL_CALENDAR_LECTURES,
} from '../data/initialData';
import { getAttendanceApiProvider } from '../api/attendanceApi';

interface PeriodSummary {
  total: number;
  present: number;
  absent: number;
  percentage: number | null;
}

interface AttendanceContextType {
  subjects: Subject[];
  records: SubjectAttendanceRecord[];
  settings: SettingsConfig;
  history: AttendanceHistoryEntry[];
  calendar: CalendarLecture[];
  activePeriod: AttendancePeriod;
  lastApiSync: string | null;
  
  setActivePeriod: (period: AttendancePeriod) => void;
  getIAE1Record: (subjectId: string, type: SubjectType) => PeriodRecord;
  getIAE2Record: (subjectId: string, type: SubjectType) => PeriodRecord;
  getESCRecord: (subjectId: string, type: SubjectType) => PeriodRecord;
  getPeriodRecord: (subjectId: string, type: SubjectType, period: AttendancePeriod) => PeriodRecord;
  
  getPeriodSummary: (period: AttendancePeriod, type: SubjectType) => PeriodSummary;
  
  updatePeriodAttendance: (
    subjectId: string,
    type: SubjectType,
    period: 'IAE-1' | 'IAE-2' | 'Post-IAE-2',
    newTotal: number,
    newPresent: number,
    source: UpdateSource,
    note?: string
  ) => { success: boolean; error?: string };

  saveMultipleAttendance: (
    period: 'IAE-1' | 'IAE-2',
    editValues: Record<string, { total: number; present: number }>
  ) => { success: boolean; error?: string };

  saveCalendarForDate: (dateStr: string, dayLectures: CalendarLecture[]) => void;

  updateSettings: (newSettings: SettingsConfig) => void;
  addCalendarLecture: (lecture: Omit<CalendarLecture, 'id'>) => void;
  updateCalendarLectureStatus: (id: string, status: 'Attended' | 'Missed' | 'Upcoming') => void;
  deleteCalendarLecture: (id: string) => void;
  
  getRiskStatus: (subjectId: string, type: SubjectType, period: AttendancePeriod) => RiskStatus;
  getSubjectComparisons: () => SubjectComparison[];
  
  // Advanced Calculator Helpers
  calculateConsecutiveClassesNeeded: (currentPresent: number, currentTotal: number, targetPct: number) => {
    classesNeeded: number;
    projectedPresent: number;
    projectedTotal: number;
    projectedPercentage: number;
  };

  calculateMaxSafeAbsences: (currentPresent: number, currentTotal: number, targetPct: number) => {
    safeAbsences: number;
    projectedPresent: number;
    projectedTotal: number;
    projectedPercentage: number;
  };

  calculateDaysOffImpact: (
    startDate: string,
    endDate: string,
    subjectId?: string,
    type?: SubjectType,
    period?: AttendancePeriod
  ) => {
    totalClassesScheduled: number;
    theoryCount: number;
    practicalCount: number;
    affectedSubjects: Array<{
      subjectId: string;
      subjectName: string;
      type: SubjectType;
      classesMissed: number;
      currentPresent: number;
      currentTotal: number;
      currentPercentage: number | null;
      projectedPresent: number;
      projectedTotal: number;
      projectedPercentage: number | null;
      isBelowTarget: boolean;
    }>;
  };

  syncFromApi: () => Promise<{ updatedCount: number; logs: string[] }>;
  resetToDefaults: () => void;
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

const STORAGE_KEYS = {
  SUBJECT_RECORDS: 'college_att_subject_records_v3',
  SETTINGS: 'college_att_settings_v3',
  HISTORY: 'college_att_history_v3',
  CALENDAR: 'college_att_calendar_v3',
  ACTIVE_PERIOD: 'college_att_active_period_v3',
  LAST_API_SYNC: 'college_att_last_api_sync_v3',
};

export const AttendanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [subjects] = useState<Subject[]>(INITIAL_SUBJECTS);

  // Core Subject Attendance Records (Independent IAE-1, IAE-2, Post-IAE-2)
  const [records, setRecords] = useState<SubjectAttendanceRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SUBJECT_RECORDS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure proper structure
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].iae1 && parsed[0].iae2) {
          return parsed;
        }
      } catch (e) {
        console.warn('Migrating legacy state to independent dataset model...');
      }
    }
    return INITIAL_SUBJECT_RECORDS;
  });

  const [settings, setSettings] = useState<SettingsConfig>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  const [history, setHistory] = useState<AttendanceHistoryEntry[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return saved ? JSON.parse(saved) : INITIAL_HISTORY;
  });

  const [calendar, setCalendar] = useState<CalendarLecture[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CALENDAR);
    return saved ? JSON.parse(saved) : INITIAL_CALENDAR_LECTURES;
  });

  const [activePeriod, setActivePeriod] = useState<AttendancePeriod>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_PERIOD);
    return (saved as AttendancePeriod) || 'ESC';
  });

  const [lastApiSync, setLastApiSync] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_KEYS.LAST_API_SYNC);
  });

  // LocalStorage persistence
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUBJECT_RECORDS, JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CALENDAR, JSON.stringify(calendar));
  }, [calendar]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_PERIOD, activePeriod);
  }, [activePeriod]);

  useEffect(() => {
    if (lastApiSync) {
      localStorage.setItem(STORAGE_KEYS.LAST_API_SYNC, lastApiSync);
    }
  }, [lastApiSync]);

  // Helper: Build PeriodRecord object
  const buildPeriodRecord = (total: number, present: number): PeriodRecord => {
    const absent = Math.max(0, total - present);
    const percentage = total > 0 ? Number(((present / total) * 100).toFixed(2)) : null;
    return { total, present, absent, percentage };
  };

  // Getters
  const getSubjectRecord = (subjectId: string, type: SubjectType): SubjectAttendanceRecord => {
    const found = records.find(r => r.subjectId === subjectId && r.type === type);
    if (found) return found;
    return {
      subjectId,
      type,
      iae1: buildPeriodRecord(0, 0),
      iae2: buildPeriodRecord(0, 0),
      postIae2: buildPeriodRecord(0, 0),
    };
  };

  const getIAE1Record = (subjectId: string, type: SubjectType): PeriodRecord => {
    const rec = getSubjectRecord(subjectId, type);
    return buildPeriodRecord(rec.iae1.total, rec.iae1.present);
  };

  const getIAE2Record = (subjectId: string, type: SubjectType): PeriodRecord => {
    const rec = getSubjectRecord(subjectId, type);
    let timetablePresent = 0;
    let timetableTotal = 0;
    calendar.forEach(l => {
      const isIAE2 = l.period === 'IAE-2' || (l.date > settings.dates.iae1EndDate && l.date <= settings.dates.iae2ExamDate);
      if (isIAE2 && l.subjectId === subjectId && l.type === type) {
        if (l.status === 'Attended') {
          timetablePresent++;
          timetableTotal++;
        } else if (l.status === 'Missed') {
          timetableTotal++;
        }
      }
    });
    return buildPeriodRecord(
      (rec.iae2?.total || 0) + timetableTotal,
      (rec.iae2?.present || 0) + timetablePresent
    );
  };

  const getESCRecord = (subjectId: string, type: SubjectType): PeriodRecord => {
    const iae1 = getIAE1Record(subjectId, type);
    const iae2 = getIAE2Record(subjectId, type);
    
    const escTotal = iae1.total + iae2.total;
    const escPresent = iae1.present + iae2.present;
    return buildPeriodRecord(escTotal, escPresent);
  };

  const getPeriodRecord = (subjectId: string, type: SubjectType, period: AttendancePeriod): PeriodRecord => {
    if (period === 'IAE-1') return getIAE1Record(subjectId, type);
    if (period === 'IAE-2') return getIAE2Record(subjectId, type);
    return getESCRecord(subjectId, type);
  };

  // Period Summary (Aggregated across subjects)
  const getPeriodSummary = (period: AttendancePeriod, type: SubjectType): PeriodSummary => {
    let totalSum = 0;
    let presentSum = 0;

    subjects.forEach(sub => {
      const rec = getPeriodRecord(sub.id, type, period);
      totalSum += rec.total;
      presentSum += rec.present;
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

  // Main Action: Update Independent Attendance Record (IAE-1, IAE-2, or Post-IAE-2)
  const updatePeriodAttendance = (
    subjectId: string,
    type: SubjectType,
    period: 'IAE-1' | 'IAE-2' | 'Post-IAE-2',
    newTotal: number,
    newPresent: number,
    source: UpdateSource,
    note?: string
  ): { success: boolean; error?: string } => {
    // 1. Validation: Non-negative and Present <= Total
    if (newTotal < 0 || newPresent < 0) {
      return { success: false, error: 'Total and Present lectures cannot be negative.' };
    }
    if (newPresent > newTotal) {
      return { success: false, error: 'Present lectures cannot exceed Total lectures.' };
    }

    let oldTotal = 0;
    let oldPresent = 0;

    setRecords(prev => {
      const idx = prev.findIndex(r => r.subjectId === subjectId && r.type === type);
      const existing = idx >= 0 ? prev[idx] : getSubjectRecord(subjectId, type);

      if (period === 'IAE-1') {
        oldTotal = existing.iae1.total;
        oldPresent = existing.iae1.present;
        
        const updatedRecord: SubjectAttendanceRecord = {
          ...existing,
          iae1: buildPeriodRecord(newTotal, newPresent),
        };

        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = updatedRecord;
          return copy;
        }
        return [...prev, updatedRecord];
      } else if (period === 'IAE-2') {
        oldTotal = existing.iae2.total;
        oldPresent = existing.iae2.present;

        let timetablePresent = 0;
        let timetableTotal = 0;
        calendar.forEach(l => {
          const isIAE2 = l.period === 'IAE-2' || (l.date > settings.dates.iae1EndDate && l.date <= settings.dates.iae2ExamDate);
          if (isIAE2 && l.subjectId === subjectId && l.type === type) {
            if (l.status === 'Attended') {
              timetablePresent++;
              timetableTotal++;
            } else if (l.status === 'Missed') {
              timetableTotal++;
            }
          }
        });

        const manualTotal = Math.max(0, newTotal - timetableTotal);
        const manualPresent = Math.min(manualTotal, Math.max(0, newPresent - timetablePresent));

        const updatedRecord: SubjectAttendanceRecord = {
          ...existing,
          iae2: buildPeriodRecord(manualTotal, manualPresent),
        };

        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = updatedRecord;
          return copy;
        }
        return [...prev, updatedRecord];
      }

      return prev;
    });

    const historyEntry: AttendanceHistoryEntry = {
      id: `hist-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      subjectId,
      type,
      date: new Date().toISOString().split('T')[0],
      source,
      periodUpdated: period,
      oldTotal,
      oldPresent,
      newTotal,
      newPresent,
      calculatedEscTotal: newTotal,
      calculatedEscPresent: newPresent,
      calculatedEscPercentage: newTotal > 0 ? Number(((newPresent / newTotal) * 100).toFixed(2)) : null,
      note: note || `Updated ${period} record`,
    };

    setHistory(prev => [historyEntry, ...prev]);

    return { success: true };
  };

  const saveMultipleAttendance = (
    period: 'IAE-1' | 'IAE-2',
    editValues: Record<string, { total: number; present: number }>
  ): { success: boolean; error?: string } => {
    for (const key in editValues) {
      const { total, present } = editValues[key];
      if (total < 0 || present < 0) {
        return { success: false, error: 'Total and Present lectures cannot be negative.' };
      }
      if (present > total) {
        return { success: false, error: 'Present lectures cannot exceed Total lectures.' };
      }
    }

    setRecords(prev => {
      const copy = [...prev];
      for (const key in editValues) {
        const [subjectId, typeStr] = key.split('-');
        const type = typeStr as SubjectType;
        const { total, present } = editValues[key];

        const idx = copy.findIndex(r => r.subjectId === subjectId && r.type === type);
        const existing = idx >= 0 ? copy[idx] : getSubjectRecord(subjectId, type);

        let updatedRecord: SubjectAttendanceRecord;

        if (period === 'IAE-1') {
          updatedRecord = {
            ...existing,
            iae1: buildPeriodRecord(total, present),
          };
        } else {
          let timetablePresent = 0;
          let timetableTotal = 0;
          calendar.forEach(l => {
            const isIAE2 = l.period === 'IAE-2' || (l.date > settings.dates.iae1EndDate && l.date <= settings.dates.iae2ExamDate);
            if (isIAE2 && l.subjectId === subjectId && l.type === type) {
              if (l.status === 'Attended') {
                timetablePresent++;
                timetableTotal++;
              } else if (l.status === 'Missed') {
                timetableTotal++;
              }
            }
          });

          const manualTotal = Math.max(0, total - timetableTotal);
          const manualPresent = Math.min(manualTotal, Math.max(0, present - timetablePresent));

          updatedRecord = {
            ...existing,
            iae2: buildPeriodRecord(manualTotal, manualPresent),
          };
        }

        if (idx >= 0) {
          copy[idx] = updatedRecord;
        } else {
          copy.push(updatedRecord);
        }
      }
      return copy;
    });

    return { success: true };
  };

  const saveCalendarForDate = (dateStr: string, dayLectures: CalendarLecture[]) => {
    setCalendar(prev => {
      const rest = prev.filter(l => l.date !== dateStr);
      return [...rest, ...dayLectures];
    });
  };

  const updateSettings = (newSettings: SettingsConfig) => {
    setSettings(newSettings);
  };

  const addCalendarLecture = (lecture: Omit<CalendarLecture, 'id'>) => {
    const newLecture: CalendarLecture = {
      ...lecture,
      id: `lec-${Date.now()}`,
    };
    setCalendar(prev => [newLecture, ...prev]);
  };

  const updateCalendarLectureStatus = (id: string, status: 'Attended' | 'Missed' | 'Upcoming') => {
    setCalendar(prev => prev.map(l => l.id === id ? { ...l, status } : l));
  };

  const deleteCalendarLecture = (id: string) => {
    setCalendar(prev => prev.filter(l => l.id !== id));
  };

  // Risk Status Calculator
  const getRiskStatus = (subjectId: string, type: SubjectType, period: AttendancePeriod): RiskStatus => {
    const rec = getPeriodRecord(subjectId, type, period);
    const requiredPct = type === 'Theory' ? settings.requirements.theory : settings.requirements.practical;

    if (rec.percentage === null) {
      return {
        status: 'SAFE',
        percentage: null,
        requiredPercentage: requiredPct,
        classesToAttend: 0,
        safeAbsences: 0,
      };
    }

    let status: 'CRITICAL' | 'AT_RISK' | 'SAFE' = 'SAFE';
    if (rec.percentage < requiredPct) {
      status = 'CRITICAL';
    } else if (rec.percentage < requiredPct + 5) {
      status = 'AT_RISK';
    }

    // Classes needed calculation: (present + X) / (total + X) >= target / 100
    let classesToAttend = 0;
    if (rec.percentage < requiredPct) {
      const numerator = (requiredPct * rec.total) - (100 * rec.present);
      const denominator = 100 - requiredPct;
      classesToAttend = Math.ceil(numerator / denominator);
      if (classesToAttend < 0) classesToAttend = 0;
    }

    // Safe absences calculation: present / (total + Y) >= target / 100
    let safeAbsences = 0;
    if (rec.percentage >= requiredPct) {
      const numerator = (100 * rec.present) - (requiredPct * rec.total);
      safeAbsences = Math.floor(numerator / requiredPct);
      if (safeAbsences < 0) safeAbsences = 0;
    }

    return {
      status,
      percentage: rec.percentage,
      requiredPercentage: requiredPct,
      classesToAttend,
      safeAbsences,
    };
  };

  // Subject Comparison Matrix
  const getSubjectComparisons = (): SubjectComparison[] => {
    const result: SubjectComparison[] = [];

    subjects.forEach(sub => {
      ['Theory', 'Practical'].forEach(t => {
        const type = t as SubjectType;
        const subRec = getSubjectRecord(sub.id, type);

        // Only include if at least IAE-1 or IAE-2 has total > 0
        if (subRec.iae1.total > 0 || subRec.iae2.total > 0) {
          const iae1 = getIAE1Record(sub.id, type);
          const iae2 = getIAE2Record(sub.id, type);
          const esc = getESCRecord(sub.id, type);

          let trend: 'IMPROVED' | 'DECLINED' | 'NEUTRAL' = 'NEUTRAL';
          if (iae2.percentage !== null && iae1.percentage !== null) {
            if (iae2.percentage > iae1.percentage + 0.5) trend = 'IMPROVED';
            else if (iae2.percentage < iae1.percentage - 0.5) trend = 'DECLINED';
          }

          result.push({
            subjectId: sub.id,
            subjectName: `${sub.name} (${type})`,
            type,
            iae1Percentage: iae1.percentage,
            iae1Ratio: `${iae1.present} / ${iae1.total}`,
            iae2Percentage: iae2.percentage,
            iae2Ratio: iae2.total > 0 ? `${iae2.present} / ${iae2.total}` : '0 / 0',
            escPercentage: esc.percentage,
            escRatio: `${esc.present} / ${esc.total}`,
            trend,
          });
        }
      });
    });

    return result;
  };

  // Calculator Helper 1: Consecutive Classes Needed
  const calculateConsecutiveClassesNeeded = (currentPresent: number, currentTotal: number, targetPct: number) => {
    const currentPct = currentTotal > 0 ? (currentPresent / currentTotal) * 100 : 0;
    if (currentPct >= targetPct) {
      return {
        classesNeeded: 0,
        projectedPresent: currentPresent,
        projectedTotal: currentTotal,
        projectedPercentage: Number(currentPct.toFixed(2)),
      };
    }

    const numerator = (targetPct * currentTotal) - (100 * currentPresent);
    const denominator = 100 - targetPct;
    let classesNeeded = Math.ceil(numerator / denominator);
    if (classesNeeded < 0) classesNeeded = 0;

    const projectedPresent = currentPresent + classesNeeded;
    const projectedTotal = currentTotal + classesNeeded;
    const projectedPercentage = Number(((projectedPresent / projectedTotal) * 100).toFixed(2));

    return {
      classesNeeded,
      projectedPresent,
      projectedTotal,
      projectedPercentage,
    };
  };

  // Calculator Helper 2: Max Safe Absences
  const calculateMaxSafeAbsences = (currentPresent: number, currentTotal: number, targetPct: number) => {
    const currentPct = currentTotal > 0 ? (currentPresent / currentTotal) * 100 : 0;
    if (currentPct < targetPct) {
      return {
        safeAbsences: 0,
        projectedPresent: currentPresent,
        projectedTotal: currentTotal,
        projectedPercentage: Number(currentPct.toFixed(2)),
      };
    }

    const numerator = (100 * currentPresent) - (targetPct * currentTotal);
    let safeAbsences = Math.floor(numerator / targetPct);
    if (safeAbsences < 0) safeAbsences = 0;

    const projectedTotal = currentTotal + safeAbsences;
    const projectedPercentage = projectedTotal > 0 ? Number(((currentPresent / projectedTotal) * 100).toFixed(2)) : 0;

    return {
      safeAbsences,
      projectedPresent: currentPresent,
      projectedTotal,
      projectedPercentage,
    };
  };

  // Calculator Helper 3: Days-Off / Date-Range Simulation
  const calculateDaysOffImpact = (
    startDate: string,
    endDate: string,
    selectedSubjectId?: string,
    selectedType?: SubjectType,
    periodView: AttendancePeriod = 'ESC'
  ) => {
    // Query calendar entries between startDate and endDate
    const matchingLectures = calendar.filter(
      lec => lec.date >= startDate && lec.date <= endDate
    );

    const totalClassesScheduled = matchingLectures.length;
    let theoryCount = 0;
    let practicalCount = 0;

    matchingLectures.forEach(l => {
      if (l.type === 'Theory') theoryCount++;
      else practicalCount++;
    });

    // Calculate impact per subject
    const affectedSubjects: Array<{
      subjectId: string;
      subjectName: string;
      type: SubjectType;
      classesMissed: number;
      currentPresent: number;
      currentTotal: number;
      currentPercentage: number | null;
      projectedPresent: number;
      projectedTotal: number;
      projectedPercentage: number | null;
      isBelowTarget: boolean;
    }> = [];

    subjects.forEach(sub => {
      ['Theory', 'Practical'].forEach(t => {
        const type = t as SubjectType;

        if ((!selectedSubjectId || selectedSubjectId === sub.id) && (!selectedType || selectedType === type)) {
          const classesMissed = matchingLectures.filter(l => l.subjectId === sub.id && l.type === type).length;
          const currentRec = getPeriodRecord(sub.id, type, periodView);
          const reqPct = type === 'Theory' ? settings.requirements.theory : settings.requirements.practical;

          const projectedPresent = currentRec.present; // Missing all scheduled classes
          const projectedTotal = currentRec.total + classesMissed;
          const projectedPercentage = projectedTotal > 0 ? Number(((projectedPresent / projectedTotal) * 100).toFixed(2)) : null;

          const isBelowTarget = projectedPercentage !== null && projectedPercentage < reqPct;

          affectedSubjects.push({
            subjectId: sub.id,
            subjectName: sub.name,
            type,
            classesMissed,
            currentPresent: currentRec.present,
            currentTotal: currentRec.total,
            currentPercentage: currentRec.percentage,
            projectedPresent,
            projectedTotal,
            projectedPercentage,
            isBelowTarget,
          });
        }
      });
    });

    return {
      totalClassesScheduled,
      theoryCount,
      practicalCount,
      affectedSubjects,
    };
  };

  // Sync API Portal Payload
  const syncFromApi = async () => {
    const apiProvider = getAttendanceApiProvider();
    const logs: string[] = [];
    let updatedCount = 0;

    try {
      const apiRecords = await apiProvider.fetchAttendance();

      apiRecords.forEach(item => {
        const matchedSub = subjects.find(
          s => s.id === item.subjectId || s.name.toLowerCase().trim() === item.subjectId.toLowerCase().trim()
        );

        if (matchedSub) {
          // Sync logic can be adjusted later if needed, since API now needs to push to Timetable instead of records directly.
          // Skipping API sync to records for IAE-2 to maintain single source of truth.
        }
      });

      const now = new Date();
      const formattedDate = now.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) +
        ', ' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      setLastApiSync(formattedDate);

    } catch (err: any) {
      logs.push(`API Sync Error: ${err.message}`);
    }

    return { updatedCount, logs };
  };

  const resetToDefaults = () => {
    setRecords(INITIAL_SUBJECT_RECORDS);
    setSettings(INITIAL_SETTINGS);
    setHistory(INITIAL_HISTORY);
    setCalendar(INITIAL_CALENDAR_LECTURES);
    setActivePeriod('ESC');
    setLastApiSync(null);
    localStorage.clear();
  };

  return (
    <AttendanceContext.Provider
      value={{
        subjects,
        records,
        settings,
        history,
        calendar,
        activePeriod,
        lastApiSync,
        setActivePeriod,
        getIAE1Record,
        getIAE2Record,
        getESCRecord,
        getPeriodRecord,
        getPeriodSummary,
        updatePeriodAttendance,
        saveMultipleAttendance,
        saveCalendarForDate,
        updateSettings,
        addCalendarLecture,
        updateCalendarLectureStatus,
        deleteCalendarLecture,
        getRiskStatus,
        getSubjectComparisons,
        calculateConsecutiveClassesNeeded,
        calculateMaxSafeAbsences,
        calculateDaysOffImpact,
        syncFromApi,
        resetToDefaults,
      }}
    >
      {children}
    </AttendanceContext.Provider>
  );
};

export const useAttendance = () => {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error('useAttendance must be used within an AttendanceProvider');
  }
  return context;
};
