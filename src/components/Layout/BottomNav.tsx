import React, { useState, useEffect } from 'react';
import type { ActiveTab } from './Sidebar';
import {
  LayoutDashboard,
  ClipboardList,
  CalendarDays,
  Calculator,
  MoreHorizontal,
  ShieldAlert,
  GitCompare,
  History,
  RefreshCw,
  Settings,
  X,
} from 'lucide-react';

interface BottomNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  // Close More sheet on Escape key or back
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMoreOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const primaryItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Home', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'attendance', label: 'Attendance', icon: <ClipboardList className="w-5 h-5" /> },
    { id: 'calendar', label: 'Calendar', icon: <CalendarDays className="w-5 h-5" /> },
    { id: 'whatif', label: 'Calculator', icon: <Calculator className="w-5 h-5" /> },
  ];

  const moreItems: { id: ActiveTab; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'risk', label: 'Risk Center', icon: <ShieldAlert className="w-5 h-5" />, desc: 'Prioritized subject safety risks' },
    { id: 'comparison', label: 'Period Matrix', icon: <GitCompare className="w-5 h-5" />, desc: 'IAE-1 vs IAE-2 vs ESC analysis' },
    { id: 'history', label: 'History', icon: <History className="w-5 h-5" />, desc: 'Audit log of updates' },
    { id: 'api', label: 'API Sync', icon: <RefreshCw className="w-5 h-5" />, desc: 'College portal integration' },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" />, desc: 'Academic dates and target thresholds' },
  ];

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setIsMoreOpen(false);
  };

  return (
    <>
      {/* Mobile Fixed Bottom Navigation Bar (< 1024px) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-black text-white border-t border-neutral-800 safe-area-bottom shadow-2xl">
        <div className="grid grid-cols-5 h-16 items-center max-w-md mx-auto px-2">
          {primaryItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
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

          {/* More Tab Trigger */}
          <button
            onClick={() => setIsMoreOpen(true)}
            className={`touch-target flex flex-col items-center justify-center gap-1 transition-colors ${
              isMoreOpen || moreItems.some(m => m.id === activeTab)
                ? 'text-white font-bold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <div className={`p-1 rounded-lg ${isMoreOpen || moreItems.some(m => m.id === activeTab) ? 'bg-neutral-800 text-white' : ''}`}>
              <MoreHorizontal className="w-5 h-5" />
            </div>
            <span className="text-[10px] tracking-tight">More</span>
          </button>
        </div>
      </div>

      {/* Mobile More Slide-Up Sheet */}
      {isMoreOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs transition-opacity duration-200">
          {/* Backdrop click to close */}
          <div className="absolute inset-0" onClick={() => setIsMoreOpen(false)} />

          {/* Slide-Up Container */}
          <div className="relative w-full max-w-lg bg-white rounded-t-3xl p-6 border-t border-neutral-200 shadow-2xl safe-area-bottom space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
              <h3 className="text-base font-bold text-neutral-900 tracking-tight">More Modules</h3>
              <button
                onClick={() => setIsMoreOpen(false)}
                className="touch-target p-2 rounded-full text-neutral-400 hover:text-black hover:bg-neutral-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1">
              {moreItems.map(item => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center gap-3.5 p-3.5 rounded-2xl text-left border transition-all ${
                      isActive
                        ? 'bg-black text-white border-black font-semibold shadow-xs'
                        : 'bg-neutral-50 hover:bg-neutral-100 border-neutral-200 text-neutral-900'
                    }`}
                  >
                    <div className={`p-2 rounded-xl ${isActive ? 'bg-neutral-800 text-white' : 'bg-white text-neutral-900 border border-neutral-200'}`}>
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold">{item.label}</h4>
                      <p className={`text-[11px] ${isActive ? 'text-neutral-300' : 'text-neutral-500'}`}>{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
