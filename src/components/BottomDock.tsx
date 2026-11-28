import React from 'react';
import { ChevronDown, ChevronUp, Compass, Rocket, RotateCcw, Volume2, VolumeX, Zap } from 'lucide-react';
import { COSMIC_SECTORS } from '../data/techfestData';

interface BottomDockProps {
  activeSectorIndex: number;
  dockCollapsed: boolean;
  astronautEnabled: boolean;
  warpBoost: boolean;
  audioEnabled: boolean;
  onToggleCollapse: () => void;
  onJumpSector: (sectorId: string) => void;
  onToggleAstronaut: () => void;
  onToggleWarp: () => void;
  onToggleAudio: () => void;
  onResetCamera: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  activeSectorIndex,
  dockCollapsed,
  astronautEnabled,
  warpBoost,
  audioEnabled,
  onToggleCollapse,
  onJumpSector,
  onToggleAstronaut,
  onToggleWarp,
  onToggleAudio,
  onResetCamera,
}) => {
  return (
    <div
      className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 flex flex-col items-center pointer-events-none"
      style={{ maxWidth: 'min(920px, 94vw)' }}
    >
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!dockCollapsed}
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#08163b]/92 px-3 py-1 text-[11px] font-medium text-[#cbd5e1] hover:text-white transition-colors whitespace-nowrap"
      >
        {dockCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        <span>{dockCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
      </button>

      <div
        className={`pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#08163b]/94 px-3 py-2 shadow-2xl transition-transform duration-200 ${
          dockCollapsed ? 'translate-y-24 opacity-0 pointer-events-none h-0 py-0 overflow-hidden border-0' : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="flex items-center gap-1 pr-2 border-r border-white/12">
          {COSMIC_SECTORS.map((sector, idx) => {
            const active = idx === activeSectorIndex;
            return (
              <button
                key={sector.id}
                type="button"
                onClick={() => onJumpSector(sector.id)}
                title={`${sector.indexLabel}. ${sector.name}`}
                className={`rounded-md px-2.5 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#08163b] font-semibold'
                    : 'text-[#94a3b8] hover:bg-white/10 hover:text-white'
                }`}
              >
                {sector.indexLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleAstronaut}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              astronautEnabled
                ? 'bg-[#38bdf8]/20 text-[#bae6fd] border border-[#38bdf8]/40'
                : 'text-[#94a3b8] hover:bg-white/10 hover:text-white border border-transparent'
            }`}
          >
            <Rocket className="h-3.5 w-3.5" />
            <span>Astronaut</span>
          </button>

          <button
            type="button"
            onClick={onToggleWarp}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              warpBoost
                ? 'bg-[#60a5fa]/25 text-white border border-[#60a5fa]/50'
                : 'text-[#94a3b8] hover:bg-white/10 hover:text-white border border-transparent'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Warp</span>
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              audioEnabled
                ? 'bg-[#818cf8]/25 text-[#e0e7ff] border border-[#818cf8]/50'
                : 'text-[#94a3b8] hover:bg-white/10 hover:text-white border border-transparent'
            }`}
          >
            {audioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>Audio</span>
          </button>

          <button
            type="button"
            onClick={onResetCamera}
            title="Reset Camera Offset"
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#94a3b8] hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset View</span>
          </button>

          <span className="hidden lg:inline-flex items-center gap-1 pl-2 border-l border-white/12 text-[11px] font-mono text-[#94a3b8] whitespace-nowrap">
            <Compass className="h-3 w-3" />
            Drag sky to look
          </span>
        </div>
      </div>
    </div>
  );
};
