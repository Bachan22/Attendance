import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { AttendanceProvider, useAttendance } from './AttendanceContext';
import type { CalendarLecture } from '../types/attendance';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <AttendanceProvider>{children}</AttendanceProvider>
);

describe('AttendanceContext Core Calculations and Workflows', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('verifies initial data loads correctly', () => {
    const { result } = renderHook(() => useAttendance(), { wrapper });
    expect(result.current.subjects.length).toBeGreaterThan(0);
    expect(result.current.activePeriod).toBe('ESC');
  });

  it('updates and retrieves IAE-1 baseline via saveMultipleAttendance', () => {
    const { result } = renderHook(() => useAttendance(), { wrapper });

    act(() => {
      result.current.saveMultipleAttendance('IAE-1', {
        'tcs-Theory': { total: 30, present: 25 },
        'sc-Theory': { total: 20, present: 15 }
      });
    });

    const tcsRec = result.current.getIAE1Record('tcs', 'Theory');
    expect(tcsRec.total).toBe(30);
    expect(tcsRec.present).toBe(25);

    const scRec = result.current.getIAE1Record('sc', 'Theory');
    expect(scRec.total).toBe(20);
    expect(scRec.present).toBe(15);
  });

  it('updates and retrieves IAE-2 baseline via saveMultipleAttendance', () => {
    const { result } = renderHook(() => useAttendance(), { wrapper });

    act(() => {
      result.current.saveMultipleAttendance('IAE-2', {
        'tcs-Theory': { total: 10, present: 8 },
        'sc-Theory': { total: 8, present: 6 }
      });
    });

    // Note: getIAE2Record combines manual baseline with timetable entries
    // TCS Theory has 1 initial timetable entry (lec-4, date: 2026-08-07, Attended)
    // When direct-saved total = 10 and present = 8, the combined total is exactly 10 and present is 8.
    const tcsRec = result.current.getIAE2Record('tcs', 'Theory');
    expect(tcsRec.total).toBe(10);
    expect(tcsRec.present).toBe(8);

    // SC Theory has no initial IAE-2 timetable entries, so it remains 8 manual / 6 present
    const scRec = result.current.getIAE2Record('sc', 'Theory');
    expect(scRec.total).toBe(8);
    expect(scRec.present).toBe(6);
  });

  it('calculates ESC as the sum of IAE-1 and IAE-2', () => {
    const { result } = renderHook(() => useAttendance(), { wrapper });

    // Set IAE-1 manual baseline
    act(() => {
      result.current.saveMultipleAttendance('IAE-1', {
        'tcs-Theory': { total: 30, present: 25 },
        'sc-Theory': { total: 20, present: 15 }
      });
    });

    // Set IAE-2 manual baseline
    act(() => {
      result.current.saveMultipleAttendance('IAE-2', {
        'tcs-Theory': { total: 10, present: 8 },
        'sc-Theory': { total: 8, present: 6 }
      });
    });

    // ESC = IAE-1 + IAE-2
    // TCS Theory: IAE-1 = 30/25, IAE-2 = 10/8. ESC = 40 total, 33 present
    const escTcs = result.current.getESCRecord('tcs', 'Theory');
    expect(escTcs.total).toBe(40);
    expect(escTcs.present).toBe(33);

    // SC Theory: IAE-1 = 20/15, IAE-2 = 8/6. ESC = 28 total, 21 present
    const escSc = result.current.getESCRecord('sc', 'Theory');
    expect(escSc.total).toBe(28);
    expect(escSc.present).toBe(21);
  });

  it('implements daily timetable date-wise additions, markings, and saving with persistence', () => {
    const { result } = renderHook(() => useAttendance(), { wrapper });

    // 17 August entries
    const testLectures17: CalendarLecture[] = [
      {
        id: 'lec-17-tcs',
        date: '2026-08-17',
        subjectId: 'tcs',
        type: 'Theory',
        time: '09:00 AM',
        unit: 'Scheduled Class',
        status: 'Attended',
        period: 'IAE-2',
      },
      {
        id: 'lec-17-sc',
        date: '2026-08-17',
        subjectId: 'sc',
        type: 'Theory',
        time: '10:00 AM',
        unit: 'Scheduled Class',
        status: 'Attended',
        period: 'IAE-2',
      }
    ];

    act(() => {
      result.current.saveCalendarForDate('2026-08-17', testLectures17);
    });

    // Verify 17 August lectures exist in the context
    let lectures17 = result.current.calendar.filter(l => l.date === '2026-08-17');
    expect(lectures17.length).toBe(2);
    expect(lectures17.find(l => l.subjectId === 'tcs')?.status).toBe('Attended');

    // 18 August entries
    const testLectures18: CalendarLecture[] = [
      {
        id: 'lec-18-tcs',
        date: '2026-08-18',
        subjectId: 'tcs',
        type: 'Theory',
        time: '09:00 AM',
        unit: 'Scheduled Class',
        status: 'Missed',
        period: 'IAE-2',
      },
      {
        id: 'lec-18-sc',
        date: '2026-08-18',
        subjectId: 'sc',
        type: 'Theory',
        time: '10:00 AM',
        unit: 'Scheduled Class',
        status: 'Missed',
        period: 'IAE-2',
      }
    ];

    act(() => {
      result.current.saveCalendarForDate('2026-08-18', testLectures18);
    });

    // Verify 18 August lectures exist in the context
    let lectures18 = result.current.calendar.filter(l => l.date === '2026-08-18');
    expect(lectures18.length).toBe(2);
    expect(lectures18.find(l => l.subjectId === 'tcs')?.status).toBe('Missed');

    // Verify 17 August data STILL remains in the context
    lectures17 = result.current.calendar.filter(l => l.date === '2026-08-17');
    expect(lectures17.length).toBe(2);
    expect(lectures17.find(l => l.subjectId === 'tcs')?.status).toBe('Attended');
  });

  it('verifies that calculator helper functions calculate correctly', () => {
    const { result } = renderHook(() => useAttendance(), { wrapper });

    // Test consecutive classes needed
    // TCS Theory current (from baseline) is 20 total, 18 present (90%). Target is 95%.
    // Numerator = (95 * 20) - (100 * 18) = 1900 - 1800 = 100
    // Denominator = 100 - 95 = 5
    // Classes needed = 100 / 5 = 20
    const needed = result.current.calculateConsecutiveClassesNeeded(18, 20, 95);
    expect(needed.classesNeeded).toBe(20);

    // Test max safe absences
    // Current is 20 total, 18 present (90%). Target is 75%.
    // Numerator = (100 * 18) - (75 * 20) = 1800 - 1500 = 300
    // Max safe absences = 300 / 75 = 4
    const safe = result.current.calculateMaxSafeAbsences(18, 20, 75);
    expect(safe.safeAbsences).toBe(4);
  });
});
