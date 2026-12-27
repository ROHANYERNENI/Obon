/** Entry point: screen flow, fixed-step loop and scaling. */
import { C } from './config.js';
import { LEVELS } from './levels.js';
import { input, initInput, readMove } from './input.js';
import { createWorld, step } from './world.js';
import { createRenderer } from './render.js';

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
let mode = 'title', index = 0, carried = 0, world = createWorld(0, 0);

/** Scales by a whole number of device pixels to keep the pixel art sharp. */
function resize() {
  const dpr = devicePixelRatio || 1;
  const room = matchMedia('(pointer: coarse)').matches ? innerHeight - 250 : innerHeight - 60;
  const k = Math.max(1, Math.floor(Math.min(innerWidth * dpr / C.W, room * dpr / C.H)));
  canvas.style.width = `${C.W * k / dpr}px`;
  canvas.style.height = `${C.H * k / dpr}px`;
}
addEventListener('resize', resize);
resize();
initInput(canvas);

function start() { world = createWorld(index, carried); mode = 'play'; }
const passed = () => world.saved >= world.level.need;

function update(dt) {
  const hit = k => input.pressed.has(k);
  const go = hit('paint') || hit('mouse') || hit('start');
  readMove();
  if (hit('restart') && mode !== 'title') start();
  else if (mode === 'title' && go) start();
  else if (mode === 'pause' && go) mode = 'play';
  else if (mode === 'play' && hit('start')) mode = 'pause';
  else if (mode === 'play') {
    step(world, input, dt);
    if (world.done) mode = 'end';
  } else if (mode === 'end' && go) {
    if (!passed()) start();
    else if (index < LEVELS.length - 1) { carried += world.saved; index++; start(); }
    else { index = 0; carried = 0; mode = 'title'; }
  }
  input.pressed.clear();
}

function draw(t) {
  if (mode === 'play') return renderer.draw(world, input, t);
  if (mode === 'title') return renderer.screen(['The Last Lantern', 'Obon ends tonight.', 'Row. Guide them back.', 'Press A, click or Space'], 0, t);
  if (mode === 'pause') return renderer.screen(['Paused', 'Press START, Esc or click'], carried, t);
  const stars = world.saved === world.level.count ? 3 : world.saved >= world.level.count * 0.8 ? 2 : passed() ? 1 : 0;
  const final = index === LEVELS.length - 1;
  renderer.screen([passed() ? (final ? 'All reached the sea' : 'Safe passage') : 'Try again',
    `${world.saved} of ${world.level.count} lanterns  ${'★'.repeat(stars)}`,
    passed() ? (final ? `${carried + world.saved} spirits guided back` : 'Press to continue') : `You need ${world.level.need}. Press to retry.`],
    carried + world.saved, t);
}

let last = performance.now(), owed = 0;
function frame(now) {
  owed += Math.min(0.1, (now - last) / 1000);
  last = now;
  while (owed >= 1 / 60) { update(1 / 60); owed -= 1 / 60; }
  draw(now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
