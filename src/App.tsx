import React, { useState } from 'react';
import { AttendanceProvider } from './context/AttendanceContext';
import { Sidebar } from './components/Layout/Sidebar';
import type { ActiveTab } from './components/Layout/Sidebar';
import { BottomNav } from './components/Layout/BottomNav';
import { Navbar } from './components/Layout/Navbar';
import { UpdateAttendanceModal } from './components/UpdateAttendanceModal';

import { DashboardView } from './views/DashboardView';
import { AttendanceView } from './views/AttendanceView';
import { ComparisonView } from './views/ComparisonView';
import { SubjectsView } from './views/SubjectsView';
import { CalendarView } from './views/CalendarView';
import { RiskCenterView } from './views/RiskCenterView';
import { WhatIfView } from './views/WhatIfView';
import { HistoryView } from './views/HistoryView';
import { ApiSyncView } from './views/ApiSyncView';
import { SettingsView } from './views/SettingsView';
import type { SubjectType } from './types/attendance';

const TAB_TITLES: Record<ActiveTab, string> = {
  dashboard: 'Dashboard',
  attendance: 'Attendance',
  comparison: 'IAE-1 vs IAE-2 vs ESC',
  subjects: 'Subjects',
  calendar: 'Calendar Agenda',
  risk: 'Risk Center',
  whatif: 'Attendance Calculator',
  history: 'Attendance History',
  api: 'College API Sync',
  settings: 'Settings & Dates',
};

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Modal State
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | undefined>(undefined);
  const [selectedType, setSelectedType] = useState<SubjectType>('Theory');

  const handleOpenUpdateModal = (subjectId?: string, type: SubjectType = 'Theory') => {
    setSelectedSubjectId(subjectId);
    setSelectedType(type);
    setIsUpdateModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F3] text-neutral-900 font-sans antialiased">
      {/* Centered Large Application Container */}
      <div className="app-container max-w-[1440px] w-full mx-auto min-h-screen lg:min-h-[calc(100vh-2rem)] lg:my-4 rounded-none lg:rounded-3xl flex relative overflow-hidden bg-white border-0 lg:border border-neutral-200 lg:shadow-xl">
        {/* Desktop Sidebar (>=1024px) */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Main Content Workspace */}
        <div className="flex-1 lg:pl-20 flex flex-col min-w-0 bg-white">
          {/* Top Navbar */}
          <Navbar
            activeTabTitle={TAB_TITLES[activeTab]}
            onOpenUpdateModal={() => handleOpenUpdateModal()}
          />

          {/* Page Content Container with Mobile Bottom Content Padding (pb-28 lg:pb-6) */}
          <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto pb-28 lg:pb-6">
            {activeTab === 'dashboard' && <DashboardView onOpenUpdateModal={handleOpenUpdateModal} />}
            {activeTab === 'attendance' && <AttendanceView onOpenUpdateModal={handleOpenUpdateModal} />}
            {activeTab === 'comparison' && <ComparisonView />}
            {activeTab === 'subjects' && <SubjectsView onOpenUpdateModal={handleOpenUpdateModal} />}
            {activeTab === 'calendar' && <CalendarView />}
            {activeTab === 'risk' && <RiskCenterView onOpenUpdateModal={handleOpenUpdateModal} />}
            {activeTab === 'whatif' && <WhatIfView />}
            {activeTab === 'history' && <HistoryView />}
            {activeTab === 'api' && <ApiSyncView />}
            {activeTab === 'settings' && <SettingsView />}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (<1024px) */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Cumulative Attendance Update Modal */}
      <UpdateAttendanceModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        defaultSubjectId={selectedSubjectId}
        defaultType={selectedType}
      />
    </div>
  );
};

export default function App() {
  return (
    <AttendanceProvider>
      <AppContent />
    </AttendanceProvider>
  );
}
