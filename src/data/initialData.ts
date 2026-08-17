import type { Subject, SubjectAttendanceRecord, SettingsConfig, CalendarLecture, AttendanceHistoryEntry } from '../types/attendance';

export const INITIAL_SUBJECTS: Subject[] = [
  { id: 'tcs', name: 'Theoretical Computer Science', code: 'CSC501' },
  { id: 'sc', name: 'Soft Computing', code: 'CSC502' },
  { id: 'aiml', name: 'Artificial Intelligence and Machine Learning', code: 'CSC503' },
  { id: 'css', name: 'Cryptography and System Security', code: 'CSC504' },
  { id: 'aaid', name: 'Advanced Analytics & Interactive Design', code: 'CSC505' },
  { id: 'eep', name: 'Employability Enhancement Program-IV (Web Technology Lab)', code: 'CSL506' },
];

// Initial Subject Attendance Records with IAE-1 Baseline & IAE-2 starting at 0/0
export const INITIAL_SUBJECT_RECORDS: SubjectAttendanceRecord[] = [
  // Theory Subjects
  {
    subjectId: 'tcs',
    type: 'Theory',
    iae1: { total: 20, present: 18, absent: 2, percentage: 90.0 },
    iae2: { total: 0, present: 0, absent: 0, percentage: null },
    postIae2: { total: 0, present: 0, absent: 0, percentage: null },
  },
  {
    subjectId: 'sc',
    type: 'Theory',
    iae1: { total: 14, present: 13, absent: 1, percentage: 92.86 },
    iae2: { total: 0, present: 0, absent: 0, percentage: null },
    postIae2: { total: 0, present: 0, absent: 0, percentage: null },
  },
  {
    subjectId: 'aiml',
    type: 'Theory',
    iae1: { total: 20, present: 16, absent: 4, percentage: 80.0 },
    iae2: { total: 0, present: 0, absent: 0, percentage: null },
    postIae2: { total: 0, present: 0, absent: 0, percentage: null },
  },
  {
    subjectId: 'css',
    type: 'Theory',
    iae1: { total: 5, present: 4, absent: 1, percentage: 80.0 },
    iae2: { total: 0, present: 0, absent: 0, percentage: null },
    postIae2: { total: 0, present: 0, absent: 0, percentage: null },
  },
  {
    subjectId: 'aaid',
    type: 'Theory',
    iae1: { total: 15, present: 15, absent: 0, percentage: 100.0 },
    iae2: { total: 0, present: 0, absent: 0, percentage: null },
    postIae2: { total: 0, present: 0, absent: 0, percentage: null },
  },

  // Practical Subjects
  {
    subjectId: 'aaid',
    type: 'Practical',
    iae1: { total: 4, present: 4, absent: 0, percentage: 100.0 },
    iae2: { total: 0, present: 0, absent: 0, percentage: null },
    postIae2: { total: 0, present: 0, absent: 0, percentage: null },
  },
  {
    subjectId: 'aiml',
    type: 'Practical',
    iae1: { total: 10, present: 8, absent: 2, percentage: 80.0 },
    iae2: { total: 0, present: 0, absent: 0, percentage: null },
    postIae2: { total: 0, present: 0, absent: 0, percentage: null },
  },
  {
    subjectId: 'eep',
    type: 'Practical',
    iae1: { total: 10, present: 8, absent: 2, percentage: 80.0 },
    iae2: { total: 0, present: 0, absent: 0, percentage: null },
    postIae2: { total: 0, present: 0, absent: 0, percentage: null },
  },
  {
    subjectId: 'sc',
    type: 'Practical',
    iae1: { total: 14, present: 10, absent: 4, percentage: 71.43 },
    iae2: { total: 0, present: 0, absent: 0, percentage: null },
    postIae2: { total: 0, present: 0, absent: 0, percentage: null },
  },
  {
    subjectId: 'tcs',
    type: 'Practical',
    iae1: { total: 4, present: 2, absent: 2, percentage: 50.0 },
    iae2: { total: 0, present: 0, absent: 0, percentage: null },
    postIae2: { total: 0, present: 0, absent: 0, percentage: null },
  },
];

export const INITIAL_SETTINGS: SettingsConfig = {
  dates: {
    iae1EndDate: '2026-08-06',
    iae2StartDate: '2026-08-07',
    iae2ExamDate: '2026-10-02',
    escExamDate: '2026-11-20',
  },
  requirements: {
    theory: 75,
    practical: 75,
  },
};

export const INITIAL_HISTORY: AttendanceHistoryEntry[] = [
  {
    id: 'hist-init-1',
    subjectId: 'tcs',
    type: 'Theory',
    date: '2026-08-06',
    source: 'Manual',
    periodUpdated: 'IAE-1',
    oldTotal: 20,
    oldPresent: 18,
    newTotal: 20,
    newPresent: 18,
    calculatedEscTotal: 20,
    calculatedEscPresent: 18,
    calculatedEscPercentage: 90.0,
    note: 'Initial IAE-1 Baseline Snapshot locked',
  },
];

export const INITIAL_CALENDAR_LECTURES: CalendarLecture[] = [
  { id: 'lec-1', date: '2026-08-04', subjectId: 'tcs', type: 'Theory', time: '09:00 AM', unit: 'Unit 1: Automata Theory', status: 'Attended', period: 'IAE-1' },
  { id: 'lec-2', date: '2026-08-05', subjectId: 'sc', type: 'Theory', time: '11:00 AM', unit: 'Unit 1: Fuzzy Logic', status: 'Attended', period: 'IAE-1' },
  { id: 'lec-3', date: '2026-08-06', subjectId: 'aiml', type: 'Theory', time: '02:00 PM', unit: 'Unit 2: Decision Trees', status: 'Missed', period: 'IAE-1' },
  { id: 'lec-4', date: '2026-08-07', subjectId: 'tcs', type: 'Theory', time: '09:00 AM', unit: 'Unit 3: Context Free Grammars', status: 'Attended', period: 'IAE-2' },
  { id: 'lec-5', date: '2026-08-10', subjectId: 'sc', type: 'Practical', time: '10:00 AM', unit: 'Lab 4: Neural Networks', status: 'Attended', period: 'IAE-2' },
  { id: 'lec-6', date: '2026-08-12', subjectId: 'aiml', type: 'Practical', time: '01:00 PM', unit: 'Lab 5: Model Optimization', status: 'Attended', period: 'IAE-2' },
  { id: 'lec-7', date: '2026-09-15', subjectId: 'css', type: 'Theory', time: '11:00 AM', unit: 'Unit 3: AES & RSA Encryption', status: 'Upcoming', period: 'IAE-2' },
  { id: 'lec-8', date: '2026-09-16', subjectId: 'aaid', type: 'Theory', time: '03:00 PM', unit: 'Unit 4: Dashboard Visualization', status: 'Upcoming', period: 'IAE-2' },
  { id: 'lec-9', date: '2026-09-17', subjectId: 'tcs', type: 'Theory', time: '10:00 AM', unit: 'Unit 4: Turing Machines', status: 'Upcoming', period: 'IAE-2' },
];
