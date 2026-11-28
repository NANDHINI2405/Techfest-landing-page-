import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import {
  COMPETITION_ARENAS,
  COSMIC_SECTORS,
  PASS_TIERS,
  SCHEDULE_SESSIONS,
  WORKSHOP_STATIONS,
  CompetitionArena,
  WorkshopStation,
} from './data/techfestData';
import { cosmicAudio } from './audio/cosmicAudio';
import { SpaceCanvas } from './components/SpaceCanvas';
import { TopBar } from './components/TopBar';
import { BottomDock } from './components/BottomDock';
import { InspectionDrawer } from './components/InspectionDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  const scrollProgressRef = useRef<number>(0);
  const reticleRef = useRef<HTMLDivElement | null>(null);

  const [activeSectorIndex, setActiveSectorIndex] = useState(0);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [astronautEnabled, setAstronautEnabled] = useState(true);
  const [warpBoost, setWarpBoost] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const [hovered3D, setHovered3D] = useState<{ type: string; id: string; x: number; y: number } | null>(null);
  const [inspectedArena, setInspectedArena] = useState<CompetitionArena | null>(null);
  const [inspectedWorkshop, setInspectedWorkshop] = useState<WorkshopStation | null>(null);

  const [scheduleDay, setScheduleDay] = useState<'day1' | 'day2' | 'day3'>('day1');
  const [selectedTier, setSelectedTier] = useState<'explorer' | 'competitor' | 'orbit'>('competitor');
  const [selectedTrack, setSelectedTrack] = useState<string>(COMPETITION_ARENAS[0].title);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedPass, setConfirmedPass] = useState<{
    callsign: string;
    name: string;
    tierName: string;
    track: string;
  } | null>(null);

  useEffect(() => {
    if (astronautEnabled) {
      document.body.classList.add('astronaut-cursor-active');
    } else {
      document.body.classList.remove('astronaut-cursor-active');
    }
    return () => {
      document.body.classList.remove('astronaut-cursor-active');
    };
  }, [astronautEnabled]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      scrollProgressRef.current = progress;

      const sectorIdx = Math.min(
        COSMIC_SECTORS.length - 1,
        Math.round(progress * (COSMIC_SECTORS.length - 1)),
      );
      setActiveSectorIndex(sectorIdx);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key.toLowerCase() === 'h') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelect3DObject = useCallback(
    (type: 'arena' | 'workshop' | 'gate', id: string) => {
      if (type === 'arena') {
        const found = COMPETITION_ARENAS.find((a) => a.id === id);
        if (found) setInspectedArena(found);
      } else if (type === 'workshop') {
        const found = WORKSHOP_STATIONS.find((w) => w.id === id);
        if (found) setInspectedWorkshop(found);
      } else if (type === 'gate') {
        scrollToSection('launch-gate');
      }
    },
    [scrollToSection],
  );

  const handleToggleAudio = useCallback(() => {
    const enabled = cosmicAudio.toggle();
    setAudioEnabled(enabled);
  }, []);

  const handleRegisterWithSelection = useCallback(
    (title: string) => {
      setSelectedTrack(title);
      setInspectedArena(null);
      setInspectedWorkshop(null);
      scrollToSection('launch-gate');
    },
    [scrollToSection],
  );

  const handleSubmitPass = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    if (trimmedName.length < 2) {
      setFormError('Please enter your full name to issue a pass.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    setFormError(null);
    const tierObj = PASS_TIERS.find((t) => t.id === selectedTier) ?? PASS_TIERS[1];
    const code = `TFB-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedPass({
      callsign: code,
      name: trimmedName,
      tierName: tierObj.name,
      track: selectedTrack,
    });
    cosmicAudio.playCelebrationArpeggio();
  };

  const hoveredLabel = useMemo(() => {
    if (!hovered3D) return null;
    if (hovered3D.type === 'arena') {
      const a = COMPETITION_ARENAS.find((item) => item.id === hovered3D.id);
      return a ? `${a.title} · Click to inspect` : null;
    }
    if (hovered3D.type === 'workshop') {
      const w = WORKSHOP_STATIONS.find((item) => item.id === hovered3D.id);
      return w ? `${w.title} · Click to preview` : null;
    }
    if (hovered3D.type === 'gate') return 'IIT Bombay Launch Gate · Click to register';
    return null;
  }, [hovered3D]);

  const filteredSessions = useMemo(
    () => SCHEDULE_SESSIONS.filter((s) => s.day === scheduleDay),
    [scheduleDay],
  );

  const currentSector = COSMIC_SECTORS[activeSectorIndex] ?? COSMIC_SECTORS[0];

  return (
    <div className="relative min-h-screen text-[#f8fafc]">
      <ErrorBoundary
        fallback={
          <div
            aria-hidden="true"
            className="fixed inset-0 z-0 h-full w-full"
            style={{
              background:
                'radial-gradient(ellipse 85% 65% at 50% 100%, rgba(67, 83, 255, 0.52) 0%, rgba(11, 16, 38, 1) 70%)',
            }}
          />
        }
      >
        <SpaceCanvas
          scrollProgressRef={scrollProgressRef}
          astronautEnabled={astronautEnabled}
          warpBoost={warpBoost}
          registered={Boolean(confirmedPass)}
          resetSignal={resetSignal}
          onSelectObject={handleSelect3DObject}
          onHoverChange={setHovered3D}
        />
      </ErrorBoundary>

      {astronautEnabled && (
        <div
          ref={reticleRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-50 hidden md:block -ml-2.5 -mt-2.5 h-5 w-5 rounded-full border border-white/55 transition-opacity duration-150"
          style={{ transform: 'translate3d(-100px, -100px, 0)' }}
        >
          <span className="absolute top-1/2 left-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
        </div>
      )}

      {hoveredLabel && hovered3D && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-40 rounded-md border border-white/20 bg-[#08163b]/95 px-3 py-1.5 font-mono text-xs text-white shadow-xl"
          style={{
            left: Math.min(hovered3D.x + 18, window.innerWidth - 260),
            top: Math.max(hovered3D.y - 36, 72),
          }}
        >
          {hoveredLabel}
        </div>
      )}

      <TopBar onNavigateSection={scrollToSection} />

      <div className="pointer-events-none fixed top-[74px] left-6 z-20 hidden lg:flex items-center gap-3 font-mono text-xs text-[#bfdbfe]">
        <span style={{ color: currentSector.accentHex }}>
          {currentSector.indexLabel}. {currentSector.name}
        </span>
        <span aria-hidden="true">·</span>
        <span>{currentSector.coordinates}</span>
      </div>

      <main className="relative z-10 pointer-events-none">
        {/* SECTOR 01: ORBIT ZERO (HERO — CENTERED SUMMIT COMPOSITION) */}
        <section
          id="orbit-zero"
          className="relative mx-auto flex min-h-screen max-w-[1320px] flex-col justify-between px-6 pt-24 pb-24"
        >
          {/* Subtle Royal-Blue Lower Horizon Glow matching reference atmosphere */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[55vh] -z-0 opacity-75"
            style={{
              background:
                'radial-gradient(ellipse 80% 65% at 50% 100%, rgba(67, 83, 255, 0.48) 0%, rgba(30, 58, 178, 0.22) 48%, rgba(11, 16, 38, 0) 100%)',
            }}
          />

          {/* Top-Center Headline Stack */}
          <div className="pointer-events-auto relative z-10 mx-auto max-w-3xl text-center">
            <p className="font-sans text-sm font-medium text-[#e2e8f0]">
              Asia’s Largest Science &amp; Technology Festival <span className="mx-1.5 text-[#93c5fd]">·</span> Powai, Mumbai
            </p>

            <h1
              className="mt-4 font-display font-semibold tracking-tight text-white"
              style={{
                fontSize: 'clamp(2.8rem, 5.6vw, 4.75rem)',
                lineHeight: 1.05,
                textWrap: 'balance',
              }}
            >
              Techfest,{' '}
              <span className="bg-gradient-to-r from-white via-[#a5b4fc] to-[#60a5fa] bg-clip-text text-transparent">
                IIT Bombay
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#cbd5e1]">
              Experience International Robowars, Drone Racing, Aeromodelling, Lecture Series, and VMCC Workshops across an interactive 3D cosmos.
            </p>
          </div>

          {/* Bottom-Left & Bottom-Right Editorial Anchors (middle stays 100% open for the 3D craft) */}
          <div className="pointer-events-auto relative z-10 mt-auto flex flex-col gap-6 pt-48 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs text-[#dbeafe]">
                Visitor Pass Free <span aria-hidden="true">·</span> ₹26 Lakh+ Prize Pool
              </p>
              <div className="mt-2">
                <p className="font-display text-xl font-semibold tracking-tight text-white">
                  tech·fest
                </p>
                <p className="font-mono text-xs text-[#bfdbfe]">
                  /iit·bom·bay · pow·ai/
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('propulsion-belt')}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0b1538]/80 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore Arenas</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('launch-gate')}
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-semibold uppercase tracking-wider text-[#08163b] hover:bg-[#dbeafe] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Get Pass</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* SECTOR 02: PROPULSION BELT (COMPETITION ARENAS) */}
        <section
          id="propulsion-belt"
          className="mx-auto flex min-h-[115vh] max-w-[1280px] flex-col justify-end px-6 py-28"
        >
          <div className="pointer-events-auto">
            <div className="max-w-xl">
              <p className="font-mono text-xs text-[#93c5fd]">
                02. Propulsion Belt <span aria-hidden="true">·</span> Click any orbiting 3D monument above or select below
              </p>
              <h2
                className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Flagship Competition Arenas
              </h2>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {COMPETITION_ARENAS.map((arena) => (
                <button
                  key={arena.id}
                  type="button"
                  onClick={() => {
                    cosmicAudio.playSelectPulse();
                    setInspectedArena(arena);
                  }}
                  className="group text-left rounded-xl border border-white/15 bg-[#091840]/92 p-5 hover:border-white/35 hover:bg-[#0e2256]/95 transition-all"
                >
                  <p className="font-mono text-xs text-[#93c5fd]">
                    {arena.domain} <span aria-hidden="true">·</span> {arena.teamSize}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-white group-hover:text-[#93c5fd] transition-colors">
                    {arena.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#dbeafe]/85">{arena.summary}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-white/12 pt-3 font-mono text-xs">
                    <span style={{ color: arena.accentHex }}>{arena.prizePool} prize</span>
                    <span className="text-[#93c5fd] group-hover:text-white transition-colors">Inspect →</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* SECTOR 03: SINGULARITY LAB (BLACK HOLE & WORKSHOPS) */}
        <section
          id="singularity-lab"
          className="mx-auto flex min-h-[115vh] max-w-[1280px] flex-col justify-end px-6 py-28"
        >
          <div className="pointer-events-auto">
            <div className="max-w-xl">
              <p className="font-mono text-xs text-[#93c5fd]">
                03. Singularity Lab <span aria-hidden="true">·</span> Hands-on technical intensives
              </p>
              <h2
                className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Deep-Tech Workshops & Hardware Labs
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#dbeafe]">
                Inspect the crystalline monoliths orbiting the accretion horizon or choose a lab below to review technical outcomes and reserve a bench.
              </p>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {WORKSHOP_STATIONS.map((ws) => (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => {
                    cosmicAudio.playSelectPulse();
                    setInspectedWorkshop(ws);
                  }}
                  className="group text-left rounded-xl border border-white/15 bg-[#0a1842]/92 p-5 hover:border-white/35 hover:bg-[#10235a]/95 transition-all"
                >
                  <div className="flex items-center justify-between gap-4 font-mono text-xs text-[#93c5fd]">
                    <span>
                      {ws.duration} <span aria-hidden="true">·</span> {ws.mentor}
                    </span>
                    <span style={{ color: ws.accentHex }}>{ws.seatsRemaining} seats left</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-white group-hover:text-[#93c5fd] transition-colors">
                    {ws.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#dbeafe]/85">{ws.summary}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* SECTOR 04: OBSERVATORY (SCHEDULE & KEYNOTES) */}
        <section
          id="observatory"
          className="mx-auto flex min-h-screen max-w-[1280px] items-center px-6 py-28"
        >
          <div className="pointer-events-auto w-full max-w-2xl rounded-xl border border-white/15 bg-[#08163b]/94 p-6 sm:p-8">
            <p className="font-mono text-xs text-[#93c5fd]">
              04. Observatory <span aria-hidden="true">·</span> Keynotes, exhibitions & Technoholix
            </p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                Mission Schedule
              </h2>

              <div className="flex items-center gap-1 rounded-lg border border-white/15 bg-[#06102c] p-1">
                {(
                  [
                    { id: 'day1', label: 'Day 01 · Ignition' },
                    { id: 'day2', label: 'Day 02 · Orbit' },
                    { id: 'day3', label: 'Day 03 · Launch' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setScheduleDay(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      scheduleDay === tab.id
                        ? 'bg-white text-[#08163b] font-semibold'
                        : 'text-[#cbd5e1] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 divide-y divide-white/12">
              {filteredSessions.map((session) => (
                <div key={session.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="font-mono text-sm font-semibold text-[#60a5fa] pt-0.5 shrink-0">
                      {session.time}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-semibold text-white">{session.title}</h3>
                      <p className="mt-0.5 text-xs text-[#93c5fd]">
                        {session.speaker} <span aria-hidden="true">·</span> {session.affiliation}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-[#cbd5e1] sm:text-right shrink-0">
                    {session.sector}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTOR 05: LAUNCH GATE (PASS TIERS & REGISTRATION) */}
        <section
          id="launch-gate"
          className="mx-auto flex min-h-screen max-w-[1280px] items-center px-6 pt-24 pb-36"
        >
          <div className="pointer-events-auto grid w-full gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <p className="font-mono text-xs text-[#93c5fd]">
                  05. Launch Gate <span aria-hidden="true">·</span> Instant credential issue
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Select Your Mission Pass
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {PASS_TIERS.map((tier) => {
                  const active = selectedTier === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedTier(tier.id)}
                      className={`text-left rounded-xl border p-5 transition-all ${
                        active
                          ? 'border-white bg-[#10245e]/96'
                          : 'border-white/15 bg-[#091840]/92 hover:border-white/35'
                      }`}
                    >
                      <p className="font-mono text-xs text-[#93c5fd]">{tier.cadence}</p>
                      <h3 className="mt-1.5 font-display text-lg font-semibold text-white">{tier.name}</h3>
                      <p className="mt-2 font-mono text-2xl font-bold text-[#60a5fa]">{tier.price}</p>
                      <p className="mt-2 text-xs leading-relaxed text-[#dbeafe]/85">{tier.summary}</p>
                      <ul className="mt-4 space-y-1.5 border-t border-white/12 pt-3 text-xs text-[#dbeafe]">
                        {tier.perks.map((perk) => (
                          <li key={perk}>· {perk}</li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-white/15 bg-[#091840]/95 p-6 sm:p-7">
              {confirmedPass ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5 text-[#38bdf8]">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                      Boarding Clearance Issued
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">{confirmedPass.name}</h3>
                  <div className="grid grid-cols-2 gap-4 rounded-lg border border-white/15 bg-[#06102d] p-4 font-mono">
                    <div>
                      <p className="text-[11px] text-[#94a3b8]">Callsign</p>
                      <p className="mt-0.5 text-lg font-bold text-[#60a5fa]">{confirmedPass.callsign}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#94a3b8]">Pass Tier</p>
                      <p className="mt-0.5 text-sm font-semibold text-white">{confirmedPass.tierName}</p>
                    </div>
                    <div className="col-span-2 border-t border-white/12 pt-3">
                      <p className="text-[11px] text-[#94a3b8]">Primary Assignment</p>
                      <p className="mt-0.5 text-sm text-[#93c5fd]">{confirmedPass.track}</p>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-[#bfdbfe]">
                    The Launch Gate is now illuminated. Present your Techfest ID at IIT Bombay Main Gate Check-In in Powai, Mumbai.
                  </p>
                  <button
                    type="button"
                    onClick={() => setConfirmedPass(null)}
                    className="w-full rounded-lg border border-white/20 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/10 transition-colors"
                  >
                    Register Another Crew Member
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitPass} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold text-white">Crew Registration</h3>
                    <Sparkles className="h-4 w-4 text-[#93c5fd]" />
                  </div>

                  <div>
                    <label htmlFor="fullName" className="block text-xs font-medium text-[#cbd5e1]">
                      Full Name
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Deshmukh"
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#06102d] px-3.5 py-2.5 text-sm text-white placeholder-[#64748b] focus:border-[#60a5fa] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-xs font-medium text-[#cbd5e1]">
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="aarav@iitb.ac.in"
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#06102d] px-3.5 py-2.5 text-sm text-white placeholder-[#64748b] focus:border-[#60a5fa] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="org" className="block text-xs font-medium text-[#cbd5e1]">
                      College / Organization (Optional)
                    </label>
                    <input
                      id="org"
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="IIT Bombay"
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#06102d] px-3.5 py-2.5 text-sm text-white placeholder-[#64748b] focus:border-[#60a5fa] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="track" className="block text-xs font-medium text-[#cbd5e1]">
                      Primary Arena or Workshop
                    </label>
                    <select
                      id="track"
                      value={selectedTrack}
                      onChange={(e) => setSelectedTrack(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#06102d] px-3.5 py-2.5 text-sm text-white focus:border-[#60a5fa] focus:outline-none"
                    >
                      {COMPETITION_ARENAS.map((a) => (
                        <option key={a.id} value={a.title}>
                          Arena: {a.title}
                        </option>
                      ))}
                      {WORKSHOP_STATIONS.map((w) => (
                        <option key={w.id} value={w.title}>
                          Workshop: {w.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {formError && (
                    <p role="alert" className="text-xs font-medium text-[#fca5a5]">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#08163b] hover:bg-[#dbeafe] transition-colors"
                  >
                    Confirm {PASS_TIERS.find((t) => t.id === selectedTier)?.name}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/12 bg-[#071333]/92 px-6 py-8">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="text-xs text-[#bfdbfe]">
            <span className="font-display font-semibold text-white">Techfest · IIT Bombay</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Powai, Mumbai · Asia’s Largest Science & Technology Festival</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-[#bfdbfe]">
            <button type="button" onClick={() => scrollToSection('orbit-zero')} className="hover:text-white">
              Overview
            </button>
            <button type="button" onClick={() => scrollToSection('propulsion-belt')} className="hover:text-white">
              Arenas
            </button>
            <button type="button" onClick={() => scrollToSection('singularity-lab')} className="hover:text-white">
              Workshops
            </button>
            <button type="button" onClick={() => scrollToSection('observatory')} className="hover:text-white">
              Schedule
            </button>
          </div>
        </div>
      </footer>

      <BottomDock
        activeSectorIndex={activeSectorIndex}
        dockCollapsed={dockCollapsed}
        astronautEnabled={astronautEnabled}
        warpBoost={warpBoost}
        audioEnabled={audioEnabled}
        onToggleCollapse={() => setDockCollapsed((p) => !p)}
        onJumpSector={scrollToSection}
        onToggleAstronaut={() => setAstronautEnabled((p) => !p)}
        onToggleWarp={() => setWarpBoost((p) => !p)}
        onToggleAudio={handleToggleAudio}
        onResetCamera={() => setResetSignal((n) => n + 1)}
      />

      <InspectionDrawer
        arena={inspectedArena}
        workshop={inspectedWorkshop}
        onClose={() => {
          setInspectedArena(null);
          setInspectedWorkshop(null);
        }}
        onRegisterWithSelection={handleRegisterWithSelection}
      />
    </div>
  );
}
