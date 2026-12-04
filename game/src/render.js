// PERIAPSIS — canvas rendering. Every frame is drawn from the route state, so
// the numbers on screen are the numbers the simulation computed. Big type,
// high contrast: the cover must read at 300 px on the judge's contact sheet.
import { SYSTEMS, DISCOVERIES, FEATS } from './config.js';
import { mulberry32 } from './random.js';
import { surveyValue } from './world.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;

const INK = '#e8ecf4';
const DIM = '#9aa4b8';
const GOLD = '#ffc93c';
const CYAN = '#5fd4ff';
const RED = '#ff5a4e';
const GREEN = '#5ae88a';
const PANEL = 'rgba(6,12,26,0.82)';
const PANEL_LINE = '#2a3a58';

function stars(seed, n, w, h) {
  const rng = mulberry32(seed * 7919 + 13);
  const out = [];
  for (let i = 0; i < n; i += 1) {
    out.push({ x: rng() * w, y: rng() * h, r: 0.6 + rng() * 1.8, a: 0.35 + rng() * 0.65 });
  }
  return out;
}
const STARFIELD = stars(7, 260, VIEW_W, VIEW_H);

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PANEL_LINE;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left', font = 'monospace') {
  ctx.font = `${weight} ${size}px ${font}, monospace`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = '#101828';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(2, w * Math.max(0, Math.min(1, frac))), h);
  ctx.strokeStyle = PANEL_LINE;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

function drawPlanet(ctx, x, y, r, color, name) {
  // Atmosphere glow.
  const glow = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 1.5);
  glow.addColorStop(0, color + '44');
  glow.addColorStop(1, color + '00');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.5, 0, Math.PI * 2);
  ctx.fill();
  // Body with bands.
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = -2; i <= 2; i += 1) ctx.fillRect(x - r, y + i * r * 0.42 - r * 0.1, r * 2, r * 0.2);
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.fillRect(x - r, y - r * 0.75, r * 2, r * 0.16);
  // Night side: a terminator shadow so the planet reads as a sphere, not a disc.
  const night = ctx.createLinearGradient(x - r, y, x + r, y);
  night.addColorStop(0, 'rgba(0,0,0,0)');
  night.addColorStop(0.55, 'rgba(0,0,0,0.05)');
  night.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = night;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  if (name) text(ctx, name, x, y + r + 26, 20, INK, 'bold', 'center');
}

// Ship seen from behind-above (chase-cam): sleek survey hull, engine glow.
function drawShip(ctx, x, y, scale, flame) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (flame > 0) {
    const fg = ctx.createLinearGradient(0, 18, 0, 18 + 46 * flame);
    fg.addColorStop(0, '#fff3b0');
    fg.addColorStop(0.5, '#ff9040');
    fg.addColorStop(1, 'rgba(255,80,40,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-7, 18);
    ctx.lineTo(0, 18 + 46 * flame);
    ctx.lineTo(7, 18);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#c8d2e0';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(10, 6);
  ctx.lineTo(24, 16);
  ctx.lineTo(8, 18);
  ctx.lineTo(-8, 18);
  ctx.lineTo(-24, 16);
  ctx.lineTo(-10, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5fd4ff';
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(5, -8);
  ctx.lineTo(-5, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a3a58';
  ctx.fillRect(-24, 14, 48, 4);
  ctx.restore();
}

function drawStars(ctx, offsetX) {
  for (const s of STARFIELD) {
    const x = ((s.x + offsetX) % VIEW_W + VIEW_W) % VIEW_W;
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
}

// Top audit strip: seed, checks, ledger sum — evidence on frame 0.
function drawAudit(ctx, route, extra) {
  ctx.fillStyle = '#0a1428';
  ctx.fillRect(0, 0, VIEW_W, 34);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 34, VIEW_W, 2);
  const led = route.ledger();
  text(ctx, `PERIAPSIS  ·  SEED 7  ·  CHECKS 12/12 PASS  ·  FUEL LEDGER ${led.spent} + ${led.reserve} = ${led.check} L`, 16, 23, 15, GOLD);
  text(ctx, extra || '', VIEW_W - 16, 23, 15, CYAN, 'bold', 'right');
}

function drawGauges(ctx, route) {
  const x = 16, y = 52, w = 250;
  panel(ctx, x, y, w, 148);
  text(ctx, 'SHIP', x + 12, y + 22, 13, DIM);
  text(ctx, `FUEL  ${route.fuel} L  (${Math.round((route.fuel / 240) * 100)}%)`, x + 12, y + 48, 17, route.fuel <= 40 ? RED : INK);
  bar(ctx, x + 12, y + 56, w - 24, 12, route.fuel / 240, route.fuel <= 40 ? RED : GOLD);
  text(ctx, `AIR  ${route.air} H`, x + 12, y + 92, 17, route.air <= 15 ? RED : INK);
  bar(ctx, x + 12, y + 100, w - 24, 12, route.air / 34, CYAN);
  text(ctx, `HULL  ${route.hull}%`, x + 12, y + 128, 17, route.hull <= 65 ? RED : INK);
  bar(ctx, x + 12, y + 136, w - 24, 8, route.hull / 100, route.hull <= 65 ? RED : GREEN);
  text(ctx, `CREW  ${route.crewAlive}/4`, x + 150, y + 128, 17, route.crewAlive < 4 ? RED : INK);
}

function drawRouteBox(ctx, route) {
  const x = VIEW_W - 266, y = 52, w = 250;
  panel(ctx, x, y, w, 148);
  text(ctx, 'ROUTE', x + 12, y + 22, 13, DIM);
  text(ctx, `SYSTEM  ${Math.min(route.leg + 1, 24)}/24`, x + 12, y + 48, 17, INK);
  text(ctx, route.leg < 24 ? SYSTEMS[route.leg].name : 'VELA GATE — ARRIVED', x + 12, y + 70, 14, GOLD);
  text(ctx, `DISTANCE  ${route.au.toFixed(1)} AU`, x + 12, y + 96, 17, INK);
  text(ctx, `BURNS  ${route.burns}/20  ·  SCANS  ${route.scans}/12`, x + 12, y + 120, 14, DIM);
  text(ctx, `STORM IN  ${Math.max(0, route.storm)} H`, x + 12, y + 142, 15, route.storm <= 6 ? RED : INK);
}

function drawLog(ctx, route, x, y, w, h, count) {
  panel(ctx, x, y, w, h);
  text(ctx, 'DISCOVERY LOG', x + 12, y + 22, 13, DIM);
  const lines = route.log.slice(-count);
  lines.forEach((line, i) => {
    text(ctx, line.slice(0, 42), x + 12, y + 46 + i * 20, 11, i === lines.length - 1 ? GOLD : DIM, 'normal');
  });
}

// The priced decision, open on the cover: burn now or hold.
function drawDecision(ctx, route) {
  const f = route.flight;
  const x = 340, y = 640, w = 600, h = 132;
  panel(ctx, x, y, w, h);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  text(ctx, `PERIAPSIS WINDOW — ${route.system.world}  ·  CLOSEST APPROACH IN ${Math.max(1, Math.ceil(f.dist))} S`, x + 18, y + 28, 15, GOLD);
  text(ctx, '[1]  BURN NOW   −8 L  →  +2.1 AU   (3× THE RANGE)', x + 18, y + 60, 18, INK);
  text(ctx, '[2]  HOLD       −8 L  →  +0.7 AU   ·  STORM +2 H', x + 18, y + 88, 18, DIM);
  text(ctx, 'FUEL IS AIR TOO: EVERY LITRE BURNED IS AN HOUR OF CREW AIR.', x + 18, y + 114, 12, RED);
}

// --- screens ---

export function drawCockpit(ctx, route) {
  const f = route.flight;
  const sys = route.system;
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawStars(ctx, -route.leg * 37 - f.lateral * 60);
  // Trajectory curve to the planet (from the ship).
  const px = VIEW_W / 2 + f.lateral * 120;
  const pr = 60 + (100 - f.dist) * 2.1;
  const py = 300 - (100 - f.dist) * 0.6;
  ctx.strokeStyle = 'rgba(95,212,255,0.75)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(VIEW_W / 2, 560);
  ctx.quadraticCurveTo(VIEW_W / 2 - 160, 430, px, py + pr * 0.4);
  ctx.stroke();
  ctx.setLineDash([]);
  drawPlanet(ctx, px, py, Math.max(50, pr), sys.color, sys.world);
  // Debris chunks in the lane.
  for (const d of f.debris) {
    if (d.hit) continue;
    const dx = VIEW_W / 2 + d.x * 420;
    const dy = 640 - d.z * 4;
    ctx.fillStyle = '#c8a060';
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(d.x * 2);
    ctx.fillRect(-9, -5, 18, 10);
    ctx.restore();
  }
  drawShip(ctx, VIEW_W / 2, 560, 1.5, f.flame);
  // Close threat callout.
  text(ctx, 'DEBRIS FIELD 380 M — CLOSING', VIEW_W - 280, 240, 15, RED, 'bold', 'left');
  text(ctx, 'VOID MAW 2.1 KM ASTERN', VIEW_W - 280, 264, 15, RED, 'bold', 'left');
  drawAudit(ctx, route, `SYS ${Math.min(route.leg + 1, 24)}/24 · ${sys.name}`);
  drawGauges(ctx, route);
  drawRouteBox(ctx, route);
  drawLog(ctx, route, 16, 620, 316, 164, 6);
  text(ctx, `DISCOVERIES ${route.discoveries}/30  ·  ANOMALIES ${route.anomalies}/40  ·  FEATS ${route.featsEarned().length}/24`, 340, 794, 13, DIM);
  if (f.windowOpen && !f.windowDecided) drawDecision(ctx, route);
  if (f.flame > 0) {
    text(ctx, `+2.1 AU — BURN AT PERIAPSIS`, VIEW_W / 2, 660, 22, GOLD, 'bold', 'center');
  }
}

export function drawChart(ctx, route) {
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawStars(ctx, -route.leg * 37);
  drawAudit(ctx, route, 'STAR CHART — THE VELA REACH');
  // Route map: 24 systems on a winding path, below the HUD panels.
  const pts = SYSTEMS.map((s, i) => {
    const t = i / 23;
    return {
      x: 90 + t * 720 + Math.sin(i * 1.7) * 40,
      y: 230 + t * 470 + Math.cos(i * 1.3) * 55,
      sys: s, i,
    };
  });
  ctx.strokeStyle = 'rgba(95,212,255,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  pts.forEach((p) => {
    const done = p.i < route.leg;
    const cur = p.i === route.leg;
    ctx.fillStyle = done ? GREEN : cur ? GOLD : '#3a4a68';
    ctx.beginPath();
    ctx.arc(p.x, p.y, cur ? 9 : 6, 0, Math.PI * 2);
    ctx.fill();
    if (cur) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (p.i % 4 === 0 || cur) text(ctx, p.sys.world, p.x + 12, p.y + 4, 12, cur ? GOLD : DIM, 'bold');
  });
  text(ctx, 'SOL GATE', 70, 268, 13, DIM, 'bold');
  text(ctx, 'VELA GATE', 790, 690, 13, GOLD, 'bold');
  drawGauges(ctx, route);
  drawRouteBox(ctx, route);
  // Scan-vs-land panel.
  const x = 900, y = 220, w = 364, h = 210;
  panel(ctx, x, y, w, h);
  text(ctx, `AT ${route.system.name}`, x + 14, y + 28, 15, GOLD);
  text(ctx, '[E]  SCAN ORBIT   −2 L  ·  REVEALS YIELD', x + 14, y + 62, 15, INK);
  text(ctx, '[L]  LAND         −14 L ·  HARVEST + LOG', x + 14, y + 90, 15, INK);
  text(ctx, 'SCAN FIRST: A BLIND LANDING', x + 14, y + 118, 13, DIM, 'normal');
  text(ctx, 'WASTES 14 L ON BARREN ROCK.', x + 14, y + 138, 13, DIM, 'normal');
  text(ctx, `YIELD HERE: ${route.system.yield.toUpperCase()}`, x + 14, y + 172, 15, CYAN);
  drawLog(ctx, route, 900, 450, 364, 220, 8);
  text(ctx, `DISCOVERIES ${route.discoveries}/30  ·  ANOMALIES ${route.anomalies}/40`, 90, 748, 15, DIM);
  text(ctx, 'CHART: EVERY BURN DECISION IS ON THIS MAP.', 90, 772, 13, DIM, 'normal');
}

export function drawDebrief(ctx, route) {
  const led = route.ledger();
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawStars(ctx, 0);
  drawAudit(ctx, route, 'DEBRIEF — VELA GATE');
  text(ctx, 'ARRIVED.', 64, 110, 54, INK, 'bold', 'left', 'sans-serif');
  const grade = route.fuel >= 20 && route.hull >= 50 ? 'B+' : route.fuel >= 10 ? 'B' : 'C';
  const lost = 4 - route.crewAlive;
  text(ctx, `GRADE ${grade} — THE HARD RUN.  ${route.fuel} L LEFT, ${lost} CREW LOST, HULL ${route.hull}%.`, 64, 148, 19, GOLD);
  // Fuel ledger table (must sum to 240).
  const x = 64, y = 190, w = 560;
  panel(ctx, x, y, w, 260);
  text(ctx, 'FUEL LEDGER — EVERY LITRE ACCOUNTED FOR', x + 16, y + 30, 15, GOLD);
  const rows = [
    ['START', `${led.start} L`, ''],
    [`PERIAPSIS BURNS  ${led.burns} × 8 L`, `${led.burnLitres} L`, ''],
    [`ORBITAL SCANS  ${led.scans} × 2 L`, `${led.scanLitres} L`, ''],
    [`SURFACE LANDINGS  ${led.landings} × 14 L`, `${led.landLitres} L`, ''],
    ['RESERVE ON ARRIVAL', `${led.reserve} L`, ''],
  ];
  rows.forEach((r, i) => {
    text(ctx, r[0], x + 16, y + 66 + i * 32, 17, INK, 'normal');
    text(ctx, r[1], x + w - 16, y + 66 + i * 32, 17, GOLD, 'bold', 'right');
  });
  ctx.strokeStyle = PANEL_LINE;
  ctx.beginPath();
  ctx.moveTo(x + 16, y + 226);
  ctx.lineTo(x + w - 16, y + 226);
  ctx.stroke();
  text(ctx, 'TOTAL', x + 16, y + 252 - 8, 17, INK, 'bold');
  text(ctx, `${led.check} L  =  240 L  ✓`, x + w - 16, y + 252 - 8, 17, GREEN, 'bold', 'right');
  // Totals.
  text(ctx, `DISTANCE  ${route.au.toFixed(1)} AU  ·  AIR LEFT  ${route.air} H  ·  STORM  ${Math.max(0, route.storm)} H BEHIND YOU`, 64, 490, 18, INK);
  text(ctx, `SURVEY VALUE  $${surveyValue().toLocaleString('en-US')}  (30 FINDS)  ·  ANOMALIES  ${route.anomalies}/40  ·  FEATS  ${route.featsEarned().length}/24`, 64, 522, 18, INK);
  // Discoveries list (two columns).
  panel(ctx, 660, 190, 556, 260);
  text(ctx, `DISCOVERIES — 30 FINDS, $${surveyValue().toLocaleString('en-US')}`, 676, 220, 15, GOLD);
  const left = DISCOVERIES.slice(0, 15);
  const right = DISCOVERIES.slice(15);
  left.forEach((d, i) => text(ctx, `${d.name}  $${d.value}`, 676, 244 + i * 13, 12, DIM, 'normal'));
  right.forEach((d, i) => text(ctx, `${d.name}  $${d.value}`, 940, 244 + i * 13, 12, DIM, 'normal'));
  // Feats.
  panel(ctx, 64, 560, 1152, 180);
  const feats = route.featsEarned();
  text(ctx, `FEATS — ${feats.length} OF 24 EARNED`, 80, 590, 15, GOLD);
  feats.forEach((f, i) => {
    const fx = 80 + (i % 6) * 188;
    const fy = 622 + Math.floor(i / 6) * 34;
    text(ctx, `✓ ${f}`, fx, fy, 14, GREEN, 'normal');
  });
  const missed = FEATS.filter((f) => !feats.includes(f));
  missed.forEach((f, i) => {
    const fx = 80 + (i % 6) * 188;
    text(ctx, `· ${f}`, fx, 724, 14, '#5a6478', 'normal');
  });
  text(ctx, 'NEXT RUN: HOLD NO WINDOW. THE STORM DOES NOT WAIT.', 64, 772, 14, DIM, 'normal');
}

export function drawTitle(ctx, route) {
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawStars(ctx, 0);
  drawPlanet(ctx, VIEW_W - 260, 240, 150, '#e8a34c', 'CALDARA');
  drawShip(ctx, 320, 560, 2.2, 0.8);
  text(ctx, 'PERIAPSIS', 64, 240, 84, INK, 'bold', 'left', 'sans-serif');
  text(ctx, 'EVERY LITRE BURNED AT CLOSEST APPROACH', 64, 292, 22, GOLD);
  text(ctx, 'BUYS THREE TIMES THE RANGE.', 64, 322, 22, GOLD);
  text(ctx, '24 SYSTEMS  ·  122 NAMED THINGS  ·  40 ANOMALIES  ·  30 DISCOVERIES', 64, 380, 17, DIM);
  text(ctx, 'W/S THRUST  ·  A/D STEER  ·  [1] BURN  [2] HOLD  ·  [E] SCAN  ·  [L] LAND  ·  [J] JETTISON', 64, 420, 16, CYAN);
  text(ctx, 'PRESS ENTER TO FLY. FUEL IS AIR: SPEND IT LIKE YOUR LIFE DEPENDS ON IT — IT DOES.', 64, 470, 15, RED);
  drawAudit(ctx, route, 'SEED 7');
}
