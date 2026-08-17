import type { SubjectAttendanceRecord } from '../types/attendance';

export interface IAttendanceApiProvider {
  fetchAttendance(): Promise<SubjectAttendanceRecord[]>;
}

// Mock API Provider for testing/development
export class MockAttendanceProvider implements IAttendanceApiProvider {
  async fetchAttendance(): Promise<SubjectAttendanceRecord[]> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 600));

    return [
      {
        subjectId: 'tcs',
        type: 'Theory',
        iae1: { total: 20, present: 18, absent: 2, percentage: 90.0 },
        iae2: { total: 8, present: 7, absent: 1, percentage: 87.5 },
        postIae2: { total: 0, present: 0, absent: 0, percentage: null },
      },
      {
        subjectId: 'sc',
        type: 'Theory',
        iae1: { total: 14, present: 13, absent: 1, percentage: 92.86 },
        iae2: { total: 4, present: 4, absent: 0, percentage: 100.0 },
        postIae2: { total: 0, present: 0, absent: 0, percentage: null },
      },
      {
        subjectId: 'aiml',
        type: 'Theory',
        iae1: { total: 20, present: 16, absent: 4, percentage: 80.0 },
        iae2: { total: 5, present: 4, absent: 1, percentage: 80.0 },
        postIae2: { total: 0, present: 0, absent: 0, percentage: null },
      },
      {
        subjectId: 'tcs',
        type: 'Practical',
        iae1: { total: 4, present: 2, absent: 2, percentage: 50.0 },
        iae2: { total: 6, present: 5, absent: 1, percentage: 83.33 },
        postIae2: { total: 0, present: 0, absent: 0, percentage: null },
      },
    ];
  }
}

// Real College Portal API Provider consuming environment variable configuration safely
export class CollegeAttendanceProvider implements IAttendanceApiProvider {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || (import.meta.env.VITE_API_BASE_URL as string) || 'https://api.college.edu/v1/attendance';
  }

  async fetchAttendance(): Promise<SubjectAttendanceRecord[]> {
    const apiKey = import.meta.env.VITE_ATTENDANCE_API_KEY as string | undefined;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (apiKey) {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }

    const response = await fetch(this.baseUrl, { headers });
    if (!response.ok) {
      throw new Error(`College API Sync failed with status ${response.status}`);
    }

    const data = await response.json();
    // Maps API response format to SubjectAttendanceRecord array
    return data.subjects || data;
  }
}

export const getAttendanceApiProvider = (): IAttendanceApiProvider => {
  const isProdApi = import.meta.env.VITE_USE_REAL_API === 'true';
  if (isProdApi) {
    return new CollegeAttendanceProvider();
  }
  return new MockAttendanceProvider();
};
