export type AttendancePeriod = 'IAE-1' | 'IAE-2' | 'ESC';
export type SubjectType = 'Theory' | 'Practical';
export type UpdateSource = 'Manual' | 'API';

export interface Subject {
  id: string;
  name: string;
  code: string;
}

export interface PeriodRecord {
  total: number;
  present: number;
  absent: number;
  percentage: number | null; // null when total === 0 (displays as '--')
  lastUpdated?: string;
  source?: UpdateSource;
}

export interface AttendancePeriodRecord {
  id: string;
  subjectId: string;
  type: SubjectType;
  period: 'IAE-1' | 'IAE-2' | 'Post-IAE-2';
  total: number;
  present: number;
  lastUpdated: string;
  source: UpdateSource;
}

export interface SubjectAttendanceRecord {
  subjectId: string;
  type: SubjectType;
  iae1: PeriodRecord;
  iae2: PeriodRecord;
  postIae2: PeriodRecord;
}

export interface AttendanceHistoryEntry {
  id: string;
  subjectId: string;
  type: SubjectType;
  date: string;
  source: UpdateSource;
  periodUpdated: 'IAE-1' | 'IAE-2' | 'Post-IAE-2';
  oldTotal: number;
  oldPresent: number;
  newTotal: number;
  newPresent: number;
  calculatedEscTotal: number;
  calculatedEscPresent: number;
  calculatedEscPercentage: number | null;
  note?: string;
}

export interface CalendarLecture {
  id: string;
  date: string; // YYYY-MM-DD
  subjectId: string;
  type: SubjectType;
  time: string;
  unit: string;
  status: 'Attended' | 'Missed' | 'Upcoming';
  period: AttendancePeriod;
}

export interface AcademicDatesConfig {
  iae1EndDate: string; // e.g., '2026-08-06'
  iae2StartDate: string; // e.g., '2026-08-07'
  iae2ExamDate: string; // e.g., '2026-10-02'
  escExamDate: string; // e.g., '2026-11-20'
}

export interface TargetRequirementConfig {
  theory: number; // e.g., 75
  practical: number; // e.g., 75
}

export interface SettingsConfig {
  dates: AcademicDatesConfig;
  requirements: TargetRequirementConfig;
}

export interface RiskStatus {
  status: 'CRITICAL' | 'AT_RISK' | 'SAFE';
  percentage: number | null;
  requiredPercentage: number;
  classesToAttend: number; // Minimum consecutive classes to reach target
  safeAbsences: number; // Maximum future classes that can be missed
}

export interface SubjectComparison {
  subjectId: string;
  subjectName: string;
  type: SubjectType;
  iae1Percentage: number | null;
  iae1Ratio: string;
  iae2Percentage: number | null;
  iae2Ratio: string;
  escPercentage: number | null;
  escRatio: string;
  trend: 'IMPROVED' | 'DECLINED' | 'NEUTRAL';
}
