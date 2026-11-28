export interface CosmicSector {
  id: string;
  indexLabel: string;
  name: string;
  subtitle: string;
  coordinates: string;
  accentHex: string;
  fogHex: string;
  bgHex: string;
  cameraPos: [number, number, number];
  cameraLookAt: [number, number, number];
}

export interface CompetitionArena {
  id: string;
  title: string;
  domain: string;
  teamSize: string;
  prizePool: string;
  venue: string;
  accentHex: string;
  summary: string;
  briefing: string;
  deliverable: string;
  monumentLabel: string;
}

export interface WorkshopStation {
  id: string;
  title: string;
  mentor: string;
  role: string;
  duration: string;
  seatsRemaining: number;
  accentHex: string;
  summary: string;
  outcomes: string[];
}

export interface ScheduleSession {
  id: string;
  day: 'day1' | 'day2' | 'day3';
  time: string;
  title: string;
  speaker: string;
  affiliation: string;
  sector: string;
}

export interface PassTier {
  id: 'explorer' | 'competitor' | 'orbit';
  name: string;
  price: string;
  cadence: string;
  summary: string;
  perks: string[];
}

export const COSMIC_SECTORS: CosmicSector[] = [
  {
    id: 'orbit-zero',
    indexLabel: '01',
    name: 'Orbit Zero',
    subtitle: 'Techfest IIT Bombay',
    coordinates: '19°08′N 72°55′E · Powai',
    accentHex: '#818CF8',
    fogHex: '#0b1026',
    bgHex: '#0b1026',
    cameraPos: [0, 0.9, 13.5],
    cameraLookAt: [0, 0.1, 0],
  },
  {
    id: 'propulsion-belt',
    indexLabel: '02',
    name: 'Propulsion Belt',
    subtitle: 'Flagship Competitions',
    coordinates: 'Convocation Hall & Gymkhana',
    accentHex: '#38BDF8',
    fogHex: '#091B48',
    bgHex: '#091B48',
    cameraPos: [-1.5, 2.2, -16],
    cameraLookAt: [0, 0.2, -28],
  },
  {
    id: 'singularity-lab',
    indexLabel: '03',
    name: 'Singularity Lab',
    subtitle: 'IITB Workshops & Labs',
    coordinates: 'VMCC & Lecture Hall Complex',
    accentHex: '#93C5FD',
    fogHex: '#0B1944',
    bgHex: '#0B1944',
    cameraPos: [2.2, 3.0, -48],
    cameraLookAt: [0, 0.4, -62],
  },
  {
    id: 'observatory',
    indexLabel: '04',
    name: 'Observatory',
    subtitle: 'Lectures & Technoholix',
    coordinates: 'Convocation Hall & OAT',
    accentHex: '#7DD3FC',
    fogHex: '#071438',
    bgHex: '#071438',
    cameraPos: [-2.0, 4.2, -82],
    cameraLookAt: [0, 0.5, -96],
  },
  {
    id: 'launch-gate',
    indexLabel: '05',
    name: 'Launch Gate',
    subtitle: 'Campus Passes & Registration',
    coordinates: 'IIT Bombay Main Gate',
    accentHex: '#FBBF24',
    fogHex: '#0A1A46',
    bgHex: '#0A1A46',
    cameraPos: [0, 1.8, -118],
    cameraLookAt: [0, 0.6, -132],
  },
];

export const COMPETITION_ARENAS: CompetitionArena[] = [
  {
    id: 'robowars',
    title: 'International Robowars',
    domain: 'Combat Robotics',
    teamSize: '2–6 Builders',
    prizePool: '₹10,00,000',
    venue: 'Open Air Theatre (OAT)',
    accentHex: '#60A5FA',
    monumentLabel: 'Dreadnought Core',
    summary:
      'Asia’s largest combat robotics battle with 60kg & 15kg bots clashing inside a bullet-proof polycarbonate arena.',
    briefing:
      'International and Indian squads engineer kinetic drum spinners, pneumatic flippers, and hardened titanium chassis for high-voltage knockout bouts under the OAT lights.',
    deliverable: 'Safety & weapon tech inspection + 3-minute elimination bouts',
  },
  {
    id: 'quantum-drone',
    title: 'Drone Racing & Cozmo Clench',
    domain: 'Autonomous Aerial & Grippers',
    teamSize: '2–4 Engineers',
    prizePool: '₹6,50,000',
    venue: 'Gymkhana Grounds',
    accentHex: '#38BDF8',
    monumentLabel: 'Quantum Optic Probe',
    summary:
      'High-speed FPV and vision-guided micro-drones navigating illuminated gates alongside precision gripper rovers.',
    briefing:
      'Teams tune PID flight stacks and custom onboard SLAM pipelines to clear staggered hoop obstacles and execute autonomous landing sequences in minimal lap time.',
    deliverable: 'Pre-flight failsafe check + timed obstacle course qualification',
  },
  {
    id: 'cryo-rocketry',
    title: 'Aeromodelling & Rocketry',
    domain: 'Aerospace & Propulsion',
    teamSize: '3–5 Specialists',
    prizePool: '₹5,00,000',
    venue: 'SAC Grounds, IITB',
    accentHex: '#FBBF24',
    monumentLabel: 'Cryo-Thruster Stage',
    summary:
      'Design, fabricate, and launch composite gliders and thrust-vectored model rockets judged on payload lift and apogee.',
    briefing:
      'Evaluated on structural weight-to-thrust ratio, telemetry stability during ascent, and safe recovery within the designated Powai lakeside drop zone.',
    deliverable: 'Airworthiness dossier + live static & flight evaluation',
  },
  {
    id: 'bio-habitat',
    title: 'CoDecode & Cosmic Hack',
    domain: 'AI, Systems & Spatial Web',
    teamSize: '1–4 Coders',
    prizePool: '₹4,50,000',
    venue: 'Lecture Hall Complex (LHC)',
    accentHex: '#A5B4FC',
    monumentLabel: 'Geodesic Habitat Ring',
    summary:
      '24-hour engineering sprint solving orbital satellite routing, edge inference, and real-time 3D telemetry visualization.',
    briefing:
      'Using curated aerospace and industrial datasets, squads build functional models, spatial dashboards, and fault-resilient algorithms evaluated by IIT Bombay faculty and industry jurors.',
    deliverable: 'Working code repository + 5-minute live jury demo',
  },
];

export const WORKSHOP_STATIONS: WorkshopStation[] = [
  {
    id: 'shader-cosmos',
    title: '3D WebGL, Shaders & Interactive Graphics',
    mentor: 'Techfest Technical Fellows',
    role: 'Victor Menezes Convention Centre (VMCC)',
    duration: '6 Hours · Day 1',
    seatsRemaining: 24,
    accentHex: '#38BDF8',
    summary:
      'Build real-time GLSL accretion shaders, GPU particle fields, and scroll-choreographed Three.js scenes with hardware-accelerated rendering.',
    outcomes: [
      'Custom GLSL vertex & fragment shaders',
      'GPU instancing for deep-space starfields',
      'Certification from Techfest, IIT Bombay',
    ],
  },
  {
    id: 'flight-control',
    title: 'Autonomous Quadcopter & Flight Control',
    mentor: 'Aerospace Lab Mentors',
    role: 'VMCC Hall 2 · IIT Bombay',
    duration: '6 Hours · Day 2',
    seatsRemaining: 16,
    accentHex: '#60A5FA',
    summary:
      'Calibrate IMU sensor fusion, PID attitude controllers, and optical-flow hovering on live flight hardware.',
    outcomes: [
      'IMU Kalman filtering & ESC calibration',
      'Autonomous waypoint flight scripting',
      'Hands-on drone kit lab session',
    ],
  },
  {
    id: 'quantum-routing',
    title: 'Quantum Computing & Qiskit Algorithms',
    mentor: 'Quantum Research Collective',
    role: 'LHC Auditorium · IIT Bombay',
    duration: '5 Hours · Day 2',
    seatsRemaining: 31,
    accentHex: '#A5B4FC',
    summary:
      'Implement variational quantum eigensolvers and constellation routing optimizations using circuit-level Qiskit labs.',
    outcomes: [
      'Quantum gate synthesis & entanglement circuits',
      'QAOA optimization on graph networks',
      'Official IITB workshop participation certificate',
    ],
  },
  {
    id: 'cubesat-comms',
    title: 'CubeSat Avionics & SDR Telemetry',
    mentor: 'Student Satellite Alumni',
    role: 'Aerospace Annex · IIT Bombay',
    duration: '6 Hours · Day 3',
    seatsRemaining: 12,
    accentHex: '#FBBF24',
    summary:
      'Decode live orbital weather & student satellite beacons using software-defined radios and build link-budget models.',
    outcomes: [
      'Doppler-corrected UHF beacon decoding',
      'Power budget & solar array sizing',
      'CCSDS telemetry packet framing',
    ],
  },
];

export const SCHEDULE_SESSIONS: ScheduleSession[] = [
  {
    id: 's1',
    day: 'day1',
    time: '09:30',
    title: 'Inauguration & Lecture Series: Frontiers of Deep Space',
    speaker: 'ISRO & Global Aerospace Leaders',
    affiliation: 'Convocation Hall, IIT Bombay',
    sector: 'Orbit Zero',
  },
  {
    id: 's2',
    day: 'day1',
    time: '13:30',
    title: 'International Exhibitions & Humanoid Robotics Expo',
    speaker: 'Global R&D Delegations',
    affiliation: 'VMCC Exhibition Grounds',
    sector: 'Propulsion Belt',
  },
  {
    id: 's3',
    day: 'day1',
    time: '18:00',
    title: 'International Robowars Qualifying Rounds',
    speaker: 'Combat Robotics Arena',
    affiliation: 'Open Air Theatre (OAT)',
    sector: 'Propulsion Belt',
  },
  {
    id: 's4',
    day: 'day2',
    time: '10:00',
    title: 'Drone Racing Grand Prix & Cozmo Clench Finals',
    speaker: 'Techfest Competitions Team',
    affiliation: 'Gymkhana Grounds',
    sector: 'Propulsion Belt',
  },
  {
    id: 's5',
    day: 'day2',
    time: '14:30',
    title: 'Summit Talk: Sovereign AI & Orbital Compute Infrastructure',
    speaker: 'Distinguished Keynote Panel',
    affiliation: 'Convocation Hall',
    sector: 'Observatory',
  },
  {
    id: 's6',
    day: 'day2',
    time: '19:30',
    title: 'Technoholix Night: Laser & Drone Choreography Show',
    speaker: 'International Visual Artists',
    affiliation: 'Open Air Theatre (OAT)',
    sector: 'Observatory',
  },
  {
    id: 's7',
    day: 'day3',
    time: '09:30',
    title: 'Aeromodelling & Cryo-Rocketry Launch Trials',
    speaker: 'Aerospace Judging Panel',
    affiliation: 'SAC Grounds, IIT Bombay',
    sector: 'Launch Gate',
  },
  {
    id: 's8',
    day: 'day3',
    time: '15:00',
    title: 'CoDecode Hackathon Grand Jury & Demos',
    speaker: 'IITB Faculty & Industry Jury',
    affiliation: 'Lecture Hall Complex',
    sector: 'Observatory',
  },
  {
    id: 's9',
    day: 'day3',
    time: '19:00',
    title: 'Robowars Grand Finale & EDM Closing Night',
    speaker: 'Techfest IIT Bombay',
    affiliation: 'Gymkhana Main Stage',
    sector: 'Launch Gate',
  },
];

export const PASS_TIERS: PassTier[] = [
  {
    id: 'explorer',
    name: 'Visitor Pass',
    price: 'Free',
    cadence: '3-Day Campus Access',
    summary: 'Entry to Convocation Hall lectures, VMCC international exhibitions, and OAT evening shows.',
    perks: [
      '3-day IIT Bombay Powai campus entry',
      'International exhibitions & air shows',
      'Lecture Series & Technoholix access',
    ],
  },
  {
    id: 'competitor',
    name: 'Competitor Pass',
    price: '₹800',
    cadence: 'Arena Entry + Pit Access',
    summary: 'Official squad registration for Robowars, Drone Racing, Aeromodelling, or CoDecode Hackathon.',
    perks: [
      'Entry to flagship competition arena',
      'Dedicated pit workbench & charging bay',
      'Official Techfest IIT Bombay certificate',
    ],
  },
  {
    id: 'orbit',
    name: 'Workshop & All-Access',
    price: '₹1,600',
    cadence: 'Workshops + Arenas + Shows',
    summary: 'Complete access including certified hands-on VMCC workshops, competition pits, and priority seating.',
    perks: [
      'Certified seat in 1 VMCC/LHC workshop',
      'Priority entry to Robowars & Technoholix',
      'Workshop digital kit & IITB credential',
    ],
  },
];
