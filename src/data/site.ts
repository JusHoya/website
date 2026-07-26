/* ===========================================================================
   SITE CONSTANTS — single source of truth for identity, navigation, and the
   structured résumé. Components import from here; no page hardcodes a fact.

   DISCLOSURE BOUNDARY: everything below is either printed on Melvin's own
   distributed résumé or published in a public github.com/JusHoya repository.
   No proprietary, export-controlled, or classified content appears anywhere in
   this repository. Program names used here (GBSD, OPIR, HAWKEYE, SLS, KESTRAL)
   are the ones he lists on that résumé.
   =========================================================================== */

export const site = {
  name: 'Melvin Hoyer III',
  shortName: 'Hoyer',
  initials: 'MH',
  role: 'Lead GN&C Systems Engineer',
  org: 'The Boeing Company',
  location: 'Huntsville, Alabama',
  email: 'hoyeriiim87@gmail.com',
  linkedin: 'https://www.linkedin.com/in/MelvinAHoyerIII',
  github: 'https://github.com/JusHoya',
  /** Used for <title> suffix and Open Graph site_name. */
  title: 'Melvin Hoyer III — Guidance, Navigation & Control',
  description:
    'Melvin Hoyer III is a guidance, navigation, and control systems engineer at The Boeing Company. Eight years across five flight and defense programs, ten public engineering repositories, and a body of work on autonomy, inertial navigation, and provable safety for AI in aerospace.',
  tagline: 'Guidance, Navigation & Control',
} as const;

export const nav = [
  { href: '/', label: 'Index' },
  { href: '/work', label: 'Work' },
  { href: '/writing', label: 'Writing' },
  { href: '/about', label: 'About' },
  { href: '/resume', label: 'Résumé' },
  { href: '/contact', label: 'Contact' },
] as const;

/* --- The four numbers that headline the site. Each is independently
       verifiable from the résumé or the public repositories. --- */
export const headlineStats = [
  { value: '8', unit: 'yrs', label: 'Flight & defense programs', note: 'Boeing, 2018–present' },
  { value: '5', unit: 'pgms', label: 'GN&C roles delivered', note: 'GBSD · OPIR · HAWKEYE · SLS · KESTRAL' },
  { value: '10', unit: 'repos', label: 'Public engineering systems', note: 'github.com/JusHoya' },
  { value: '6', unit: 'DOF', label: 'Simulator built from scratch', note: 'star_reacher, Apache-2.0' },
] as const;

/* --- Capability model. `depth` is honest and deliberately not uniform: it
       mirrors the self-assessed skills map rather than flattening everything
       to "expert". Credibility comes from the calibration. --- */
export const capabilities = [
  {
    domain: 'Guidance, Navigation & Control',
    depth: 'Expert',
    weight: 5,
    body: 'The core discipline. Responsible Engineer or lead across inertial measurement, guidance & control subsystems, electro-mechanical actuation, and flight-software navigation algorithms. Recognized internally as a GN&C subject-matter expert and consulted across programs.',
    tags: ['Inertial navigation', 'Error budgets', 'States & modes', 'Sensor fusion', 'Flight software'],
  },
  {
    domain: 'Systems Engineering & M&S',
    depth: 'Expert',
    weight: 5,
    body: 'Requirements decomposition and verification, coordinate-frame and architecture definition, 6-DOF and trajectory simulation, and model-based engineering — carried through systems requirements reviews, preliminary and critical design reviews, and root-cause corrective action.',
    tags: ['MBSE', 'DOORS / DNG', 'Requirements & V&V', 'Simulink', 'Trade studies'],
  },
  {
    domain: 'Astrodynamics & Orbital Mechanics',
    depth: 'Graduate / thesis',
    weight: 4,
    body: 'M.S. thesis on candidate spacecraft trajectories to re-discover the main-belt comet P/2013 R3 after its breakup — rubble-pile disruption and the YORP effect, N-body simulation with error control, and Lambert-problem mission design with Δv and mass trades.',
    tags: ['N-body', 'Lambert', 'Perturbations', 'Ephemerides', 'Mission design'],
  },
  {
    domain: 'AI Systems & Multi-Agent Autonomy',
    depth: 'Practitioner',
    weight: 4,
    body: 'AI-native since April 2025. Architected a 25-agent, 68-skill orchestration framework, briefed enterprise leadership on agentic engineering, and ships production-grade systems built by orchestrated agent teams under red-team exit criteria.',
    tags: ['Agent orchestration', 'Context engineering', 'MCP', 'ONNX in-the-loop', 'Gymnasium'],
  },
  {
    domain: 'Scientific Software',
    depth: 'Practitioner',
    weight: 4,
    body: 'C++17/Eigen numerical cores behind Python analysis frontends, bit-reproducible by CI gate, with every physical model carrying a derivation, a domain of validity, and golden-vector evidence before it ships.',
    tags: ['C++17', 'Python', 'MATLAB / Simulink', 'Eigen', 'pybind11', 'Determinism'],
  },
  {
    domain: 'Provable Safety & Formal Methods',
    depth: 'Active research',
    weight: 3,
    body: 'Investigating formal verification in the LEAN proof language as a route to certifying autonomous and learned components for flight — the certification problem that currently gates AI in aerospace.',
    tags: ['LEAN', 'Verification', 'Autonomy certification'],
  },
] as const;

/* --- Career arc. Drives the /about timeline and the /resume experience
       section. Program names as listed on the résumé. --- */
export const timeline = [
  {
    id: 'kestral',
    org: 'The Boeing Company',
    program: 'KESTRAL',
    title: 'Lead GN&C Systems Engineer — Modeling & Simulation',
    period: 'Jun 2024 — Present',
    year: 2024,
    points: [
      'Lead GN&C systems engineer for flight-software and navigation-algorithm development, including 6-DOF guidance test-case development.',
      'Led an IMU trade study requiring international supplier collaboration and presented the results to the company’s chief technology officer, influencing enterprise procurement strategy.',
      'Delivered two GN&C code releases and a ground-command emulator; lead GN&C contributor to flight-software formal qualification and hardware-in-the-loop activities.',
    ],
  },
  {
    id: 'ird',
    org: 'The Boeing Company',
    program: 'Independent Research & Development',
    title: 'Systems Engineer — GN&C and Software',
    period: 'Jan 2024 — Dec 2024',
    year: 2024,
    points: [
      'Technical lead on a flight-demonstration project to raise the technology readiness level of an inertial measurement device by subjecting it to in-flight dynamics.',
      'Filed an invention disclosure for a coordinate-frame tool (“AstroAlign”).',
    ],
  },
  {
    id: 'sls',
    org: 'The Boeing Company',
    program: 'Space Launch System',
    title: 'Responsible Engineer — Electro-Mechanical Actuation System',
    period: 'Oct 2020 — Jun 2024',
    year: 2020,
    points: [
      'Responsible Engineer for the Electro-Mechanical Actuation System within Avionics on NASA’s Space Launch System.',
      'Following a development-test failure, led the Root Cause Corrective Action, performed the actuation-engagement analysis, resolved hardware non-compliances, and presented findings to the Independent Review Team.',
      'Coordinated Critical Design Review closure and secured NASA concurrence to proceed on development-test values and restart testing.',
      'Consulted as a GN&C subject-matter expert across the wider SLS program.',
    ],
  },
  {
    id: 'opir',
    org: 'The Boeing Company',
    program: 'OPIR / HAWKEYE',
    title: 'Systems Engineering GN&C Lead',
    period: 'Oct 2019 — Oct 2020',
    year: 2019,
    points: [
      'Named GN&C lead for a proposed missile-warning satellite constellation; decomposed requirements for attitude & orbit control, command and control, and fault modes and autonomy.',
      'Delivered the GN&C product set for a successful Systems Requirements Review — initial error budgets, states-and-modes definitions, vehicle/payload coordinate frames, architecture diagrams, and preliminary analysis.',
      'Built a solar-array sizing tool (Python/MATLAB), a trajectory analysis tool suite, and a coordinate-frame definition tool; adapted a highly vetted Simulink simulation for performance validation.',
    ],
  },
  {
    id: 'gbsd',
    org: 'The Boeing Company',
    program: 'GBSD',
    title: 'Systems Engineer — Avionics, GN&C, and Software',
    period: 'May 2018 — Oct 2019',
    year: 2018,
    points: [
      'Responsible Engineer for the Guidance & Control subsystem, the Inertial Measurement Unit, and Rate/Velocity sub-components; led the effort to derive system-level GN&C requirements.',
      'Built the custom analysis stack where commercial tools fell short — a C++ sensor-dynamics model, MATLAB gravity-anomaly and processor-throughput analyses, and latency analysis.',
      'Worked across structures, VS&A, and avionics through a sled-test design process to develop a sensor fixture used in a successful sled-test run.',
      'Co-developed a Defense Logistics Agency parts-database parsing tool recognized as Company intellectual property and presented to the Boeing Technical Fellow Association.',
    ],
  },
  {
    id: 'auburn',
    org: 'Auburn University',
    program: 'Graduate Teaching',
    title: 'Dynamics Teaching Assistant',
    period: 'Aug 2016 — May 2018',
    year: 2016,
    points: [
      'Teaching assistant for freshman and sophomore aerospace dynamics — lesson planning, project development, exam proctoring, and office-hour instruction.',
    ],
  },
] as const;

export const education = [
  {
    school: 'Auburn University',
    degree: 'M.S., Aerospace Engineering',
    year: 'May 2018',
    note: 'Thesis: spacecraft trajectory design to re-discover main-belt comet P/2013 R3 following its YORP-driven breakup.',
  },
  {
    school: 'Tuskegee University',
    degree: 'B.S., Aerospace Engineering',
    year: 'May 2015',
    note: null,
  },
] as const;

export const recognition = [
  { year: '2024', text: 'IMU trade study presented to the Boeing chief technology officer, influencing enterprise procurement strategy.' },
  { year: '2024', text: 'Invention disclosure filed for a coordinate-frame tool.' },
  { year: '2023', text: 'NASA concurrence secured to proceed on development-test values and restart SLS actuation testing.' },
  { year: '2018', text: 'Selected to present Company-IP parts-database tool to the Boeing Technical Fellow Association.' },
  { year: '—', text: 'Completed the All-Source Position, Navigation, and Control course at UCLA.' },
  { year: '—', text: 'Member, American Astronautical Society.' },
] as const;

export const clearance = 'Secret' as const;

export const languages = [
  'C++17',
  'Python',
  'MATLAB / Simulink',
  'JavaScript / TypeScript',
  'HTML / CSS',
  'Arduino',
] as const;

/* --- What inbound the site is trying to attract. Drives /contact. --- */
export const engagements = [
  {
    title: 'Technical advisory',
    body: 'GN&C architecture review, inertial navigation and sensor-fusion trade studies, error-budget definition, and independent assessment of navigation performance claims.',
  },
  {
    title: 'AI-native engineering practice',
    body: 'Standing up orchestrated agent teams inside real engineering organizations — with the verification discipline that makes their output admissible in a safety-critical setting.',
  },
  {
    title: 'Speaking & writing',
    body: 'Talks and long-form analysis on autonomy, navigation, the space economy, and what provable safety has to mean before learned components fly.',
  },
] as const;
