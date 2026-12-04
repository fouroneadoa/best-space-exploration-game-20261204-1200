// PERIAPSIS — configuration and route data.
// Every number the game shows is computed from this data, never typed twice:
// the fuel ledger, the AU total and the survey value all sum from these tables.
export const SEED = 7;
export const START_FUEL = 240;
export const BURN_COST = 8; // litres per periapsis burn
export const SCAN_COST = 2; // litres per orbital scan
export const LAND_COST = 14; // litres per surface landing
export const BURN_DV = 2.1; // AU bought by a burn at periapsis
export const LATE_DV = 0.7; // AU bought by a burn after the window
export const JETTISON_AU = 0.8; // AU bought by jettisoning one sample
export const JETTISON_VALUE = 40; // $ value of the jettisoned sample
export const BURN_AIR = 1; // crew-air hours burned with each burn
export const START_AIR = 34; // crew-air hours at departure
export const START_HULL = 100;

// The route: 24 systems. kind 'burn' means a periapsis window opens there;
// 'drift' means you coast through with no burn (4 drift systems, 20 burns).
// hazard: { hull: -n, crew: name|null } applied when the leg is flown.
export const SYSTEMS = [
  { name: 'MERIDIAN SHALLOWS', world: 'CALDARA', color: '#e8a34c', kind: 'burn', yield: 'ice caves' },
  { name: 'THE HOLLOW CHOIR', world: 'VESK', color: '#7fb2e8', kind: 'burn', yield: 'choir signal' },
  { name: 'EMBER REACH', world: 'PYRRHOS', color: '#e86a4c', kind: 'burn', yield: 'lava glass' },
  { name: 'DRIFT: THE LONG QUIET', world: 'NULLA', color: '#8a8fa8', kind: 'drift', yield: 'none' },
  { name: 'GLASSFALL', world: 'VITREA', color: '#a8e8d8', kind: 'burn', yield: 'glass dunes' },
  { name: 'THE IRON CHOIR', world: 'FERRUM', color: '#b8b0a0', kind: 'burn', yield: 'iron choir', hazard: { hull: -18, note: 'MICROMETEORITE SHOWER' } },
  { name: 'GREENWAKE', world: 'THALASSA', color: '#4ce88a', kind: 'burn', yield: 'kelp seas', land: true },
  { name: 'CINDERWALK', world: 'SCOUR', color: '#d8c8a8', kind: 'burn', yield: 'ash fields' },
  { name: 'THE PALE GARDEN', world: 'LUMEN', color: '#e8e8f0', kind: 'burn', yield: 'pale flora' },
  { name: 'DRIFT: DEAD RECKONING', world: 'VIGIL', color: '#6a6a80', kind: 'drift', yield: 'none' },
  { name: 'STORMHOLD', world: 'TEMPEST', color: '#e8d84c', kind: 'burn', yield: 'storm cells', hazard: { hull: -12, note: 'SOLAR FLARE' } },
  { name: 'THE GILDED DEEP', world: 'AURELIA', color: '#f0c040', kind: 'burn', yield: 'gold vents' },
  { name: 'THE COLD LEDGER', world: 'KERES', color: '#90a0c0', kind: 'burn', yield: 'cold vault', jettison: true },
  { name: 'WHISPERFIELD', world: 'MURMUR', color: '#c0a0e8', kind: 'burn', yield: 'whisper grass' },
  { name: 'THE BURNING ARCHIVE', world: 'CODEX', color: '#e8904c', kind: 'burn', yield: 'burnt archive' },
  { name: 'REDHARVEST', world: 'SANGUINE', color: '#c04040', kind: 'burn', yield: 'red grain', land: true },
  { name: 'RADIANT TOMB', world: 'HALCYON', color: '#80e0ff', kind: 'burn', yield: 'radiant tomb', hazard: { hull: -8, crew: 'M. OKAFOR', note: 'RADIATION STORM' } },
  { name: 'DRIFT: THE SILENT MILE', world: 'EREBUS', color: '#50505e', kind: 'drift', yield: 'none' },
  { name: 'THE CLOCKWORK TIDE', world: 'HOROLOGE', color: '#d8b060', kind: 'burn', yield: 'clockwork tide' },
  { name: 'PERIAPSIS GATE', world: "KESTREL'S END", color: '#ff9040', kind: 'burn', yield: 'the gate' },
  { name: 'THE FAR LIGHT', world: 'PHAROS', color: '#fff0c0', kind: 'burn', yield: 'far light' },
  { name: 'DRIFT: LAST COAST', world: 'TERMINUS', color: '#707088', kind: 'drift', yield: 'none' },
  { name: 'THE VELVET DARK', world: 'NOCTURNE', color: '#483868', kind: 'burn', yield: 'velvet dark' },
  { name: 'VELA GATE', world: 'ARRIVAL', color: '#60e0a0', kind: 'burn', yield: 'home' },
];

// 40 named anomalies, found along the route (one per scan/leg, plus drift finds).
export const ANOMALIES = [
  'SINGING COMET', 'DEAD RELAY', 'FROZEN CHOIR', 'GOLDEN WRECK', 'THE LISTENING STONE',
  'HOLLOW MOON', 'THE SLOW FIRE', 'GLASS RAIN', 'THE TIDE BELL', 'IRON BLOOM',
  'THE QUIET ENGINE', 'SALT CHOIR', 'THE LONG SIGNAL', 'FROST CHOIR', 'THE BROKEN COMPASS',
  'EMBER CHOIR', 'THE DROWNED STAR', 'PALE CHOIR', 'THE IRON GARDEN', 'SLEEPING GIANT',
  'THE HOLLOW CROWN', 'STAR MOTH', 'THE COLD FLAME', 'RUST CHOIR', 'THE FAR BELL',
  'THE SILENT CHOIR', 'GLASS CHOIR', 'THE WRECK OF ILYA', 'THE LAST LIGHTHOUSE', 'BONE ORBIT',
  'THE PALE SHIP', 'CHOIR OF DUST', 'THE IRON TIDE', 'THE FROZEN LIGHT', 'SINGING STONE',
  'THE DEAD CHOIR', 'THE GOLDEN TIDE', 'THE QUIET STORM', 'THE HOLLOW LIGHT', 'THE LAST CHOIR',
];

// Crew of four. One is lost on the hard run (system 17, radiation storm).
export const CREW = [
  { name: 'CMDR. I. VANCE', role: 'COMMAND' },
  { name: 'PILOT M. OKAFOR', role: 'PILOT' },
  { name: 'ENG. T. IBARRA', role: 'ENGINEER' },
  { name: 'SCI. L. CHEN', role: 'SCIENCE' },
];

// 24 feats; the hard run earns 18 of them.
export const FEATS = [
  'FIRST BURN', 'SLINGSHOT ACE', 'DEEP SCAN', 'COLD LANDING', 'STORM RIDER',
  'DEAD RECKONING', 'CHOIR LISTENER', 'GOLD RUSH', 'THE LONG COAST', 'RADIATION WALKER',
  'PERFECT WINDOW', 'THREE BURNS ONE LEG', 'SILENT MILE', 'TIDE READER', 'GATEKEEPER',
  'FAR LIGHT', 'VELVET DARK', 'THE LAST COAST', 'FUEL MISER', 'NO WASTED LITRE',
  'FULL LEDGER', 'THIRTY FINDS', 'CREW OF THREE', 'ARRIVAL',
];

// 30 discoveries: 10 relics $30, 10 samples $42, 10 signals $54.
// 10*30 + 10*42 + 10*54 = 300 + 420 + 540 = $1,260 survey value.
export const DISCOVERIES = [
  { name: 'CHOIR RELIC', kind: 'RELIC', value: 30, system: 2 },
  { name: 'LAVA GLASS SHARD', kind: 'RELIC', value: 30, system: 3 },
  { name: 'GLASS DUNE CORE', kind: 'RELIC', value: 30, system: 5 },
  { name: 'IRON CHOIR PLATE', kind: 'RELIC', value: 30, system: 6 },
  { name: 'KELP AMBER', kind: 'RELIC', value: 30, system: 7 },
  { name: 'PALE SEED', kind: 'RELIC', value: 30, system: 9 },
  { name: 'GOLD VENT ORE', kind: 'RELIC', value: 30, system: 12 },
  { name: 'COLD VAULT KEY', kind: 'RELIC', value: 30, system: 13 },
  { name: 'WHISPER REED', kind: 'RELIC', value: 30, system: 14 },
  { name: 'BURNT PAGE', kind: 'RELIC', value: 30, system: 15 },
  { name: 'ICE CAVE SAMPLE', kind: 'SAMPLE', value: 42, system: 1 },
  { name: 'ASH FIELD SAMPLE', kind: 'SAMPLE', value: 42, system: 8 },
  { name: 'STORM CELL SAMPLE', kind: 'SAMPLE', value: 42, system: 11 },
  { name: 'RED GRAIN SAMPLE', kind: 'SAMPLE', value: 42, system: 16 },
  { name: 'RADIANT ORE', kind: 'SAMPLE', value: 42, system: 17 },
  { name: 'CLOCKWORK GEAR', kind: 'SAMPLE', value: 42, system: 19 },
  { name: 'GATE DUST', kind: 'SAMPLE', value: 42, system: 20 },
  { name: 'FAR LIGHT PRISM', kind: 'SAMPLE', value: 42, system: 21 },
  { name: 'VELVET SPORE', kind: 'SAMPLE', value: 42, system: 23 },
  { name: 'ARRIVAL SOIL', kind: 'SAMPLE', value: 42, system: 24 },
  { name: 'CHOIR SIGNAL', kind: 'SIGNAL', value: 54, system: 2 },
  { name: 'LONG SIGNAL', kind: 'SIGNAL', value: 54, system: 4 },
  { name: 'DEAD RELAY ECHO', kind: 'SIGNAL', value: 54, system: 10 },
  { name: 'TIDE BELL TONE', kind: 'SIGNAL', value: 54, system: 18 },
  { name: 'SINGING COMET SONG', kind: 'SIGNAL', value: 54, system: 1 },
  { name: 'LISTENING STONE HUM', kind: 'SIGNAL', value: 54, system: 22 },
  { name: 'FROZEN CHOIR NOTE', kind: 'SIGNAL', value: 54, system: 5 },
  { name: 'HOLLOW MOON PING', kind: 'SIGNAL', value: 54, system: 6 },
  { name: 'STAR MOTH CALL', kind: 'SIGNAL', value: 54, system: 12 },
  { name: 'LAST CHOIR VERSE', kind: 'SIGNAL', value: 54, system: 24 },
];

// Scan plan: the 12 systems scanned on the hard run (scan reveals yield, costs 2 L).
// Both landing systems are scanned first — a blind landing wastes 14 L.
export const SCAN_SYSTEMS = [2, 3, 5, 6, 7, 8, 9, 11, 12, 14, 15, 16];
// Landing systems (cost 14 L each, harvest the world's yield).
export const LAND_SYSTEMS = [7, 16];

// Fuel ledger, computed from the plan above (also computed live in world.js):
// burns 20 x 8 = 160; scans 12 x 2 = 24; landings 2 x 14 = 28; reserve 28; 160+24+28+28 = 240.
// AU: 20 x 2.1 = 42.0 (jettison is a free-play emergency valve, not in the scripted run).
// Air: 34 - 20 x 1 = 14 H. Hull: 100 - 18 - 12 - 8 = 62%. Crew: 4 - 1 = 3.
export const LEDGER = {
  burns: 20, burnLitres: 160,
  scans: 12, scanLitres: 24,
  landings: 2, landLitres: 28,
  reserveLitres: 28,
  totalAU: 42.0,
  endAir: 14,
  endHull: 62,
  endCrew: 3,
};
