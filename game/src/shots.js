// Deterministic screenshot scenes behind ?shot=start|play|hint|end.
// Each scene drives the real World rules (start a level, make real guesses)
// and then freezes the clock, so a screenshot is exactly what a player
// would see mid-game — same seed, same frame, every time.

import { SCREEN } from './world.js';

export function stageShot(name, world) {
  world.elapsed = 4.2; // fixed animation phase for butterflies / markers
  if (name === 'play') {
    // Level 1 mid-game: three differences found (markers on both panels),
    // five still hidden, counter clearly showing what remains.
    world.startLevel(0);
    world.timeLeft = 107;
    world.guess(1, 520, 250);  // one wrong guess on record (mistake counter)
    world.guess(0, 88, 82);    // sun colour
    world.guess(1, 438, 286);  // cottage roof
    world.guess(0, 128, 472);  // red flowers
    world.elapsed = 5.6; // let the +150 popup fade out of the frame
    world.messageUntil = 0;
    world.crosshair = { panel: 0, x: 536, y: 206, visible: true };
    world.screen = SCREEN.PLAY;
    return true;
  }
  if (name === 'hint') {
    // Level 6 at night with a hint ring pulsing around a hidden difference.
    world.unlocked = 6;
    world.startLevel(5);
    world.timeLeft = 141;
    world.guess(0, 492, 86);   // moon shrank
    world.guess(1, 262, 412);  // blue lantern
    world.useHint();
    world.elapsed = 5.4;
    world.hintUntil = world.elapsed + 2;
    world.messageUntil = world.elapsed + 2;
    world.crosshair = { panel: 0, x: 300, y: 300, visible: false };
    world.screen = SCREEN.PLAY;
    return true;
  }
  if (name === 'end') {
    // Level 1 cleared: every marker on show, score card over the gardens.
    world.startLevel(0);
    world.timeLeft = 47;
    for (const diff of world.level.diffs) world.guess(0, diff.x, diff.y);
    world.elapsed = 6.4;
    world.messageUntil = 0;
    return true;
  }
  if (/^level[1-6]$/.test(name)) {
    // Any single garden, untouched, for checking a scene on its own.
    world.unlocked = 6;
    world.startLevel(Number(name.slice(5)) - 1);
    world.messageUntil = 0;
    world.screen = SCREEN.PLAY;
    return true;
  }
  // start (and anything unknown): the menu over the first garden.
  world.unlocked = 6;
  world.toMenu();
  world.levelIndex = 0;
  world.resetLevel(0);
  world.screen = SCREEN.MENU;
  world.messageUntil = 0;
  return true;
}
