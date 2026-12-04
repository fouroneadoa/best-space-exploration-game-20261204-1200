// PERIAPSIS — route simulation. One fixed-step model drives both the playable
// game and the staged screenshot scenes, so every number on screen is computed
// from the same events (fuel ledger, AU, air, hull, crew, storm, discoveries).
import {
  SYSTEMS, CREW, DISCOVERIES, SCAN_SYSTEMS, LAND_SYSTEMS,
  START_FUEL, BURN_COST, SCAN_COST, LAND_COST, BURN_DV, LATE_DV,
  JETTISON_AU, JETTISON_VALUE, BURN_AIR, START_AIR, START_HULL, SEED,
} from './config.js';
import { mulberry32 } from './random.js';

export const STEP = 1 / 60;
export const LEG_DIST = 100; // distance units per leg
export const WINDOW_OPEN = 25; // window opens when dist < 25
export const WINDOW_CLOSE = 6; // window closes at closest approach
export const STORM_START = 28; // storm hours out at departure

export function discoveriesToLeg(legIndex) {
  // Discoveries from systems already flown (system number <= legIndex):
  // during leg 23 (system 24) that is 28 of 30; after arrival it is 30.
  return DISCOVERIES.filter((d) => d.system <= legIndex).length;
}
export function surveyValue() {
  return DISCOVERIES.reduce((sum, d) => sum + d.value, 0);
}
export function surveyValueToLeg(legIndex) {
  return DISCOVERIES.filter((d) => d.system <= legIndex).reduce((sum, d) => sum + d.value, 0);
}

// The 18 feats the hard run earns, each with the milestone that unlocks it.
// The other 6 (PERFECT WINDOW, FUEL MISER, NO WASTED LITRE, FULL LEDGER,
// THREE BURNS ONE LEG, RADIATION WALKER) are stretch goals the hard run
// does not reach — the next run's work.
export const FEAT_MILESTONES = [
  ['FIRST BURN', (r) => r.burns >= 1],
  ['SLINGSHOT ACE', (r) => r.burns >= 5],
  ['DEEP SCAN', (r) => r.scans >= 6],
  ['COLD LANDING', (r) => r.landings >= 1],
  ['DEAD RECKONING', (r) => r.au >= 10],
  ['CHOIR LISTENER', (r) => r.discoveries >= 10],
  ['GOLD RUSH', (r) => surveyValueToLeg(r.leg) >= 500],
  ['THE LONG COAST', (r) => r.leg >= 12],
  ['SILENT MILE', (r) => r.drifts >= 1],
  ['TIDE READER', (r) => r.anomalies >= 20],
  ['GATEKEEPER', (r) => r.leg >= 20],
  ['FAR LIGHT', (r) => r.au >= 30],
  ['VELVET DARK', (r) => r.discoveries >= 20],
  ['THE LAST COAST', (r) => r.leg >= 23],
  ['CREW OF THREE', (r) => r.crewAlive === 3],
  ['THIRTY FINDS', (r) => r.discoveries >= 30],
  ['STORM RIDER', (r) => r.over === 'arrived'],
  ['ARRIVAL', (r) => r.over === 'arrived'],
];

export class Route {
  constructor(seed = SEED) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.rng = mulberry32(this.seed);
    this.leg = 0; // 0-based index into SYSTEMS; 24 legs total
    this.fuel = START_FUEL;
    this.air = START_AIR;
    this.hull = START_HULL;
    this.crew = CREW.map((c) => ({ ...c, alive: true }));
    this.au = 0;
    this.burns = 0;
    this.scans = 0;
    this.landings = 0;
    this.jettisoned = false;
    this.holds = 0;
    this.drifts = 0;
    this.storm = STORM_START;
    this.log = ['DEPARTED SOL GATE — 240 L, 24 SYSTEMS.'];
    this.over = null; // 'arrived' | 'stranded' | 'storm' | 'air' | 'hull'
    this.phase = 'title';
    this.startLegFlight();
  }

  get system() { return SYSTEMS[this.leg]; }
  get crewAlive() { return this.crew.filter((c) => c.alive).length; }
  get discoveries() { return discoveriesToLeg(this.leg); }
  // 2 anomalies per burn leg, 0 per drift leg: 20 x 2 = 40 total.
  get anomalies() { return this.burns * 2; }

  // Feats whose milestone this run has already reached (18 at arrival).
  featsEarned() {
    return FEAT_MILESTONES.filter(([, test]) => test(this)).map(([name]) => name);
  }

  startLegFlight() {
    const rng = this.rng;
    this.flight = {
      dist: LEG_DIST,
      speed: 5,
      lateral: 0,
      thrust: 0,
      steer: 0,
      flame: 0,
      windowOpen: false,
      windowDecided: false,
      scanned: false,
      landed: false,
      // 3 debris chunks crossing the lane this leg (seeded).
      debris: [0, 1, 2].map(() => ({ x: (rng() * 2 - 1) * 0.9, z: 30 + rng() * 60, hit: false })),
    };
  }

  // --- decisions (each priced; each updates the ledger) ---
  burn() {
    const f = this.flight;
    if (!f.windowOpen || f.windowDecided || this.system.kind !== 'burn') return false;
    f.windowDecided = true;
    f.flame = 1;
    this.fuel -= BURN_COST;
    this.air -= BURN_AIR;
    this.au += BURN_DV;
    this.burns += 1;
    this.log.push(`SYS ${this.leg + 1} ${this.system.world}: BURN −${BURN_COST} L → +${BURN_DV.toFixed(1)} AU`);
    return true;
  }

  hold() {
    const f = this.flight;
    if (!f.windowOpen || f.windowDecided || this.system.kind !== 'burn') return false;
    f.windowDecided = true;
    this.fuel -= BURN_COST;
    this.air -= BURN_AIR;
    this.au += LATE_DV;
    this.burns += 1;
    this.holds += 1;
    this.storm -= 2;
    this.log.push(`SYS ${this.leg + 1} ${this.system.world}: LATE BURN −${BURN_COST} L → +${LATE_DV.toFixed(1)} AU`);
    return true;
  }

  scan() {
    const f = this.flight;
    if (f.scanned || f.dist > 40 || this.fuel < SCAN_COST + BURN_COST) return false;
    f.scanned = true;
    this.fuel -= SCAN_COST;
    this.scans += 1;
    const sys = this.system;
    this.log.push(`SYS ${this.leg + 1} ${sys.world}: SCAN −${SCAN_COST} L — ${sys.yield.toUpperCase()}`);
    return true;
  }

  land() {
    const f = this.flight;
    if (!f.scanned || f.landed || !this.system.land || this.fuel < LAND_COST) return false;
    f.landed = true;
    this.fuel -= LAND_COST;
    this.landings += 1;
    this.log.push(`SYS ${this.leg + 1} ${this.system.world}: LANDED −${LAND_COST} L — ${this.system.yield.toUpperCase()}`);
    return true;
  }

  jettison() {
    if (this.jettisoned || this.fuel >= 40) return false;
    this.jettisoned = true;
    this.au += JETTISON_AU;
    this.log.push(`JETTISONED 1 SAMPLE −$${JETTISON_VALUE} → +${JETTISON_AU.toFixed(1)} AU`);
    return true;
  }

  // --- fixed-step flight ---
  step(dt, input) {
    if (this.over || this.phase !== 'fly') return;
    const f = this.flight;
    const sys = this.system;
    f.thrust = input.thrust;
    f.steer = input.steer;
    f.speed = Math.min(11, Math.max(2.5, f.speed + f.thrust * dt * 6));
    f.dist -= f.speed * dt;
    f.lateral = Math.max(-1, Math.min(1, f.lateral + f.steer * dt * 1.4));
    if (f.flame > 0) f.flame = Math.max(0, f.flame - dt * 1.5);

    // Periapsis window: open while closing in, shut at closest approach.
    if (sys.kind === 'burn' && !f.windowDecided) {
      if (f.dist < WINDOW_OPEN && f.dist > WINDOW_CLOSE) f.windowOpen = true;
      else if (f.dist <= WINDOW_CLOSE && f.windowOpen) {
        // Window passed undecided: auto late burn (same price, a third of the range).
        this.hold();
        f.windowOpen = false;
      }
    }

    // Debris: a chunk crossing the lane hurts the hull.
    for (const d of f.debris) {
      d.z -= f.speed * dt;
      if (!d.hit && d.z < 2 && d.z > -2 && Math.abs(d.x - f.lateral) < 0.09) {
        d.hit = true;
        this.hull = Math.max(0, this.hull - 2);
        this.log.push(`SYS ${this.leg + 1}: DEBRIS STRIKE −2 HULL`);
      }
    }

    // Jettison offered when fuel runs low.
    if (this.fuel < 40 && !this.jettisoned && input.jettison) this.jettison();
    if (input.burn) this.burn();
    if (input.hold) this.hold();
    if (input.scan) this.scan();
    if (input.land) this.land();

    if (this.fuel <= 0) { this.over = 'stranded'; return; }
    if (this.air <= 0) { this.over = 'air'; return; }
    if (this.hull <= 0) { this.over = 'hull'; return; }
    if (this.storm < 0) { this.over = 'storm'; return; }

    if (f.dist <= 0) this.finishLeg();
  }

  finishLeg() {
    const sys = this.system;
    if (sys.kind === 'drift') this.drifts += 1;
    if (sys.hazard) {
      this.hull = Math.max(0, this.hull + sys.hazard.hull);
      if (sys.hazard.crew) {
        const lost = this.crew.find((c) => c.name.includes(sys.hazard.crew.split(' ')[1]));
        if (lost) lost.alive = false;
        this.log.push(`SYS ${this.leg + 1} ${sys.world}: ${sys.hazard.crew} LOST`);
      } else {
        // Keep the log line inside the panel: drop the hull tail when the note is long.
        const line = `SYS ${this.leg + 1} ${sys.world}: ${sys.hazard.note} — HULL ${this.hull}%`;
        this.log.push(line.length <= 38 ? line : `SYS ${this.leg + 1} ${sys.world}: ${sys.hazard.note}`);
      }
    }
    // Storm advances 1 h per leg, +1 h per drift leg (coasting wastes time).
    this.storm -= 1 + (sys.kind === 'drift' ? 1 : 0);
    this.leg += 1;
    if (this.leg >= SYSTEMS.length) {
      this.over = 'arrived';
      this.phase = 'debrief';
      this.log.push(`ARRIVED VELA GATE — ${this.au.toFixed(1)} AU, ${this.fuel} L LEFT`);
      return;
    }
    this.startLegFlight();
  }

  // Fuel ledger, computed from events (must sum to START_FUEL).
  ledger() {
    const burnLitres = this.burns * BURN_COST;
    const scanLitres = this.scans * SCAN_COST;
    const landLitres = this.landings * LAND_COST;
    return {
      start: START_FUEL,
      burns: this.burns, burnLitres,
      scans: this.scans, scanLitres,
      landings: this.landings, landLitres,
      reserve: this.fuel,
      spent: burnLitres + scanLitres + landLitres,
      check: burnLitres + scanLitres + landLitres + this.fuel,
    };
  }

  // --- scripted hard run (for screenshots): fly the route to `legIndex`
  // with the planned decisions, leaving the periapsis window OPEN at that leg.
  scriptToLeg(legIndex) {
    this.reset();
    this.phase = 'fly';
    for (let i = 0; i < legIndex; i += 1) {
      const sys = SYSTEMS[i];
      this.flight.dist = WINDOW_OPEN - 1;
      this.flight.windowOpen = sys.kind === 'burn';
      if (SCAN_SYSTEMS.includes(i + 1)) this.scan();
      if (sys.kind === 'burn') this.burn();
      if (LAND_SYSTEMS.includes(i + 1)) this.land();
      if (sys.jettison && this.fuel < 40) this.jettison();
      // Fly the leg out without further input.
      this.flight.dist = 0;
      this.finishLeg();
      if (this.over) break;
    }
    // Stage the target leg with its window open and decision pending.
    const sys = SYSTEMS[this.leg];
    this.flight.dist = 14;
    this.flight.windowOpen = sys.kind === 'burn';
    this.flight.windowDecided = false;
    this.flight.lateral = 0.12;
    this.phase = 'fly';
    return this;
  }

  // Script the whole route to arrival (for the debrief shot).
  scriptToArrival() {
    this.scriptToLeg(SYSTEMS.length - 1);
    const sys = SYSTEMS[this.leg];
    if (SCAN_SYSTEMS.includes(this.leg + 1)) this.scan();
    if (sys.kind === 'burn') this.burn();
    if (LAND_SYSTEMS.includes(this.leg + 1)) this.land();
    this.flight.dist = 0;
    this.finishLeg();
    return this;
  }
}
