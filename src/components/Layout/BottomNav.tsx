import React from 'react';
import type { ActiveTab } from './Sidebar';
import {
  ClipboardList,
  CalendarDays,
  Calculator,
  Settings,
} from 'lucide-react';

interface BottomNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const primaryItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'attendance', label: 'Attendance', icon: <ClipboardList className="w-5 h-5" /> },
    { id: 'calendar', label: 'Timetable', icon: <CalendarDays className="w-5 h-5" /> },
    { id: 'whatif', label: 'Calculator', icon: <Calculator className="w-5 h-5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-black text-white border-t border-neutral-800 safe-area-bottom shadow-2xl">
      <div className="grid grid-cols-4 h-16 items-center max-w-md mx-auto px-2">
        {primaryItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`touch-target flex flex-col items-center justify-center gap-1 transition-colors ${
                isActive ? 'text-white font-bold' : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <div className={`p-1 rounded-lg ${isActive ? 'bg-neutral-800 text-white' : ''}`}>
                {item.icon}
              </div>
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
