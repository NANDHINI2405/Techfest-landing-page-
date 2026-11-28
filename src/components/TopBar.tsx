import React from 'react';

interface TopBarProps {
  onNavigateSection: (sectionId: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onNavigateSection }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 border-b border-white/15 bg-[#071336]/88">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigateSection('orbit-zero')}
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-[#93c5fd] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60a5fa]"
        >
          Techfest IITB
        </button>

        {/* Zone 2: 4 single-line text links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#cbd5e1]">
          <button
            type="button"
            onClick={() => onNavigateSection('orbit-zero')}
            className="whitespace-nowrap shrink-0 hover:text-white hover:underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60a5fa]"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('propulsion-belt')}
            className="whitespace-nowrap shrink-0 hover:text-white hover:underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60a5fa]"
          >
            Arenas
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('singularity-lab')}
            className="whitespace-nowrap shrink-0 hover:text-white hover:underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60a5fa]"
          >
            Workshops
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('observatory')}
            className="whitespace-nowrap shrink-0 hover:text-white hover:underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60a5fa]"
          >
            Schedule
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigateSection('launch-gate')}
            className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#08163b] hover:bg-[#dbeafe] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Get Pass
          </button>
        </div>
      </div>
    </header>
  );
};
