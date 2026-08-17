import React from 'react';

interface NavbarProps {
  activeTabTitle: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTabTitle,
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
