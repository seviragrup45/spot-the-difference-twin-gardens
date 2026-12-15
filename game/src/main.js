// Twin Gardens entry point: canvas setup, the frame loop, pointer/keyboard
// wiring, tiny non-musical WebAudio pops, and ?shot= screenshot staging.
// Fully offline: no network, no libraries, no external assets.

import { VIEW } from './config.js';
import { Input } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { World } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = new World();

// --- gentle UI pops (single short sine blips, no music) -------------------
let audio = null;
function pop(frequency, seconds = 0.09, gain = 0.05) {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + seconds);
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + seconds);
  } catch {
    // Sound is decoration only; the game plays silently without it.
  }
}

const input = new Input(world, {
  onGuess(result) {
    if (result === 'found') { pop(880, 0.12); setTimeout(() => pop(1318, 0.14), 70); }
    else if (result === 'wrong') pop(196, 0.16, 0.06);
  },
  onHint() { pop(660, 0.1); },
  onButton() { pop(520, 0.06, 0.03); },
});

// --- canvas sizing: logical 1280x800, scaled to fit, crisp on retina -----
function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(VIEW.width * dpr);
  canvas.height = Math.round(VIEW.height * dpr);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}
canvas.addEventListener('pointermove', (event) => {
  const point = toLogical(event);
  input.pointerMove(point.x, point.y);
  canvas.style.cursor = input.hoverId ? 'pointer' : 'crosshair';
});
canvas.addEventListener('pointerdown', (event) => {
  const point = toLogical(event);
  input.pointerDown(point.x, point.y);
});
window.addEventListener('keydown', (event) => {
  if ([' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'].includes(event.key)) {
    event.preventDefault();
  }
  if (!event.repeat) input.keyDown(event.key, event.shiftKey);
  else if (event.key.startsWith('Arrow') || 'wasdWASD'.includes(event.key)) {
    input.keyDown(event.key, event.shiftKey);
  }
});
window.addEventListener('keyup', (event) => input.keyUp(event.key));
// Never let the clock run while the tab is hidden.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && world.screen === 'play') world.togglePause();
});

// --- screenshot staging (?shot=start|play|hint|end) freezes the clock ----
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const frozen = shot !== null && stageShot(shot, world);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) world.tick(dt);
  render(ctx, world, input.hoverId);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
