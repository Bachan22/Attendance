import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  GraduationCap,
  CalendarDays,
  ShieldAlert,
  Calculator,
  History,
  RefreshCw,
  Settings,
  GitCompare,
  User,
} from 'lucide-react';

export type ActiveTab =
  | 'dashboard'
  | 'attendance'
  | 'subjects'
  | 'comparison'
  | 'calendar'
  | 'risk'
  | 'whatif'
  | 'history'
  | 'api'
  | 'settings';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'attendance', label: 'Attendance', icon: <ClipboardList className="w-5 h-5" /> },
    { id: 'comparison', label: 'IAE-1 vs IAE-2 vs ESC', icon: <GitCompare className="w-5 h-5" /> },
    { id: 'subjects', label: 'Subjects', icon: <GraduationCap className="w-5 h-5" /> },
    { id: 'calendar', label: 'Calendar', icon: <CalendarDays className="w-5 h-5" /> },
    { id: 'risk', label: 'Risk Center', icon: <ShieldAlert className="w-5 h-5" /> },
    { id: 'whatif', label: 'What-If Calculator', icon: <Calculator className="w-5 h-5" /> },
    { id: 'history', label: 'History', icon: <History className="w-5 h-5" /> },
    { id: 'api', label: 'API Sync', icon: <RefreshCw className="w-5 h-5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <aside
      className="hidden lg:flex fixed top-0 left-0 z-40 h-full w-20 bg-black text-white flex-col items-center justify-between py-6 rounded-r-3xl transition-all duration-200"
    >
      {/* Top Logo */}
      <div className="flex flex-col items-center gap-4">
        <div className="w-11 h-11 rounded-2xl bg-white text-black font-black text-xl flex items-center justify-center tracking-tighter shadow-sm">
          AT
        </div>
      </div>

      {/* Vertically Stacked Navigation Icons */}
      <nav className="flex-1 my-6 flex flex-col items-center gap-2 overflow-y-auto no-scrollbar w-full px-3">
        {menuItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <div key={item.id} className="relative group w-full flex justify-center">
              <button
                onClick={() => setActiveTab(item.id)}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-150 ${
                  isActive
                    ? 'bg-neutral-800 text-white font-bold shadow-xs'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                }`}
              >
                {item.icon}
              </button>
              {/* Desktop Hover Tooltip */}
              <div className="tooltip-sidebar">
                {item.label}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom Profile / Settings Icons */}
      <div className="flex flex-col items-center gap-2 pt-4 border-t border-neutral-800 w-full px-3">
        <div className="relative group w-full flex justify-center">
          <button
            onClick={() => setActiveTab('settings')}
            className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white flex items-center justify-center transition-colors"
          >
            <User className="w-4 h-4" />
          </button>
          <div className="tooltip-sidebar">Gurubachan Singh</div>
        </div>
      </div>
    </aside>
  );
};
