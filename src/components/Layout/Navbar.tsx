import React from 'react';
import { Plus, Bell, Search } from 'lucide-react';

interface NavbarProps {
  activeTabTitle: string;
  onOpenUpdateModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTabTitle,
  onOpenUpdateModal,
}) => {
  return (
    <header className="h-16 px-4 sm:px-6 md:px-8 border-b border-neutral-200 bg-white flex items-center justify-between sticky top-0 z-30">
      {/* Title & Mobile Brand */}
      <div className="flex items-center gap-3">
        {/* Mobile Brand Badge (<1024px) */}
        <div className="lg:hidden w-8 h-8 rounded-xl bg-black text-white font-black text-xs flex items-center justify-center tracking-tighter">
          AT
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-neutral-900 tracking-tight leading-none">
            {activeTabTitle}
          </h2>
          <span className="text-[10px] text-neutral-500 hidden sm:inline-block">Viewing period status</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Primary Action Button */}
        <button
          onClick={onOpenUpdateModal}
          className="touch-target flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-black text-white text-xs font-semibold hover:bg-neutral-800 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Update Attendance</span>
          <span className="sm:hidden text-xs">Update</span>
        </button>

        <div className="h-4 w-px bg-neutral-200 hidden sm:block" />

        {/* Search & Notifications (Desktop) */}
        <div className="hidden sm:flex items-center gap-1">
          <button className="touch-target p-2 text-neutral-500 hover:text-black hover:bg-neutral-100 rounded-lg transition-colors">
            <Search className="w-4 h-4" />
          </button>
          <button className="touch-target p-2 text-neutral-500 hover:text-black hover:bg-neutral-100 rounded-lg transition-colors relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-black" />
          </button>
        </div>

        {/* User Profile Avatar */}
        <div className="flex items-center gap-2 pl-1 sm:pl-2 border-l border-neutral-100">
          <div className="w-8 h-8 rounded-full bg-neutral-900 text-white font-bold text-xs flex items-center justify-center">
            GS
          </div>
          <span className="text-xs font-semibold text-neutral-800 hidden md:inline-block">
            Gurubachan
          </span>
        </div>
      </div>
    </header>
  );
};
