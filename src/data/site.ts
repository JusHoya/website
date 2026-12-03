/* ===========================================================================
   SITE CONSTANTS — single source of truth for identity, navigation, and the
   structured résumé. Components import from here; no page hardcodes a fact.

   DISCLOSURE BOUNDARY: everything below is either printed on Melvin's own
   distributed résumé or published in a public github.com/JusHoya repository.
   No proprietary, export-controlled, or classified content appears anywhere in
   this repository. Program names used here (GBSD, OPIR, HAWKEYE, SLS, Kestrel)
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
  { value: '5', unit: 'pgms', label: 'GN&C roles delivered', note: 'GBSD · OPIR · HAWKEYE · SLS · Kestrel' },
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
       section. Program names and titles as listed on the November 2026
       résumé (Career/_source). `resume: false` keeps an entry on /about only. --- */
export const timeline = [
  {
    id: 'kestrel',
    org: 'The Boeing Company',
    program: 'Kestrel',
    title: 'Senior Systems Engineer — Lead GN&C, Modeling & Simulation',
    period: 'May 2024 — Present',
    year: 2024,
    resume: true,
    points: [
      'Lead GN&C systems engineer responsible for developing, maintaining, and delivering flight-software navigation algorithms. Delivered two GN&C code releases.',
      'Develops the 6-DOF guidance test cases the flight algorithms are verified against, and supports GN&C flight-software qualification and hardware-in-the-loop activity.',
      'Led an IMU trade study with international supplier collaboration and briefed the results to the Boeing chief technology officer, influencing enterprise procurement strategy.',
      'IR&D technical lead (2024): a flight demonstration that raised the technology readiness level of an inertial measurement device by exposing it to in-flight dynamics.',
    ],
  },
  {
    id: 'sls',
    org: 'The Boeing Company',
    program: 'NASA Space Launch System',
    title: 'Responsible Engineer — Upper-Stage TVC Electro-Mechanical Actuation',
    period: 'Oct 2020 — Jun 2024',
    year: 2020,
    resume: true,
    points: [
      'Owned the Electro-Mechanical Actuation system within SLS Avionics. Translated system requirements into hardware, software, and interface specifications, and managed requirements and verification closure in DOORS / DNG and MBSE.',
      'After a development-test failure, led the Root Cause Corrective Action, performed the actuation-engagement analysis, resolved the hardware non-compliances, briefed the Independent Review Team, and secured NASA concurrence to restart testing.',
      'Coordinated Critical Design Review closure. Monitored supplier performance against integration and compliance requirements, and directed component testing, test procedures, and drawings across multiple sites.',
    ],
  },
  {
    id: 'opir',
    org: 'The Boeing Company',
    program: 'OPIR Missile-Warning Constellation / HAWKEYE',
    title: 'GN&C Systems Engineering Lead',
    period: 'Oct 2019 — Oct 2020',
    year: 2019,
    resume: true,
    points: [
      'Named GN&C lead 17 months after joining Boeing. Thread lead for attitude and orbit control, command and control, and fault modes and autonomy requirements.',
      'Delivered the GN&C product set behind a successful customer Systems Requirements Review — initial error budgets, states and modes, space-vehicle and payload coordinate frames, architecture, and preliminary analysis — and repeated it for a successful PDR on HAWKEYE.',
      'Built a solar-array sizing tool (Python / MATLAB) driven by orbit altitude and inclination, helped stand up a Simulink performance-validation simulation adapted from a heritage program, and contributed to the on-orbit payload calibration strategy.',
    ],
  },
  {
    id: 'gbsd',
    org: 'The Boeing Company',
    program: 'GBSD',
    title: 'Responsible Engineer — Guidance & Control, IMU, Rate/Velocity',
    period: 'May 2018 — Oct 2019',
    year: 2018,
    resume: true,
    points: [
      'Responsible Engineer for three subsystems. Led the derivation of system-level GN&C requirements and built the analysis behind them: a C++ sensor-dynamics model, MATLAB gravity-anomaly and processor-throughput analyses, and a latency analysis.',
      'Co-designed a sensor fixture with the structures, VS&A, and avionics teams for a successful sled test.',
      'Co-developed a parts-database tool designated Boeing intellectual property and presented it to the Boeing Technical Fellowship. Mentored new hires and tasked avionics interns.',
    ],
  },
  {
    id: 'auburn',
    org: 'Auburn University',
    program: 'Graduate Teaching',
    title: 'Dynamics Teaching Assistant',
    period: 'Aug 2016 — May 2018',
    year: 2016,
    resume: false,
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
    note: 'Graduate research: trajectories to re-discover main-belt comet P/2013 R3 after its breakup — N-body propagation, Lambert transfers, and 1,000-sample Monte Carlo.',
  },
  {
    school: 'Tuskegee University',
    degree: 'B.S., Aerospace Engineering',
    year: 'May 2015',
    note: 'Chief engineer, senior flight-vehicle design · Sigma Gamma Tau · Order of the Engineer · NCAA Division II student-athlete.',
  },
] as const;

/* --- Core competencies, as listed on the November 2026 résumé. Drives the
       /resume page; the home page keeps the depth-calibrated `capabilities`. --- */
export const competencies = [
  {
    area: 'GN&C systems',
    items: 'Pointing and knowledge error budgets and margin, requirements derivation and flow-down, states and modes, fault modes and autonomy, GN&C ICDs and interface specifications, V&V strategy (analysis, simulation, HIL)',
  },
  {
    area: 'Attitude & orbit',
    items: 'Star tracker, IMU, and reaction-wheel modeling; MEKF and error-state EKF; LinCov; Monte Carlo; Sobol sensitivity; orbit determination; formation flying (ROE, HCW); maneuver and Δv budgets',
  },
  {
    area: 'Program',
    items: 'SRR, PDR, CDR, Independent Review Team, RCCA, supplier oversight, trade studies, MBSE (Cameo), DOORS / DNG, Windchill, Jira',
  },
  {
    area: 'Tools',
    items: 'MATLAB / Simulink, Python (NumPy / SciPy), C++17 / Eigen, TypeScript, GMAT, Orekit, Git / CI',
  },
  {
    area: 'AI',
    items: 'Multi-agent engineering orchestration (Claude Code), MCP, local LLM serving (vLLM on NVIDIA DGX Spark), ONNX, Gymnasium',
  },
] as const;

/* --- Independent space-systems R&D, as on the November 2026 résumé. Each
       entry names the /work case study that carries its evidence; claims
       here must not outrun that page. --- */
export const independentWork = [
  {
    slug: 'prometheus',
    title: 'Project Prometheus — orbital-compute analysis for dawn-dusk SSO satellite formations',
    period: 'Sep 2026 — Present',
    points: [
      'Specified 43 requirements across 10 gated phases and delivered seven phases in nine days: one loop from orbit geometry to solar power, compute, radiator sizing, formation dynamics, and Δv budget for 81-satellite clusters.',
      'Beta-angle and eclipse seasons (6.6× annual energy against a 40° N ground site), converged power–thermal radiator sizing, and J2-invariant formations with passive-safety and inter-satellite-link checks. Propagation cross-checked against GMAT (<10 m) and Orekit (<100 m); 3,800+ tests.',
    ],
  },
  {
    slug: 'eris',
    title: 'eris — GN&C sensitivity and covariance-analysis testbench',
    period: 'Oct 2026 — Present',
    points: [
      'Spacecraft ADCS chain with an MEKF, time-tag replay, and estimated star-tracker misalignment and latency states, extended to joint attitude and GPS orbit determination (up to 29 states). Also flies a 15-state INS/GNSS EKF and a 33-engine booster.',
      'Every error source compared three ways — filter covariance, LinCov, and Monte Carlo — with an exactly additive variance budget and Sobol global sensitivity. 3,600+ unit and 389 end-to-end tests; 72 experiments checked against analytic oracles.',
    ],
  },
  {
    slug: 'star-reacher',
    title: 'star_reacher — deterministic 6-DOF mission simulator (open source, v0.8.0)',
    period: 'Jul — Sep 2026',
    points: [
      'C++17 / Eigen core with a Python front end: error-state EKF, Allan-deviation-checked IMU error models, harmonic gravity, SRP, third-body, DE440.',
      'Validated against GMAT and Orekit: LEO 0.015 m RMS, Molniya 0.16 m, and lunar orbit 7.2 m over 7 days. 870+ tests, four-platform CI, SHA-256 bit-identical reruns.',
    ],
  },
  {
    slug: 'selene',
    title: 'SELENE — autonomous lunar ISRU fleet coordination',
    period: 'Apr 2026 — Present',
    points: [
      'ROS 2 / Gazebo prototype: hierarchical mission decomposition, a sealed-bid task auction, Bayesian resource mapping, and per-rover state-machine autonomy behind a hardware abstraction layer. A ten-robot simulated fleet moved 94.85 kg of ledger mass in 30 minutes; 2,300+ tests.',
    ],
  },
  {
    slug: 'agent-orchestration',
    title: 'AI-native engineering method',
    period: '2025 — Present',
    points: [
      'A multi-agent framework in which a PRD with numbered exit criteria drives tiered AI agents in isolated git worktrees, and independent red-team agents try to disprove each claim before it counts. It delivered the tools above — 10,000+ automated tests — on nights and weekends.',
    ],
  },
] as const;

export const recognition = [
  { year: '2024', text: 'IMU trade study presented to the Boeing chief technology officer, influencing enterprise procurement strategy.' },
  { year: '2024', text: 'Invention disclosure filed for a coordinate-frame tool.' },
  { year: '2023', text: 'NASA concurrence secured to proceed on development-test values and restart SLS actuation testing.' },
  { year: '2018', text: 'Parts-database tool designated Boeing intellectual property, presented to the Boeing Technical Fellowship.' },
  { year: '—', text: 'Completed the All-Source Position, Navigation, and Control course at UCLA.' },
  { year: '—', text: 'Member, American Astronautical Society.' },
] as const;

export const clearance = 'Active Secret' as const;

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
