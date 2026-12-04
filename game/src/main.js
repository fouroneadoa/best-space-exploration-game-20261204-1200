// PERIAPSIS — game boot. Owns the loop, the screen switch, the ?shot= staging
// (deterministic frames for the dossier) and the ?phase=fly hook that skips
// the title straight into gameplay.
import { Route, STEP } from './src/world.js';
import { Input } from './src/input.js';
import { stageShot } from './src/shots.js';
import { drawCockpit, drawChart, drawDebrief, drawTitle, VIEW_W, VIEW_H } from './src/render.js';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const route = new Route(7);
const input = new Input();
let screen = 'title';

const draw = {
  cockpit: () => drawCockpit(ctx, route),
  chart: () => drawChart(ctx, route),
  debrief: () => drawDebrief(ctx, route),
  title: () => drawTitle(ctx, route),
};

// ?shot=cover|depart|chart|debrief — deterministic staged frame for the dossier.
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, route);
  screen = staged.screen;
  draw[screen]();
} else {
  // ?phase=fly — skip the title straight into gameplay.
  if (params.get('phase') === 'fly') screen = 'cockpit';
  let acc = 0;
  let last = performance.now();
  const loop = (now) => {
    acc += (now - last) / 1000;
    last = now;
    const act = input.poll();
    if (screen === 'title' && act.confirm) {
      route.reset();
      screen = 'cockpit';
    }
    if (screen === 'cockpit') {
      if (act.burn) route.burn();
      else if (act.hold) route.hold();
      if (act.scan) route.scan();
      if (act.land) route.land();
      if (act.jettison) route.jettison();
      if (act.chart) screen = 'chart';
      route.step(STEP, input.thrust, input.steer);
      if (route.over) screen = 'debrief';
    } else if (screen === 'chart' && (act.back || act.chart)) {
      screen = 'cockpit';
    }
    if (screen === 'debrief' && act.confirm) {
      route.reset();
      screen = 'cockpit';
    }
    draw[screen]();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
