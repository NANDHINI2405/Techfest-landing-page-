import React from 'react';
import { X } from 'lucide-react';
import { CompetitionArena, WorkshopStation } from '../data/techfestData';

interface InspectionDrawerProps {
  arena: CompetitionArena | null;
  workshop: WorkshopStation | null;
  onClose: () => void;
  onRegisterWithSelection: (title: string) => void;
}

export const InspectionDrawer: React.FC<InspectionDrawerProps> = ({
  arena,
  workshop,
  onClose,
  onRegisterWithSelection,
}) => {
  if (!arena && !workshop) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#040b20]/75 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-white/15 bg-[#09173d] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            {arena ? (
              <p className="font-mono text-xs text-[#93c5fd]">
                {arena.domain} <span aria-hidden="true">·</span> {arena.monumentLabel}
              </p>
            ) : workshop ? (
              <p className="font-mono text-xs text-[#93c5fd]">
                {workshop.duration} <span aria-hidden="true">·</span> {workshop.seatsRemaining} seats open
              </p>
            ) : null}

            <h3 className="mt-1.5 font-display text-2xl font-bold text-white">
              {arena ? arena.title : workshop?.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspection panel"
            className="rounded-lg border border-white/15 p-2 text-[#cbd5e1] hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {arena && (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-3 gap-3 border-y border-white/12 py-3">
              <div>
                <p className="text-[11px] font-mono text-[#94a3b8]">Prize Pool</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-[#60a5fa]">{arena.prizePool}</p>
              </div>
              <div>
                <p className="text-[11px] font-mono text-[#94a3b8]">Squad Size</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-white">{arena.teamSize}</p>
              </div>
              <div>
                <p className="text-[11px] font-mono text-[#94a3b8]">Venue</p>
                <p className="mt-0.5 text-sm font-medium text-white truncate">{arena.venue}</p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#dbeafe]">{arena.briefing}</p>

            <div className="rounded-lg border border-white/12 bg-[#06102d] p-3.5">
              <p className="text-xs font-mono text-[#94a3b8]">Required Deliverable</p>
              <p className="mt-1 text-sm text-white">{arena.deliverable}</p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#dbeafe] hover:bg-white/10 transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => onRegisterWithSelection(arena.title)}
                className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#08163b] hover:bg-[#dbeafe] transition-colors"
              >
                Select Arena & Get Pass
              </button>
            </div>
          </div>
        )}

        {workshop && (
          <div className="mt-5 space-y-4">
            <div className="border-y border-white/12 py-3">
              <p className="text-sm font-semibold text-white">{workshop.mentor}</p>
              <p className="text-xs text-[#93c5fd]">{workshop.role}</p>
            </div>

            <p className="text-sm leading-relaxed text-[#dbeafe]">{workshop.summary}</p>

            <div>
              <p className="text-xs font-mono text-[#94a3b8]">Lab Outcomes</p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#dbeafe]">
                {workshop.outcomes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38bdf8]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#dbeafe] hover:bg-white/10 transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => onRegisterWithSelection(workshop.title)}
                className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#08163b] hover:bg-[#dbeafe] transition-colors"
              >
                Reserve Workshop Seat
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
