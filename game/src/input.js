// Twin Gardens input: mouse clicks and hover, full keyboard play
// (WASD / arrows move the ring, Enter guesses), and button handling.
// Coordinates arrive already converted to the 1280x800 logical space.

import { PANELS, clamp } from './config.js';
import { buttonRects } from './render.js';
import { SCREEN } from './world.js';

const KEY_STEP = 26;
const KEY_STEP_FINE = 7;

export class Input {
  constructor(world, hooks = {}) {
    this.world = world;
    this.hooks = hooks; // { onGuess(result), onButton(id) }
    this.hoverId = null;
    this.keys = new Set();
  }

  panelAt(x, y) {
    for (let i = 0; i < PANELS.length; i += 1) {
      const p = PANELS[i];
      if (x >= p.x && x <= p.x + p.width && y >= p.y && y <= p.y + p.height) {
        return { panel: i, x: x - p.x, y: y - p.y };
      }
    }
    return null;
  }

  buttonAt(x, y) {
    for (const button of buttonRects(this.world)) {
      if (button.locked) continue;
      if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) {
        return button.id;
      }
    }
    return null;
  }

  pointerMove(x, y) {
    this.hoverId = this.buttonAt(x, y);
    const hit = this.panelAt(x, y);
    if (hit && this.world.screen === SCREEN.PLAY) {
      this.world.crosshair = { panel: hit.panel, x: hit.x, y: hit.y, visible: true };
    }
  }

  pointerDown(x, y) {
    const buttonId = this.buttonAt(x, y);
    if (buttonId) {
      this.pressButton(buttonId);
      return;
    }
    const hit = this.panelAt(x, y);
    if (hit && this.world.screen === SCREEN.PLAY) {
      this.world.crosshair = { panel: hit.panel, x: hit.x, y: hit.y, visible: true };
      const result = this.world.guess(hit.panel, hit.x, hit.y);
      if (this.hooks.onGuess) this.hooks.onGuess(result);
    }
  }

  pressButton(id) {
    const world = this.world;
    if (id === 'play') world.startGame();
    else if (id.startsWith('level')) world.startLevel(Number(id.slice(5)));
    else if (id === 'hint') { if (world.useHint() && this.hooks.onHint) this.hooks.onHint(); }
    else if (id === 'pause') world.togglePause();
    else if (id === 'restart' || id === 'retry') world.startLevel(world.levelIndex);
    else if (id === 'next') world.nextLevel();
    else if (id === 'menu') world.toMenu();
    if (this.hooks.onButton) this.hooks.onButton(id);
  }

  keyDown(key, shiftKey = false) {
    const world = this.world;
    const k = key.toLowerCase();
    this.keys.add(k);

    if (k === 'h') { this.pressButton('hint'); return; }
    if (k === 'p' || k === 'escape') {
      if (world.screen === SCREEN.PLAY || world.screen === SCREEN.PAUSE) world.togglePause();
      else if (k === 'escape') world.toMenu();
      return;
    }
    if (k === 'r' && world.screen !== SCREEN.MENU) { world.startLevel(world.levelIndex); return; }
    if (k === 'm') { world.toMenu(); return; }
    if (k === 'n' && world.screen === SCREEN.LEVEL_END
        && world.levelResult && world.levelResult.won) { world.nextLevel(); return; }

    if (world.screen === SCREEN.MENU) {
      if (k >= '1' && k <= '6') {
        const index = Number(k) - 1;
        if (index < world.unlocked) world.startLevel(index);
      } else if (k === 'enter' || k === ' ') world.startGame();
      return;
    }
    if (world.screen === SCREEN.LEVEL_END) {
      if (k === 'enter' || k === ' ') {
        if (world.levelResult && world.levelResult.won) world.nextLevel();
        else world.startLevel(world.levelIndex);
      }
      return;
    }
    if (world.screen === SCREEN.GAME_END) {
      if (k === 'enter' || k === ' ') world.startGame();
      return;
    }
    if (world.screen !== SCREEN.PLAY) return;

    const step = shiftKey ? KEY_STEP_FINE : KEY_STEP;
    const ring = world.crosshair;
    ring.visible = true;
    if (k === 'arrowleft' || k === 'a') ring.x -= step;
    else if (k === 'arrowright' || k === 'd') ring.x += step;
    else if (k === 'arrowup' || k === 'w') ring.y -= step;
    else if (k === 'arrowdown' || k === 's') ring.y += step;
    else if (k === 'tab') ring.panel = ring.panel === 0 ? 1 : 0;
    else if (k === 'enter' || k === ' ') {
      const result = world.guess(ring.panel, ring.x, ring.y);
      if (this.hooks.onGuess) this.hooks.onGuess(result);
      return;
    } else return;
    ring.x = clamp(ring.x, 8, PANELS[0].width - 8);
    ring.y = clamp(ring.y, 8, PANELS[0].height - 8);
  }

  keyUp(key) {
    this.keys.delete(key.toLowerCase());
  }
}
