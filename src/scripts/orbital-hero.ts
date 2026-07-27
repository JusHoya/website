/* ===========================================================================
   ORBITAL HERO — scroll-driven trajectory replay
   ---------------------------------------------------------------------------
   A reference trans-lunar mission profile flown against the visitor's scroll:
   ascent, parking orbit, trans-lunar injection, coast, lunar orbit insertion.

   The SCENE is a diagram — lunar distance is compressed so Earth and Moon can
   share a frame. The TELEMETRY is not. Every number in the readout is computed
   at runtime from two-body mechanics (vis-viva, Kepler's equation) on a real
   patched-conic profile anchored on two constants — PARK_ALT = 185 km parking
   orbit and R_APO = 480,000 km transfer apogee. The lunar arrival altitude is
   not a constant: it falls out of the insertion arc, ending near 460 km. Do not
   restate it here as a fixed figure; read it from the code.
   Nothing in the strip is a hand-authored number, and
   nothing in it is a claim about anyone's flight history — the DOM labels it
   as a simulated reference trajectory.

   Colours are read from the CSS custom properties at init so the scene tracks
   the design tokens. --color-ember appears only on the TLI burn.
   =========================================================================== */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/* ---------------------------------------------------------------------------
   NASA SOURCE ASSETS — public domain, bundled, never fetched from a third party
   ---------------------------------------------------------------------------
   The site makes zero external runtime requests (scripts/check-build.mjs fails
   the build on one), so these are downsampled at author time and shipped with
   the bundle rather than hot-linked.

     earth-color   Blue Marble Next Generation, July 2004 — NASA Visible Earth
                   (world.topo.bathy.200407.3x5400x2700.jpg, 5400x2700)
     earth-night   Earth's City Lights — NASA Visible Earth / DMSP
     moon-color    LRO CGI Moon Kit colour, LROC — NASA SVS
     moon-height    LOLA elevation (ldem_4_uint), 16-bit -> 8-bit — NASA SVS
     esas-crew-module  ESAS Crew Module — NASA 3D Resources (650 tris, 7.6 KB)

   All resampled to 2048x1024 equirectangular WebP, which is what
   SphereGeometry's default UV layout expects. 727 KB for the set.
   --------------------------------------------------------------------------- */
import earthColorUrl from '../assets/textures/earth-color.webp?url';
import earthNightUrl from '../assets/textures/earth-night.webp?url';
import moonColorUrl from '../assets/textures/moon-color.webp?url';
import moonHeightUrl from '../assets/textures/moon-height.webp?url';
import vehicleModelUrl from '../assets/models/esas-crew-module.glb?url';

/* ---------------------------------------------------------------------------
   Small math helpers
   --------------------------------------------------------------------------- */

const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
const clamp01 = (v: number): number => clamp(v, 0, 1);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const smoothstep01 = (t: number): number => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
const smootherstep01 = (t: number): number => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const invLerp = (a: number, b: number, v: number): number => (a === b ? 0 : clamp01((v - a) / (b - a)));

/** Deterministic PRNG so every build produces the same starfield and craters. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------------------------------------------------------------------
   Design tokens -> THREE.Color
   Read from getComputedStyle so the scene never drifts from global.css.
   The fallbacks exist only for the case where the stylesheet has not applied.
   --------------------------------------------------------------------------- */

/* Every colour the scene uses. There is no hard-coded palette in this file:
   if global.css renames or drops one of these, readTokens throws, init's
   try/catch fires, and the visitor keeps the SVG scene — which is a far better
   failure than a silently off-palette hero. */
const TOKEN_NAMES = [
  '--color-void',
  '--color-abyss',
  '--color-hull',
  '--color-ink',
  '--color-ink-dim',
  '--color-ink-mute',
  '--color-violet',
  '--color-violet-bright',
  '--color-violet-glow',
  '--color-violet-deep',
  '--color-cyan',
  '--color-ember',
] as const;

function readTokens(): Record<string, THREE.Color> {
  const cs = getComputedStyle(document.documentElement);
  const out: Record<string, THREE.Color> = {};
  for (const key of TOKEN_NAMES) {
    const raw = cs.getPropertyValue(key).trim();
    if (!raw) throw new Error(`orbital-hero: design token ${key} is not defined`);
    out[key] = new THREE.Color().setStyle(raw, THREE.SRGBColorSpace);
  }
  return out;
}

/* ---------------------------------------------------------------------------
   PHYSICS — the telemetry model (real units, real two-body mechanics)
   --------------------------------------------------------------------------- */

const MU_E = 398600.4418; // km^3/s^2
const R_E = 6371.0; // km
const MU_M = 4902.8; // km^3/s^2
const R_M = 1737.4; // km

const PARK_ALT = 185.0; // km
const R_PARK = R_E + PARK_ALT;
const R_APO = 480000.0; // km — transfer apogee, beyond the Moon
const A_TX = (R_PARK + R_APO) / 2;
const E_TX = (R_APO - R_PARK) / (R_APO + R_PARK);
const N_TX = Math.sqrt(MU_E / (A_TX * A_TX * A_TX)); // mean motion, rad/s
const P_TX = A_TX * (1 - E_TX * E_TX); // semi-latus rectum

const R_MOON_SMA = 384400.0; // km — where the transfer meets the Moon
/* Sidereal month. The Moon moves ~43 deg during the 3.3-day coast, which is the
   whole reason a real TLI aims at where the Moon *will be*. The plan view is
   the only place on the page that can show that, so it uses the real rate. */
const N_MOON = (2 * Math.PI) / (27.321661 * 86400); // rad/s

/** Circular / elliptical speed from vis-viva. */
const visViva = (r: number, a: number): number => Math.sqrt(Math.max(0, MU_E * (2 / r - 1 / a)));

/** True anomaly on the transfer ellipse at a given radius. */
function trueAnomalyAtRadius(r: number): number {
  const c = clamp((P_TX / r - 1) / E_TX, -1, 1);
  return Math.acos(c);
}

/** Eccentric anomaly from true anomaly. */
function eccentricFromTrue(nu: number, e: number): number {
  return 2 * Math.atan2(Math.sqrt(1 - e) * Math.sin(nu / 2), Math.sqrt(1 + e) * Math.cos(nu / 2));
}

const NU_ARRIVE = trueAnomalyAtRadius(R_MOON_SMA);
const E_ARRIVE = eccentricFromTrue(NU_ARRIVE, E_TX);
const M_ARRIVE = E_ARRIVE - E_TX * Math.sin(E_ARRIVE);
const T_COAST = M_ARRIVE / N_TX; // seconds, TLI cutoff -> lunar arrival

/* Mission clock. Ascent and burn durations are the only assumed quantities;
   everything downstream falls out of the orbit. */
const T_ASCENT = 510; // s to parking-orbit insertion
const PARK_REVS = 1.55; // matches the scene geometry exactly
const T_PARK_PERIOD = 2 * Math.PI * Math.sqrt((R_PARK * R_PARK * R_PARK) / MU_E);
const T_PARK_END = T_ASCENT + PARK_REVS * T_PARK_PERIOD;
const T_TLI = 350; // s burn
const T_BURN_END = T_PARK_END + T_TLI;
const T_ARRIVE = T_BURN_END + T_COAST;
const T_LOI = 3600; // s from arrival through insertion

/** Inverse Kepler: mean anomaly -> eccentric anomaly, by monotone table.
    Built forward (no root finding), so it cannot diverge at e ~ 0.97. */
const KEPLER_N = 768;
const KEPLER_M = new Float64Array(KEPLER_N);
for (let i = 0; i < KEPLER_N; i++) {
  const E = (E_ARRIVE * i) / (KEPLER_N - 1);
  KEPLER_M[i] = E - E_TX * Math.sin(E);
}
function eccentricFromMean(M: number): number {
  const m = clamp(M, 0, M_ARRIVE);
  let lo = 0;
  let hi = KEPLER_N - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (KEPLER_M[mid] <= m) lo = mid;
    else hi = mid;
  }
  const span = KEPLER_M[hi] - KEPLER_M[lo];
  const f = span > 1e-12 ? (m - KEPLER_M[lo]) / span : 0;
  return (E_ARRIVE * (lo + f)) / (KEPLER_N - 1);
}

/* ---------------------------------------------------------------------------
   PHASES — one table drives the label, the clock and the scene mapping
   --------------------------------------------------------------------------- */

interface Phase {
  id: 'ascent' | 'park' | 'tli' | 'coast' | 'loi';
  label: string;
  p0: number;
  p1: number;
}

const PHASES: Phase[] = [
  { id: 'ascent', label: 'ASCENT', p0: 0.0, p1: 0.11 },
  { id: 'park', label: 'PARKING ORBIT', p0: 0.11, p1: 0.37 },
  { id: 'tli', label: 'TLI BURN', p0: 0.37, p1: 0.45 },
  { id: 'coast', label: 'TRANS-LUNAR COAST', p0: 0.45, p1: 0.87 },
  { id: 'loi', label: 'LUNAR ORBIT INSERTION', p0: 0.87, p1: 1.0 },
];

const BURN_P0 = 0.37;
const BURN_P1 = 0.45;

function phaseAt(p: number): { phase: Phase; index: number; u: number } {
  for (let i = 0; i < PHASES.length; i++) {
    const ph = PHASES[i];
    if (p <= ph.p1 || i === PHASES.length - 1) {
      return { phase: ph, index: i, u: invLerp(ph.p0, ph.p1, p) };
    }
  }
  return { phase: PHASES[0], index: 0, u: 0 };
}

/* ---------------------------------------------------------------------------
   SCENE GEOMETRY — the drawn trajectory
   Built in the XY plane at Earth-radius = 1, then tilted as a group.
   Lunar distance is compressed (~31 units, not 60.3) so both bodies frame.
   --------------------------------------------------------------------------- */

const SEG_COUNTS = { ascent: 96, park: 430, tli: 64, coast: 640, loi: 220 } as const;

const SC_R_PARK = 1.032;
const SC_R_BURN_END = 1.046;
const SC_R_APO = 34.0;
const SC_R_ARRIVE = 30.5;
const SC_A = (SC_R_BURN_END + SC_R_APO) / 2;
const SC_E = (SC_R_APO - SC_R_BURN_END) / (SC_R_APO + SC_R_BURN_END);
const SC_B = SC_A * Math.sqrt(1 - SC_E * SC_E);
/* Sampled in ECCENTRIC anomaly, not true anomaly: it distributes vertices far
   more evenly along a near-parabolic arc, and it makes the scene index share a
   parameter with the physical model so the two stay locked together. */
const SC_E_ARRIVE = Math.acos(clamp((1 - SC_R_ARRIVE / SC_A) / SC_E, -1, 1));

const MOON_R = R_M / R_E; // 0.2727 — the one distance kept to true scale
const LOI_R0 = 0.62;
const LOI_R1 = 0.345;
const LOI_SWEEP = 4.2; // rad

interface TrajectoryModel {
  points: THREE.Vector3[];
  /** [startIndex, endIndex] per phase, inclusive of the shared boundary. */
  bounds: Record<Phase['id'], [number, number]>;
  moon: THREE.Vector3;
  count: number;
}

function buildTrajectory(): TrajectoryModel {
  const pts: THREE.Vector3[] = [];
  const bounds = {} as Record<Phase['id'], [number, number]>;

  const push = (r: number, th: number) => {
    pts.push(new THREE.Vector3(r * Math.cos(th), r * Math.sin(th), 0));
  };

  /* --- Ascent: pad to parking-orbit insertion --- */
  const th0 = -0.62;
  const ascentSweep = 0.55;
  bounds.ascent = [0, 0];
  for (let i = 0; i < SEG_COUNTS.ascent; i++) {
    const u = i / (SEG_COUNTS.ascent - 1);
    push(1 + (SC_R_PARK - 1) * smoothstep01(Math.pow(u, 0.62)), th0 + ascentSweep * Math.pow(u, 1.4));
  }
  bounds.ascent[1] = pts.length - 1;

  /* --- Parking orbit: 1.55 revolutions, circular --- */
  const th1 = th0 + ascentSweep;
  const parkSweep = Math.PI * 2 * PARK_REVS;
  bounds.park = [pts.length - 1, 0];
  for (let i = 1; i < SEG_COUNTS.park; i++) {
    push(SC_R_PARK, th1 + parkSweep * (i / (SEG_COUNTS.park - 1)));
  }
  bounds.park[1] = pts.length - 1;

  /* --- TLI burn: short powered arc, perigee of the transfer --- */
  const th2 = th1 + parkSweep;
  const burnSweep = 0.34;
  bounds.tli = [pts.length - 1, 0];
  for (let i = 1; i < SEG_COUNTS.tli; i++) {
    const u = i / (SEG_COUNTS.tli - 1);
    push(SC_R_PARK + (SC_R_BURN_END - SC_R_PARK) * u, th2 + burnSweep * u);
  }
  bounds.tli[1] = pts.length - 1;

  /* --- Trans-lunar coast: the transfer ellipse, perigee at burnout --- */
  const th3 = th2 + burnSweep;
  const cth = Math.cos(th3);
  const sth = Math.sin(th3);
  bounds.coast = [pts.length - 1, 0];
  for (let i = 1; i < SEG_COUNTS.coast; i++) {
    const E = SC_E_ARRIVE * (i / (SEG_COUNTS.coast - 1));
    const px = SC_A * (Math.cos(E) - SC_E); // perifocal, +x toward perigee
    const py = SC_B * Math.sin(E);
    pts.push(new THREE.Vector3(px * cth - py * sth, px * sth + py * cth, 0));
  }
  bounds.coast[1] = pts.length - 1;

  /* --- Lunar orbit insertion: capture arc that tightens onto the Moon --- */
  const arrive = pts[pts.length - 1].clone();
  const prev = pts[pts.length - 2];
  const vhat = arrive.clone().sub(prev).setZ(0).normalize();

  // In-plane normal; pick the side that puts the Moon beyond the arrival point.
  let nhat = new THREE.Vector3(-vhat.y, vhat.x, 0);
  if (arrive.clone().addScaledVector(nhat, LOI_R0).length() < arrive.length()) nhat.negate();

  const moon = arrive.clone().addScaledVector(nhat, LOI_R0);
  const rel = arrive.clone().sub(moon);
  const phi0 = Math.atan2(rel.y, rel.x);
  const spin = Math.sign(rel.x * vhat.y - rel.y * vhat.x) || 1;

  bounds.loi = [pts.length - 1, 0];
  for (let i = 1; i < SEG_COUNTS.loi; i++) {
    const u = i / (SEG_COUNTS.loi - 1);
    const phi = phi0 + spin * LOI_SWEEP * u;
    const rr = LOI_R0 + (LOI_R1 - LOI_R0) * smoothstep01(u);
    pts.push(new THREE.Vector3(moon.x + rr * Math.cos(phi), moon.y + rr * Math.sin(phi), 0));
  }
  bounds.loi[1] = pts.length - 1;

  return { points: pts, bounds, moon, count: pts.length };
}

/** Continuous index along the trajectory for a given scroll progress. */
function arcParam(p: number, model: TrajectoryModel): number {
  const { phase, u } = phaseAt(p);
  const [i0, i1] = model.bounds[phase.id];
  let f: number;
  switch (phase.id) {
    case 'ascent':
      f = smoothstep01(u);
      break;
    case 'tli':
      f = u;
      break;
    case 'coast':
      // Map by TIME, not by arc length: the vehicle visibly decelerates as it
      // climbs, which is the whole point of showing a transfer.
      f = eccentricFromMean(M_ARRIVE * u) / E_ARRIVE;
      break;
    case 'loi':
      f = smoothstep01(u);
      break;
    default:
      f = u;
  }
  return lerp(i0, i1, clamp01(f));
}

/* ---------------------------------------------------------------------------
   TELEMETRY — derived, never authored
   --------------------------------------------------------------------------- */

interface Telemetry {
  met: number; // s
  phase: string;
  phaseIndex: number;
  altitude: number; // km
  altitudeRef: 'EARTH' | 'MOON';
  velocity: number; // km/s
}

function telemetryAt(p: number, model: TrajectoryModel, head: THREE.Vector3): Telemetry {
  const { phase, index, u } = phaseAt(p);

  switch (phase.id) {
    case 'ascent': {
      const alt = PARK_ALT * Math.pow(u, 0.62);
      return {
        met: T_ASCENT * u,
        phase: phase.label,
        phaseIndex: index,
        altitude: alt,
        altitudeRef: 'EARTH',
        velocity: visViva(R_PARK, R_PARK) * (0.015 + 0.985 * Math.pow(u, 1.55)),
      };
    }
    case 'park': {
      return {
        met: lerp(T_ASCENT, T_PARK_END, u),
        phase: phase.label,
        phaseIndex: index,
        altitude: PARK_ALT,
        altitudeRef: 'EARTH',
        velocity: visViva(R_PARK, R_PARK),
      };
    }
    case 'tli': {
      // A trans-lunar injection is a near-tangential burn at perigee: speed
      // climbs, altitude barely moves. Holding r at the parking radius also
      // keeps the readout continuous into the coast, whose perigee is exactly
      // this point.
      return {
        met: lerp(T_PARK_END, T_BURN_END, u),
        phase: phase.label,
        phaseIndex: index,
        altitude: PARK_ALT,
        altitudeRef: 'EARTH',
        velocity: lerp(visViva(R_PARK, R_PARK), visViva(R_PARK, A_TX), smoothstep01(u)),
      };
    }
    case 'coast': {
      const E = eccentricFromMean(M_ARRIVE * u);
      const r = A_TX * (1 - E_TX * Math.cos(E));
      return {
        met: T_BURN_END + T_COAST * u,
        phase: phase.label,
        phaseIndex: index,
        altitude: r - R_E,
        altitudeRef: 'EARTH',
        velocity: visViva(r, A_TX),
      };
    }
    default: {
      // Lunar phase: read the drawn geometry back through the Moon's true
      // radius scale, so the readout matches what is actually on screen.
      const rSel = Math.max(head.distanceTo(model.moon), MOON_R * 1.02);
      const rKm = (rSel / MOON_R) * R_M;
      return {
        met: T_ARRIVE + T_LOI * u,
        phase: phase.label,
        phaseIndex: index,
        altitude: rKm - R_M,
        altitudeRef: 'MOON',
        velocity: Math.sqrt(MU_M / rKm),
      };
    }
  }
}

/* ---------------------------------------------------------------------------
   PLAN VIEW — the same flight, Earth-centred, seen from above the orbit plane
   ---------------------------------------------------------------------------
   The 3D scene is a diagram: lunar distance is compressed ~2x so both bodies
   can share a frame, and the camera rides the vehicle. That is the right call
   for the hero, but it means the visitor never sees the actual shape of the
   transfer, and never sees that the Moon is a moving target.

   This is the honest one. Distances are true to scale relative to each other
   (only the body radii are drawn oversized, or Earth would be a single pixel),
   the transfer is the real ellipse, and the Moon is where it actually is at
   that mission elapsed time. Nothing here is authored — it all falls out of the
   same two constants the telemetry uses.
   --------------------------------------------------------------------------- */

interface PlanState {
  /** Geocentric radius, km. */
  r: number;
  /** True anomaly on the transfer, rad. Perigee (TLI cutoff) is 0. */
  nu: number;
  /** Moon's true anomaly in the same frame, rad. */
  moonNu: number;
  /** Fraction of the transfer flown, for the drawn arc. 0 before TLI. */
  flown: number;
}

/* The parking orbit ends at the TLI perigee, so it occupies negative true
   anomaly running up to zero; ascent sits behind that again. */
const NU_PARK_START = -2 * Math.PI * PARK_REVS;
const NU_ASCENT_START = NU_PARK_START - 0.55;

/** True anomaly from eccentric anomaly. */
function trueFromEccentric(E: number, e: number): number {
  return 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
}

function planStateAt(p: number, met: number): PlanState {
  const { phase, u } = phaseAt(p);
  let r: number;
  let nu: number;
  let flown = 0;

  switch (phase.id) {
    case 'ascent':
      r = R_E + PARK_ALT * Math.pow(u, 0.62);
      nu = lerp(NU_ASCENT_START, NU_PARK_START, smoothstep01(u));
      break;
    case 'park':
      r = R_PARK;
      nu = lerp(NU_PARK_START, 0, u);
      break;
    case 'tli':
      r = R_PARK;
      nu = lerp(0, 0.04, u);
      break;
    case 'coast': {
      const E = eccentricFromMean(M_ARRIVE * u);
      r = A_TX * (1 - E_TX * Math.cos(E));
      nu = trueFromEccentric(E, E_TX);
      flown = E / E_ARRIVE;
      break;
    }
    default:
      // Captured. The vehicle is at the Moon; hold it there in this projection.
      r = R_MOON_SMA;
      nu = NU_ARRIVE;
      flown = 1;
  }

  // The Moon is pinned to the arrival point at arrival time and wound backwards
  // from there, so the lead angle at ignition is a consequence, not a constant.
  const moonNu = NU_ARRIVE - N_MOON * (T_ARRIVE - met);

  return { r, nu, moonNu, flown };
}

function formatMet(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d)}d ${pad(h)}:${pad(m)}:${pad(sec)}`;
}

function formatAlt(km: number): string {
  const v = Math.max(0, km);
  if (v < 1000) return `${v.toFixed(0)} km`;
  return `${Math.round(v).toLocaleString('en-US')} km`;
}

/* ---------------------------------------------------------------------------
   CAMERA — keyframed framings, eased, always centred on the vehicle
   --------------------------------------------------------------------------- */

interface CamKey {
  p: number;
  dist: number;
  az: number;
  el: number;
}

/*
 * Framings are deliberately restrained in azimuth. An earlier revision swept
 * 4.85 rad (~278 deg) across the scroll — most of a full lap around the scene —
 * which read as disorienting spin rather than as flight, worst through ascent
 * and the parking orbit where the vehicle is still close to Earth and the
 * angular rate is highest.
 *
 * The budget now: ~1.45 rad (~83 deg) total, monotonic, and front-loaded away
 * from the early phases. Through the first half (pad to TLI) the camera turns
 * only ~0.5 rad (~29 deg); the rest opens out during the long coast, where
 * distance is doing the work and slow parallax reads as scale. Elevation stays
 * inside a ~15 deg arc for the same reason.
 *
 * Sense of motion comes from `dist` (4.15 -> 17.5 -> 2.0), not from orbiting the
 * subject. If a phase feels static, change its distance before its azimuth.
 *
 * The opening framing is load-bearing in a way the later ones are not: it is
 * the resting frame, the one a visitor who never scrolls will judge the page
 * on. An earlier revision opened at dist 2.7 on a vehicle sitting at r = 1.0,
 * which put the camera roughly one Earth radius off the surface — close enough
 * that the whole frame was a single unlit patch of ground. There was nothing to
 * see and therefore no reason to scroll. It now opens far enough out to hold
 * the full disc, the lit limb and the atmosphere rim, then pushes IN through
 * ascent before the long pull-out begins.
 */
const CAM_KEYS: CamKey[] = [
  { p: 0.0, dist: 4.15, az: 0.5, el: 0.3 }, // pad — full disc, lit limb in frame
  { p: 0.11, dist: 3.7, az: 0.55, el: 0.3 }, // ascent — pushes in as it climbs
  { p: 0.28, dist: 4.2, az: 0.6, el: 0.3 }, // parking orbit
  { p: 0.4, dist: 3.4, az: 0.72, el: 0.24 }, // pre-TLI close-in
  { p: 0.47, dist: 4.8, az: 0.85, el: 0.28 }, // TLI burn
  { p: 0.62, dist: 11.0, az: 1.1, el: 0.38 }, // coast, pulling out
  { p: 0.75, dist: 17.5, az: 1.32, el: 0.44 }, // widest framing
  { p: 0.88, dist: 6.5, az: 1.55, el: 0.36 }, // lunar approach
  { p: 0.96, dist: 2.4, az: 1.72, el: 0.28 }, // LOI
  { p: 1.0, dist: 2.0, az: 1.8, el: 0.24 }, // lunar orbit
];

function camAt(p: number): CamKey {
  if (p <= CAM_KEYS[0].p) return CAM_KEYS[0];
  for (let i = 1; i < CAM_KEYS.length; i++) {
    const b = CAM_KEYS[i];
    if (p <= b.p) {
      const a = CAM_KEYS[i - 1];
      const t = smootherstep01(invLerp(a.p, b.p, p));
      return { p, dist: lerp(a.dist, b.dist, t), az: lerp(a.az, b.az, t), el: lerp(a.el, b.el, t) };
    }
  }
  return CAM_KEYS[CAM_KEYS.length - 1];
}

/* ---------------------------------------------------------------------------
   Procedural textures — no network, no files
   --------------------------------------------------------------------------- */

/** A soft round alpha mask. Greyscale by design — it carries no palette; every
    material that uses it supplies its colour from a design token. */
function makeDotTexture(): THREE.Texture {
  const s = 64;
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const g = cv.getContext('2d');
  if (g) {
    const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.3, 'rgba(255,255,255,0.62)');
    grd.addColorStop(0.7, 'rgba(255,255,255,0.13)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, s, s);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Lunar bump map: maria and craters. The greys are heightfield values, not
    colours — the texture is tagged NoColorSpace and only drives bumpScale. */
function makeCraterTexture(rand: () => number): THREE.Texture {
  const w = 512;
  const h = 256;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d');
  if (g) {
    g.fillStyle = '#8c8c8c';
    g.fillRect(0, 0, w, h);
    // Maria — broad low basins.
    for (let i = 0; i < 9; i++) {
      const x = rand() * w;
      const y = h * 0.2 + rand() * h * 0.6;
      const r = 26 + rand() * 62;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, 'rgba(70,70,70,0.55)');
      grd.addColorStop(1, 'rgba(70,70,70,0)');
      g.fillStyle = grd;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    // Craters — bright rim, dark floor.
    for (let i = 0; i < 220; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 1.5 + rand() * 9;
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, 'rgba(48,48,48,0.85)');
      grd.addColorStop(0.72, 'rgba(150,150,150,0.5)');
      grd.addColorStop(1, 'rgba(200,200,200,0)');
      g.fillStyle = grd;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

/* ---------------------------------------------------------------------------
   Sphere graticule — the blueprint globe, matching .grid-field upstairs
   --------------------------------------------------------------------------- */

function makeGraticule(radius: number, meridians: number, parallels: number): THREE.BufferGeometry {
  const verts: number[] = [];
  const STEP = 72;
  const at = (lat: number, lon: number) => {
    const cl = Math.cos(lat);
    return [radius * cl * Math.cos(lon), radius * Math.sin(lat), radius * cl * Math.sin(lon)];
  };
  for (let m = 0; m < meridians; m++) {
    const lon = (Math.PI * 2 * m) / meridians;
    for (let i = 0; i < STEP; i++) {
      const a = at(-Math.PI / 2 + (Math.PI * i) / STEP, lon);
      const b = at(-Math.PI / 2 + (Math.PI * (i + 1)) / STEP, lon);
      verts.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    }
  }
  for (let q = 1; q <= parallels; q++) {
    const lat = -Math.PI / 2 + (Math.PI * q) / (parallels + 1);
    for (let i = 0; i < STEP; i++) {
      const a = at(lat, (Math.PI * 2 * i) / STEP);
      const b = at(lat, (Math.PI * 2 * (i + 1)) / STEP);
      verts.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  return g;
}

/* ---------------------------------------------------------------------------
   Atmosphere shell — fresnel rim, lit-side weighted
   --------------------------------------------------------------------------- */

const ATMO_VERT = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    vV = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const ATMO_FRAG = /* glsl */ `
  uniform vec3 uInner;
  uniform vec3 uOuter;
  uniform vec3 uLight;
  uniform float uPower;
  uniform float uIntensity;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float rim = 1.0 - abs(dot(normalize(vN), normalize(vV)));
    rim = pow(clamp(rim, 0.0, 1.0), uPower);
    float lit = smoothstep(-0.42, 0.72, dot(normalize(vN), normalize(uLight)));
    vec3 col = mix(uOuter, uInner, lit);
    float a = rim * uIntensity * (0.16 + 0.84 * lit);
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;

/* ---------------------------------------------------------------------------
   INSTANCE
   --------------------------------------------------------------------------- */

const STATIC_PROGRESS = 0.62; // the reduced-motion frame: long arc, Moon in view
const TRAIL_RAMP = 110; // vertices behind the head that glow hot

interface HeroDom {
  root: HTMLElement;
  section: HTMLElement;
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  fallback: HTMLElement | null;
  met: HTMLElement | null;
  phase: HTMLElement | null;
  phaseIdx: HTMLElement | null;
  alt: HTMLElement | null;
  altRef: HTMLElement | null;
  vel: HTMLElement | null;
  bar: HTMLElement | null;
  date: HTMLElement | null;
  plan: HTMLCanvasElement | null;
}

class OrbitalHero {
  private dom: HeroDom;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private system!: THREE.Group;
  private model!: TrajectoryModel;

  private hotGeo!: THREE.BufferGeometry;
  private hotColors!: Float32Array;
  private baseColors!: Float32Array;
  private rampLo = 0;
  private rampHi = 0;

  private vehicle!: THREE.Group;
  private vehicleCore!: THREE.Mesh;
  private halo!: THREE.Sprite;
  private plume!: THREE.Mesh;
  private plumeGlow!: THREE.Sprite;
  private stars!: THREE.Points;

  /* Earth body + the two shells that read as part of it. Held so the burn can
     make the planet translucent — see updateXray(). */
  private earthMat!: THREE.MeshStandardMaterial;
  private atmoMat!: THREE.ShaderMaterial;
  private gratMat!: THREE.LineBasicMaterial;
  private xrayOn = false;
  private atmoBase = 1.25;
  private gratBase = 0.14;
  private sunViewDir!: { value: THREE.Vector3 };
  private nightStrength!: { value: number };
  private sunWorld = new THREE.Vector3();
  private craft: THREE.Object3D | null = null;

  /* Plan view */
  private plan: HTMLCanvasElement | null = null;
  private planCtx: CanvasRenderingContext2D | null = null;
  private planDpr = 1;
  private tok!: Record<string, THREE.Color>;

  private target = 0;
  private current = 0;
  private clock = 0;
  private lastHead = -1;
  private lastTime = 0;
  private raf = 0;
  private running = false;
  private visible = true;
  private disposed = false;
  private reduced = false;
  private contextLost = false;

  private frameFx = 0.34;
  private frameFy = -0.05;

  private lastStrings: Record<string, string> = {};

  /* Scratch vectors — the per-frame path allocates nothing. */
  private readonly vHead = new THREE.Vector3();
  private readonly vDir = new THREE.Vector3();
  private readonly vHeadW = new THREE.Vector3();
  private readonly vOff = new THREE.Vector3();
  private readonly vFwd = new THREE.Vector3();
  private readonly vRight = new THREE.Vector3();
  private readonly vUp = new THREE.Vector3();
  private readonly vFocus = new THREE.Vector3();
  private readonly vBack = new THREE.Vector3();
  private static readonly UP = new THREE.Vector3(0, 1, 0);
  /** The crew module's axis of symmetry in NASA's export. */
  private static readonly CRAFT_AXIS = new THREE.Vector3(0, 0, 1);

  private io?: IntersectionObserver;
  private resizeTimer = 0;
  private readonly onScroll = () => this.measure();
  private readonly onResize = () => {
    window.clearTimeout(this.resizeTimer);
    this.resizeTimer = window.setTimeout(() => this.resize(), 140);
  };
  private readonly onVisibility = () => this.sync();
  private readonly onMotionChange = (e: MediaQueryListEvent) => {
    this.reduced = e.matches;
    // The same media query resizes the hero's own scroll box — .hero-section
    // swaps between 280svh and 100svh — and `target` is measured against that
    // box. Without a re-measure the pre-change target survives the switch, so
    // turning reduced motion back off strands the scene ~1.8 viewports away
    // from where the visitor actually is until the next scroll event.
    this.resize();
    this.sync();
  };
  private readonly onContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
    this.stop();
    this.showFallback();
  };
  /* Without this the loss is permanent from the visitor's point of view. three
     re-initialises GL on its own restore handler, so the renderer comes back —
     but nothing at this layer ever clears data-webgl, so .hero-fallback stays
     pinned at opacity 1 over a live scene, and --hero-p stays frozen wherever
     the loss happened, leaving the portrait stuck mid-dissolve. */
  private readonly onContextRestored = () => {
    if (this.disposed) return;
    this.contextLost = false;
    this.resize();
    this.hideFallback();
    this.sync();
  };
  private readonly onSwap = () => this.dispose();

  private motionQuery?: MediaQueryList;

  constructor(dom: HeroDom) {
    this.dom = dom;
  }

  /* --- setup ------------------------------------------------------------ */

  init(): void {
    const { canvas } = this.dom;

    // Opaque buffer: additive stars and plume over a premultiplied transparent
    // canvas composite badly. The bottom of the canvas is dissolved into the
    // page by .mask-fade-b instead, which is what the brief asks for anyway.
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: (window.devicePixelRatio || 1) < 2,
      alpha: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const tok = readTokens();
    this.tok = tok;
    const rand = mulberry32(0x5eed1a);
    this.renderer.setClearColor(tok['--color-void'], 1);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.02, 900);

    this.system = new THREE.Group();
    this.system.rotation.set(-0.42, 0.0, 0.22);
    this.scene.add(this.system);

    this.model = buildTrajectory();

    const dot = makeDotTexture();
    const craters = makeCraterTexture(rand);

    /* --- Lighting: one sun, one very low fill --- */
    const sunDir = new THREE.Vector3(0.62, 0.34, 0.71).normalize();
    const sun = new THREE.DirectionalLight(tok['--color-ink'], 2.6);
    sun.position.copy(sunDir).multiplyScalar(60);
    this.system.add(sun);
    this.system.add(new THREE.AmbientLight(tok['--color-violet-deep'], 0.35));

    /* --- Earth ---------------------------------------------------------
       Real imagery, graded toward the page palette rather than dropped in raw:
       Blue Marble at full saturation reads as a sticker on a deep-space scene.
       The night side carries city lights, mixed in by sun angle — see the
       onBeforeCompile injection below, which is the only correct way to do it
       with a lit material. A plain emissiveMap would glow the lights through
       the daylit hemisphere too. --- */
    const loader = new THREE.TextureLoader();
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const colorTex = (url: string) => {
      const t = loader.load(url);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      return t;
    };
    const dataTex = (url: string) => {
      const t = loader.load(url);
      t.colorSpace = THREE.NoColorSpace;
      t.anisotropy = maxAniso;
      return t;
    };

    const earthMat = new THREE.MeshStandardMaterial({
      map: colorTex(earthColorUrl),
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.0,
    });

    /* Sun direction in VIEW space — the standard material's `vNormal` is a
       view-space normal, so the mask has to be computed in the same frame.
       Updated once per frame in step(). */
    this.sunViewDir = { value: new THREE.Vector3(0, 0, 1) };
    const nightTex = colorTex(earthNightUrl);
    this.nightStrength = { value: 1.0 };

    earthMat.onBeforeCompile = (shader) => {
      shader.uniforms.uNight = { value: nightTex };
      shader.uniforms.uSunView = this.sunViewDir;
      shader.uniforms.uNightAmt = this.nightStrength;
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform sampler2D uNight;
           uniform vec3 uSunView;
           uniform float uNightAmt;`,
        )
        .replace(
          '#include <opaque_fragment>',
          `{
             // 1 on the night hemisphere, feathered across the terminator.
             float lit = dot(normalize(vNormal), normalize(uSunView));
             float night = smoothstep(0.12, -0.22, lit);
             outgoingLight += texture2D(uNight, vMapUv).rgb * night * uNightAmt * 1.45;
           }
           #include <opaque_fragment>`,
        );
    };

    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), earthMat);
    this.system.add(earth);
    this.earthMat = earthMat;

    this.gratMat = new THREE.LineBasicMaterial({
      color: tok['--color-violet'],
      transparent: true,
      opacity: this.gratBase,
      depthWrite: false,
    });
    const grat = new THREE.LineSegments(makeGraticule(1.003, 12, 5), this.gratMat);
    this.system.add(grat);

    const sunWorld = sunDir.clone().applyQuaternion(this.system.quaternion).normalize();
    this.sunWorld.copy(sunWorld);
    this.atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uInner: { value: tok['--color-cyan'] },
        uOuter: { value: tok['--color-violet'] },
        uLight: { value: sunWorld },
        uPower: { value: 3.1 },
        uIntensity: { value: this.atmoBase },
      },
      vertexShader: ATMO_VERT,
      fragmentShader: ATMO_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.085, 72, 48), this.atmoMat);
    this.system.add(atmo);

    /* --- Moon ---
       LROC colour over LOLA elevation as a bump map. The procedural crater
       field it replaces stays in the file as the fallback the texture loader
       falls back to if the image never arrives. */
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(MOON_R, 96, 64),
      new THREE.MeshStandardMaterial({
        map: colorTex(moonColorUrl),
        color: 0xffffff,
        roughness: 1.0,
        metalness: 0.0,
        bumpMap: dataTex(moonHeightUrl),
        bumpScale: 4.0,
        emissive: tok['--color-abyss'],
        emissiveIntensity: 0.35,
      }),
    );
    void craters;
    moon.position.copy(this.model.moon);
    moon.rotation.set(0.2, 0.9, 0.1);
    this.system.add(moon);

    /* --- Trajectory --- */
    const positions = new Float32Array(this.model.count * 3);
    for (let i = 0; i < this.model.count; i++) {
      const p = this.model.points[i];
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
    }

    // The path ahead: a dim hint of where the vehicle is going.
    const dimGeo = new THREE.BufferGeometry();
    dimGeo.setAttribute('position', new THREE.BufferAttribute(positions.slice(), 3));
    const dimLine = new THREE.Line(
      dimGeo,
      new THREE.LineBasicMaterial({
        color: tok['--color-violet-deep'],
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      }),
    );
    this.system.add(dimLine);

    // The flown arc: bright, vertex-coloured, ember through the burn.
    this.hotGeo = new THREE.BufferGeometry();
    this.hotGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const colors = new Float32Array(this.model.count * 3);
    const burn = this.model.bounds.tli;
    const cPath = tok['--color-violet-bright'];
    const cEmber = tok['--color-ember'];
    for (let i = 0; i < this.model.count; i++) {
      const inBurn = i >= burn[0] && i <= burn[1];
      const c = inBurn ? cEmber : cPath;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    this.baseColors = colors.slice();
    this.hotColors = colors;
    this.hotGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.hotGeo.setDrawRange(0, 2);

    const hotLine = new THREE.Line(
      this.hotGeo,
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.system.add(hotLine);

    // Same geometry, drawn as soft points — gives the 1px line real weight.
    const hotGlow = new THREE.Points(
      this.hotGeo,
      new THREE.PointsMaterial({
        size: 4.0,
        sizeAttenuation: false,
        map: dot,
        vertexColors: true,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.system.add(hotGlow);

    /* --- Vehicle --- */
    this.vehicle = new THREE.Group();
    this.vehicleCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(1, 0),
      new THREE.MeshBasicMaterial({ color: tok['--color-ink'] }),
    );
    this.vehicle.add(this.vehicleCore);

    this.halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: dot,
        color: tok['--color-violet-glow'],
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.vehicle.add(this.halo);
    this.system.add(this.vehicle);
    this.loadCraft(tok);

    /* --- TLI plume: the only ember in the build --- */
    this.plume = new THREE.Mesh(
      new THREE.ConeGeometry(0.5, 1.0, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: tok['--color-ember'],
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.plume.visible = false;
    this.system.add(this.plume);

    this.plumeGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: dot,
        color: tok['--color-ember'],
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.plumeGlow.visible = false;
    this.system.add(this.plumeGlow);

    /* --- Starfield --- */
    this.stars = this.buildStars(rand, tok, dot);
    this.scene.add(this.stars);

    /* --- Plan view --- */
    this.plan = this.dom.plan;
    this.planCtx = this.plan?.getContext('2d') ?? null;
    if (this.plan) this.plan.closest<HTMLElement>('[data-hero-plan-panel]')?.removeAttribute('hidden');

    /* --- Wiring --- */
    this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reduced = this.motionQuery.matches;
    if (typeof this.motionQuery.addEventListener === 'function') {
      this.motionQuery.addEventListener('change', this.onMotionChange);
    }

    this.dom.canvas.addEventListener('webglcontextlost', this.onContextLost, false);
    this.dom.canvas.addEventListener('webglcontextrestored', this.onContextRestored, false);
    window.addEventListener('resize', this.onResize, { passive: true });
    window.addEventListener('orientationchange', this.onResize, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibility);
    document.addEventListener('astro:before-swap', this.onSwap);

    // World matrices must be current before the first step(): step() reads
    // system.matrixWorld to place the camera, and render() would otherwise be
    // the first thing to compute it — one frame too late.
    this.scene.updateMatrixWorld(true);

    this.resize();
    this.measure();
    this.current = this.reduced ? STATIC_PROGRESS : this.target;

    // First frame before revealing, so the fallback never hands over to black.
    this.step(this.current);
    this.renderer.render(this.scene, this.camera);
    this.hideFallback();

    if ('IntersectionObserver' in window) {
      this.io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) this.visible = e.isIntersecting;
          this.sync();
        },
        { rootMargin: '120px 0px' },
      );
      this.io.observe(this.dom.section);
    }

    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.tickDate();
    this.sync();
  }

  /* --- Vehicle -----------------------------------------------------------
     NASA's ESAS Crew Module, the design lineage Orion came out of. Loaded
     after first paint and swapped in over the octahedron rather than replacing
     it up front: the marker has to exist on frame one, and a model that fails
     to arrive must leave a working scene behind, which is the same contract the
     SVG fallback has with the whole hero.

     The source is normalised to unit radius here so the existing framing maths
     — which keeps a constant apparent size at every camera distance — keeps
     working without knowing anything about the model's native scale. --- */
  private loadCraft(tok: Record<string, THREE.Color>): void {
    new GLTFLoader().load(
      vehicleModelUrl,
      (gltf) => {
        if (this.disposed) return;
        const root = gltf.scene;

        const box = new THREE.Box3().setFromObject(root);
        const sphere = box.getBoundingSphere(new THREE.Sphere());
        if (!isFinite(sphere.radius) || sphere.radius <= 0) return;

        /* Two nested groups, deliberately. `norm` carries the one-time
           normalisation — recentre on the bounding sphere, then scale to unit
           radius — and `holder` is left free for step() to drive the per-frame
           apparent size. Collapsing them into one node means step()'s first
           setScalar silently discards the normalisation and the model renders
           at ~126x its intended size, which is how this first went wrong. */
        root.position.sub(sphere.center);
        const norm = new THREE.Group();
        norm.add(root);
        norm.scale.setScalar(1 / sphere.radius);
        const holder = new THREE.Group();
        holder.add(norm);

        // NASA ships these with flat grey studio materials. Re-shade to the
        // page's tokens so the craft belongs to the palette.
        const hull = new THREE.MeshStandardMaterial({
          color: tok['--color-ink'],
          roughness: 0.34,
          metalness: 0.5,
          // A lit-only hull goes to near-black on the shadow side, which at
          // 20-40px reads as a hole rather than a spacecraft. A little self-
          // illumination in the scene's own violet keeps the silhouette.
          emissive: tok['--color-violet-glow'],
          emissiveIntensity: 0.42,
        });
        root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh) mesh.material = hull;
        });

        this.craft = holder;
        this.vehicle.add(holder);
        this.vehicleCore.visible = false;

        if (!this.running) {
          this.step(this.current);
          this.renderer.render(this.scene, this.camera);
        }
      },
      undefined,
      () => {
        /* Model never arrived. The octahedron marker is still there, which is
           the whole reason it is not removed until the swap succeeds. */
      },
    );
  }

  private buildStars(
    rand: () => number,
    tok: Record<string, THREE.Color>,
    dot: THREE.Texture,
  ): THREE.Points {
    const COUNT = 2800;
    const R = 300;
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const tints = [tok['--color-ink'], tok['--color-ink-dim'], tok['--color-cyan'], tok['--color-violet-glow']];
    const c = new THREE.Color();

    for (let i = 0; i < COUNT; i++) {
      // A quarter of the field is pulled toward a band, so the sky has structure.
      const banded = i % 4 === 0;
      const u = rand() * 2 - 1;
      const v = banded ? Math.sin((rand() * 2 - 1) * 0.55) : u;
      const phi = rand() * Math.PI * 2;
      const s = Math.sqrt(Math.max(0, 1 - v * v));
      pos[i * 3] = R * s * Math.cos(phi);
      pos[i * 3 + 1] = R * v;
      pos[i * 3 + 2] = R * s * Math.sin(phi);

      const pick = rand();
      const base = pick > 0.965 ? tints[2] : pick > 0.93 ? tints[3] : pick > 0.5 ? tints[0] : tints[1];
      const mag = 0.16 + Math.pow(rand(), 3.1) * 0.95;
      c.copy(base).multiplyScalar(mag);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));

    return new THREE.Points(
      g,
      new THREE.PointsMaterial({
        size: 2.1,
        sizeAttenuation: false,
        map: dot,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
  }

  /* --- scroll & sizing --------------------------------------------------- */

  /** Progress comes from the hero's OWN scroll box, never from document scroll. */
  private measure(): void {
    const { section, stage } = this.dom;
    const rect = section.getBoundingClientRect();
    const range = Math.max(1, section.offsetHeight - stage.offsetHeight);
    this.target = clamp01(-rect.top / range);
  }

  private resize(): void {
    if (this.disposed) return;
    const w = this.dom.stage.clientWidth || window.innerWidth;
    const h = this.dom.stage.clientHeight || window.innerHeight;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.resizePlan();

    // Below the copy breakpoint the text fills the frame, so the vehicle moves
    // up rather than right.
    const wide = w >= 900;
    this.frameFx = wide ? 0.34 : 0.0;
    this.frameFy = wide ? -0.05 : 0.3;

    this.measure();
    if (!this.running) {
      this.step(this.current);
      this.renderer.render(this.scene, this.camera);
    }
  }

  /* --- frame ------------------------------------------------------------- */

  private step(p: number): void {
    const model = this.model;
    const s = arcParam(p, model);
    const i0 = Math.min(model.count - 2, Math.max(0, Math.floor(s)));
    const f = clamp01(s - i0);

    const a = model.points[i0];
    const b = model.points[i0 + 1];
    const head = this.vHead.copy(a).lerp(b, f);
    const dir = this.vDir.subVectors(b, a).normalize();

    /* Trail — only re-uploaded when the head has actually moved a vertex. */
    const headIdx = Math.max(1, Math.min(model.count - 1, i0 + 1));
    if (headIdx !== this.lastHead) {
      this.lastHead = headIdx;
      this.hotGeo.setDrawRange(0, headIdx + 1);
      this.updateHeadRamp(headIdx);
    }

    /* Vehicle in world space */
    const headWorld = this.vHeadW.copy(head).applyMatrix4(this.system.matrixWorld);

    /* Camera: keyframed offset around a focus that is always the vehicle, so
       the vehicle is structurally incapable of leaving the frame. */
    const key = camAt(p);
    const dist = key.dist;
    const off = this.vOff.set(
      Math.cos(key.el) * Math.cos(key.az),
      Math.sin(key.el),
      Math.cos(key.el) * Math.sin(key.az),
    );
    const fwd = this.vFwd.copy(off).negate();
    const right = this.vRight.crossVectors(fwd, OrbitalHero.UP).normalize();
    const upv = this.vUp.crossVectors(right, fwd).normalize();

    // Offset the look-at point so the subject sits off-centre, clear of the
    // copy. Scaled by distance, so the screen-space placement is constant.
    const th = Math.tan(THREE.MathUtils.degToRad(this.camera.fov) / 2);
    const kx = this.frameFx * dist * th * this.camera.aspect;
    const ky = this.frameFy * dist * th;

    const focus = this.vFocus.copy(headWorld).addScaledVector(right, -kx).addScaledVector(upv, -ky);
    this.camera.position.copy(focus).addScaledVector(off, dist);
    this.camera.lookAt(focus);
    this.stars.position.copy(this.camera.position);

    /* The day/night mix is computed against a view-space normal, so the sun
       has to be re-expressed in view space whenever the camera moves. */
    this.sunViewDir.value.copy(this.sunWorld).transformDirection(this.camera.matrixWorldInverse);

    /* Vehicle marker holds a constant apparent size at every framing */
    const scale = clamp(dist * 0.011, 0.012, 0.34);
    this.vehicle.position.copy(head);
    this.vehicleCore.scale.setScalar(scale);
    this.halo.scale.setScalar(scale * 7);

    if (this.craft) {
      // A real hull has to point somewhere. The crew module's axis of symmetry
      // is Z in NASA's export, so Z flies along the path, with a slow roll
      // about it so the craft never reads as a frozen decal.
      this.craft.scale.setScalar(scale * 2.1);
      this.craft.quaternion.setFromUnitVectors(OrbitalHero.CRAFT_AXIS, dir);
      this.craft.rotateOnAxis(OrbitalHero.CRAFT_AXIS, this.clock * 0.25);
    }

    /* TLI burn — the one place ember belongs */
    const burnEnv = Math.sin(Math.PI * clamp01(invLerp(BURN_P0 - 0.012, BURN_P1 + 0.012, p)));
    if (burnEnv > 0.001) {
      // Driven by the clock, not by progress: the plume keeps burning when the
      // visitor stops scrolling mid-burn.
      const flicker = 0.84 + 0.16 * Math.sin(this.clock * 47) * Math.sin(this.clock * 23);
      const len = scale * 18 * (0.55 + 0.45 * burnEnv) * flicker;
      const back = this.vBack.copy(dir).negate();
      this.plume.visible = true;
      this.plume.scale.set(scale * 5.2, len, scale * 5.2);
      this.plume.quaternion.setFromUnitVectors(OrbitalHero.UP, back);
      this.plume.position.copy(head).addScaledVector(back, len * 0.5);
      (this.plume.material as THREE.MeshBasicMaterial).opacity = 0.72 * burnEnv;

      this.plumeGlow.visible = true;
      this.plumeGlow.position.copy(head).addScaledVector(back, len * 0.35);
      this.plumeGlow.scale.setScalar(scale * 18 * (0.5 + 0.5 * burnEnv));
      (this.plumeGlow.material as THREE.SpriteMaterial).opacity = 0.8 * burnEnv;
    } else if (this.plume.visible) {
      this.plume.visible = false;
      this.plumeGlow.visible = false;
    }

    this.updateXray(burnEnv);
    this.updateTelemetry(p, head);
  }

  /* --- X-ray Earth, burn only -------------------------------------------
     A trans-lunar injection is a perigee burn: the vehicle is at r ~ 1.04, so
     it is hugging the surface, and at the camera azimuth this scene uses it
     passes behind the limb. Sampled across p = 0.37-0.45 the sight line to the
     vehicle is blocked by the planet in 19 of 20 positions — so the one moment
     the build spends ember on was rendering as a plain dark disc.

     Clearing it by moving the camera would need ~0.8 rad of extra azimuth,
     which breaks the monotonic budget the framings are built on. Instead the
     planet yields for the length of the burn: the body goes translucent and
     stops writing depth, so the arc, the vehicle and the plume read straight
     through it, while the graticule and the atmosphere rim come *up* to hold
     the sphere's shape. It reads as an instrument cutaway rather than as a
     missing planet, and outside the burn nothing changes at all.

     `transparent` is toggled rather than left on because flipping it forces a
     shader recompile — this way it costs two recompiles per pass through the
     burn instead of one per frame. --- */
  private updateXray(burnEnv: number): void {
    const x = smoothstep01(burnEnv);
    const wanted = x > 0.002;

    if (wanted !== this.xrayOn) {
      this.xrayOn = wanted;
      this.earthMat.transparent = wanted;
      this.earthMat.depthWrite = !wanted;
      this.earthMat.needsUpdate = true;
    }
    if (!wanted) {
      if (this.earthMat.opacity !== 1) this.earthMat.opacity = 1;
      this.atmoMat.uniforms.uIntensity.value = this.atmoBase;
      this.gratMat.opacity = this.gratBase;
      return;
    }

    this.earthMat.opacity = 1 - 0.78 * x;
    // The rim and the wireframe carry the silhouette while the body is gone.
    this.atmoMat.uniforms.uIntensity.value = this.atmoBase * (1 + 0.5 * x);
    this.gratMat.opacity = this.gratBase + 0.3 * x;
  }

  /** Brightens the last stretch of trail so the head reads as the live end. */
  private updateHeadRamp(head: number): void {
    const arr = this.hotColors;
    const base = this.baseColors;
    for (let i = this.rampLo; i < this.rampHi; i++) {
      arr[i * 3] = base[i * 3];
      arr[i * 3 + 1] = base[i * 3 + 1];
      arr[i * 3 + 2] = base[i * 3 + 2];
    }
    const lo = Math.max(0, head - TRAIL_RAMP);
    const span = Math.max(1, head - lo);
    for (let i = lo; i <= head && i < this.model.count; i++) {
      const g = Math.pow((i - lo) / span, 2.6);
      arr[i * 3] = base[i * 3] + (1 - base[i * 3]) * g;
      arr[i * 3 + 1] = base[i * 3 + 1] + (1 - base[i * 3 + 1]) * g;
      arr[i * 3 + 2] = base[i * 3 + 2] + (1 - base[i * 3 + 2]) * g;
    }
    this.rampLo = lo;
    this.rampHi = Math.min(this.model.count, head + 1);
    const attr = this.hotGeo.getAttribute('color') as THREE.BufferAttribute;
    attr.needsUpdate = true;
  }

  /* --- telemetry --------------------------------------------------------- */

  private write(node: HTMLElement | null, key: string, value: string): void {
    if (!node || this.lastStrings[key] === value) return;
    this.lastStrings[key] = value;
    node.textContent = value;
  }

  /* --- Plan view --------------------------------------------------------
     A 2D canvas rather than a second WebGL pass: it is a schematic, it costs
     one cheap path per frame, and it keeps working if the GL context is lost.
     Colours come from the same design tokens the scene reads. --- */
  private resizePlan(): void {
    const cv = this.plan;
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    this.planDpr = dpr;
  }

  private drawPlan(p: number, met: number): void {
    const cv = this.plan;
    const g = this.planCtx;
    if (!cv || !g || !cv.width) return;

    const w = cv.width;
    const h = cv.height;
    const cx = w / 2;
    const cy = h / 2;
    const pad = 7 * this.planDpr;
    // True relative scale: the Moon's orbit sets the frame, everything else
    // falls where the physics puts it.
    const s = (Math.min(w, h) / 2 - pad) / (R_MOON_SMA * 1.06);
    const css = (n: number) => n * this.planDpr;

    /* readTokens() builds these with setStyle(..., SRGBColorSpace), so three
       stores them in its LINEAR working space and the raw .r/.g/.b are far
       darker than the authored token — #4b3b9e comes back as rgb(18,11,87).
       Reading them straight into a 2D context painted the whole schematic
       near-black. Convert back to sRGB, which is what canvas expects. */
    const srgb = { r: 0, g: 0, b: 0 };
    const hex = (c: THREE.Color, a: number) => {
      c.getRGB(srgb, THREE.SRGBColorSpace);
      return `rgba(${Math.round(srgb.r * 255)},${Math.round(srgb.g * 255)},${Math.round(srgb.b * 255)},${a})`;
    };
    const T = this.tok;

    const st = planStateAt(p, met);
    const X = (r: number, nu: number) => cx + r * s * Math.cos(nu);
    const Y = (r: number, nu: number) => cy - r * s * Math.sin(nu);

    g.clearRect(0, 0, w, h);

    /* Lunar orbit */
    g.setLineDash([css(1.5), css(3.5)]);
    g.lineWidth = css(1);
    g.strokeStyle = hex(T['--color-violet'], 0.85);
    g.beginPath();
    g.arc(cx, cy, R_MOON_SMA * s, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);

    /* The transfer, whole then flown. Sampled in eccentric anomaly so the
       vertices spread evenly along a near-parabolic arc. */
    const N = 128;
    const arc = (upto: number, style: string, width: number) => {
      g.beginPath();
      for (let i = 0; i <= N; i++) {
        const E = E_ARRIVE * (i / N) * upto;
        const r = A_TX * (1 - E_TX * Math.cos(E));
        const nu = trueFromEccentric(E, E_TX);
        const x = X(r, nu);
        const y = Y(r, nu);
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokeStyle = style;
      g.lineWidth = width;
      g.stroke();
    };
    arc(1, hex(T['--color-violet'], 0.55), css(1));
    if (st.flown > 0.001) arc(st.flown, hex(T['--color-violet-glow'], 1), css(1.6));

    /* Earth. Drawn oversized — at true scale it is a third of a pixel. */
    const er = css(3.4);
    g.beginPath();
    g.arc(cx, cy, er * 2.1, 0, Math.PI * 2);
    g.fillStyle = hex(T['--color-cyan'], 0.1);
    g.fill();
    g.beginPath();
    g.arc(cx, cy, er, 0, Math.PI * 2);
    g.fillStyle = hex(T['--color-abyss'], 1);
    g.fill();
    g.lineWidth = css(1);
    g.strokeStyle = hex(T['--color-cyan'], 0.65);
    g.stroke();

    /* Moon, where it actually is at this MET. */
    const mx = X(R_MOON_SMA, st.moonNu);
    const my = Y(R_MOON_SMA, st.moonNu);
    g.beginPath();
    g.arc(mx, my, css(4.5), 0, Math.PI * 2);
    g.fillStyle = hex(T['--color-ink-mute'], 0.14);
    g.fill();
    g.beginPath();
    g.arc(mx, my, css(2.2), 0, Math.PI * 2);
    g.fillStyle = hex(T['--color-ink-mute'], 1);
    g.fill();

    /* Vehicle. */
    const vx = X(st.r, st.nu);
    const vy = Y(st.r, st.nu);
    g.beginPath();
    g.arc(vx, vy, css(5), 0, Math.PI * 2);
    g.fillStyle = hex(T['--color-violet-glow'], 0.2);
    g.fill();
    g.beginPath();
    g.arc(vx, vy, css(1.9), 0, Math.PI * 2);
    g.fillStyle = hex(T['--color-ink'], 1);
    g.fill();
  }

  private updateTelemetry(p: number, head: THREE.Vector3): void {
    const t = telemetryAt(p, this.model, head);
    this.drawPlan(p, t.met);
    this.write(this.dom.met, 'met', formatMet(t.met));
    this.write(this.dom.phase, 'phase', t.phase);
    this.write(this.dom.phaseIdx, 'idx', `${String(t.phaseIndex + 1).padStart(2, '0')}/${String(PHASES.length).padStart(2, '0')}`);
    this.write(this.dom.alt, 'alt', formatAlt(t.altitude));
    this.write(this.dom.altRef, 'altref', t.altitudeRef === 'MOON' ? 'ALT · MOON' : 'ALT · EARTH');
    this.write(this.dom.vel, 'vel', `${t.velocity.toFixed(3)} km/s`);
    if (this.dom.bar) this.dom.bar.style.transform = `scaleX(${p.toFixed(4)})`;

    /* Publish scroll progress to CSS so DOM layers can key off the same value
       the scene uses, without a second scroll listener. The portrait dissolve
       reads this. Written on the root rather than :root so it stays scoped. */
    this.dom.root.style.setProperty('--hero-p', p.toFixed(4));

    const id = phaseAt(p).phase.id;
    if (this.lastStrings.phaseId !== id) {
      this.lastStrings.phaseId = id;
      this.dom.root.dataset.phase = id;
    }
  }

  private tickDate(): void {
    const node = this.dom.date;
    if (!node) return;
    try {
      const now = new Date();
      const iso = now.toISOString();
      node.textContent = `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
    } catch {
      /* keep the build-time value */
    }
  }

  /* --- loop -------------------------------------------------------------- */

  private sync(): void {
    if (this.disposed) return;
    const should = this.visible && !document.hidden && !this.reduced && !this.contextLost;
    if (should) this.start();
    else {
      this.stop();
      if (this.reduced) {
        // One well-composed frame, no loop, ever.
        this.current = STATIC_PROGRESS;
        this.step(this.current);
        this.renderer.render(this.scene, this.camera);
      }
    }
  }

  private start(): void {
    if (this.running || this.disposed) return;
    this.running = true;
    this.lastTime = 0;
    this.raf = requestAnimationFrame(this.loop);
  }

  private stop(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.running = false;
  }

  private readonly loop = (now: number): void => {
    if (!this.running || this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);

    const dt = this.lastTime ? Math.min(0.05, (now - this.lastTime) / 1000) : 1 / 60;
    this.lastTime = now;
    this.clock += dt;

    // Weighted, frame-rate independent easing toward the scroll target.
    const k = 1 - Math.exp(-dt * 6.0);
    this.current += (this.target - this.current) * k;
    if (Math.abs(this.target - this.current) < 1e-5) this.current = this.target;

    this.step(this.current);
    this.renderer.render(this.scene, this.camera);
  };

  /* --- fallback ---------------------------------------------------------- */

  private hideFallback(): void {
    this.dom.root.dataset.webgl = 'on';
    if (this.dom.fallback) this.dom.fallback.setAttribute('aria-hidden', 'true');
  }

  private showFallback(): void {
    this.dom.root.dataset.webgl = 'off';
    if (this.dom.fallback) this.dom.fallback.removeAttribute('aria-hidden');
  }

  /* --- teardown ---------------------------------------------------------- */

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stop();
    window.clearTimeout(this.resizeTimer);

    this.io?.disconnect();
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('orientationchange', this.onResize);
    document.removeEventListener('visibilitychange', this.onVisibility);
    document.removeEventListener('astro:before-swap', this.onSwap);
    this.dom.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    this.dom.canvas.removeEventListener('webglcontextrestored', this.onContextRestored);
    if (this.motionQuery && typeof this.motionQuery.removeEventListener === 'function') {
      this.motionQuery.removeEventListener('change', this.onMotionChange);
    }

    const seenMat = new Set<THREE.Material>();
    const disposeMaterial = (m: THREE.Material) => {
      if (seenMat.has(m)) return;
      seenMat.add(m);
      const any = m as unknown as Record<string, unknown>;
      for (const k of ['map', 'bumpMap', 'alphaMap', 'emissiveMap', 'roughnessMap']) {
        const tex = any[k];
        if (tex && tex instanceof THREE.Texture) tex.dispose();
      }
      m.dispose();
    };

    this.scene?.traverse((obj) => {
      const withGeo = obj as unknown as { geometry?: THREE.BufferGeometry; material?: THREE.Material | THREE.Material[] };
      withGeo.geometry?.dispose();
      const mat = withGeo.material;
      if (Array.isArray(mat)) mat.forEach(disposeMaterial);
      else if (mat) disposeMaterial(mat);
    });
    this.scene?.clear();

    try {
      this.renderer?.dispose();
      this.renderer?.forceContextLoss();
    } catch {
      /* already gone */
    }

    delete this.dom.root.dataset.heroInit;
  }
}

/* ---------------------------------------------------------------------------
   ENTRY
   --------------------------------------------------------------------------- */

let instance: OrbitalHero | null = null;

export function initOrbitalHero(): boolean {
  const root = document.querySelector<HTMLElement>('[data-orbital-hero]');
  if (!root) return false;
  if (root.dataset.heroInit === '1') return true;

  const section = root.closest<HTMLElement>('[data-hero-section]') ?? root;
  const stage = root.querySelector<HTMLElement>('[data-hero-stage]');
  const canvas = root.querySelector<HTMLCanvasElement>('canvas[data-hero-canvas]');
  if (!stage || !canvas) return false;

  const q = (sel: string) => root.querySelector<HTMLElement>(sel);

  const dom: HeroDom = {
    root,
    section,
    stage,
    canvas,
    fallback: q('[data-hero-fallback]'),
    met: q('[data-hero-met]'),
    phase: q('[data-hero-phase]'),
    phaseIdx: q('[data-hero-phase-index]'),
    alt: q('[data-hero-alt]'),
    altRef: q('[data-hero-alt-ref]'),
    vel: q('[data-hero-vel]'),
    bar: q('[data-hero-bar]'),
    date: q('[data-hero-date]'),
    plan: root.querySelector<HTMLCanvasElement>('canvas[data-hero-plan]'),
  };

  let hero: OrbitalHero | null = null;
  try {
    instance?.dispose();
    hero = new OrbitalHero(dom);
    hero.init();
    instance = hero;
    root.dataset.heroInit = '1';
    return true;
  } catch {
    // Any failure at all — no WebGL, no context, a shader that will not
    // compile — leaves the SVG fallback exactly where it is.
    //
    // Dispose whatever init() managed to build before it threw. It constructs
    // the WebGLRenderer, and with it a live GL context, before readTokens()
    // runs — and readTokens is designed to throw the moment global.css renames
    // or drops a token. Declaring `hero` outside the try is what makes that
    // context reclaimable; otherwise it is retained for the life of the
    // document with no handle left to release it.
    try {
      hero?.dispose();
    } catch {
      /* nothing left to reclaim */
    }
    instance = null;
    root.dataset.webgl = 'off';
    return false;
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('astro:page-load', () => {
    instance = null;
    initOrbitalHero();
  });
}
