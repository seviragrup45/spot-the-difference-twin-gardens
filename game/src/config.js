// Twin Gardens — shared layout, scoring and timing constants.
// The whole game is drawn on one 1280x800 logical canvas; the two garden
// panels are exact mirrors in size so a difference sits at the same local
// coordinates in both, which is what makes click-testing trivial and fair.

export const VIEW = { width: 1280, height: 800 };

export const PANEL = { y: 124, width: 596, height: 548, leftX: 28, rightX: 656 };
export const PANELS = [
  { x: PANEL.leftX, y: PANEL.y, width: PANEL.width, height: PANEL.height, label: 'LEFT GARDEN' },
  { x: PANEL.rightX, y: PANEL.y, width: PANEL.width, height: PANEL.height, label: 'RIGHT GARDEN' },
];

export const HUD = { height: 112 };
export const FOOTER_Y = 686;

export const SCORE = {
  find: 150,          // base points for spotting one difference
  wrongPenalty: 40,   // points lost for a wrong guess
  wrongTimePenalty: 5, // seconds shaved off the clock for a wrong guess
  hintCost: 75,       // points a hint costs (hints are also limited in count)
  timeBonusPerSecond: 4,
  streakBonusPerStep: 25, // extra points per consecutive find in a streak
  perfectBonus: 500,  // finishing a level with no mistakes
};

export const RULES = {
  maxMistakes: 5,     // wrong guesses allowed before the level is lost
  hintsPerLevel: 3,
  hintPulseSeconds: 2.4,
  wrongMarkSeconds: 0.9,
  markerPulseSpeed: 3.2,
};

export const COLORS = {
  ink: '#17301f',
  paper: '#fff8e7',
  accent: '#e4572e',
  accentSoft: '#ffb703',
  good: '#1b9e57',
  bad: '#d7263d',
  panelFrame: '#2d5a3d',
  hudBg: '#17301f',
  hudText: '#fff8e7',
};

export const FONT = {
  title: '800 44px Georgia, "Times New Roman", serif',
  heading: '800 30px Georgia, "Times New Roman", serif',
  hudBig: '800 30px "Trebuchet MS", Verdana, sans-serif',
  hud: '700 19px "Trebuchet MS", Verdana, sans-serif',
  body: '600 19px "Trebuchet MS", Verdana, sans-serif',
  small: '600 16px "Trebuchet MS", Verdana, sans-serif',
  tiny: '700 13px "Trebuchet MS", Verdana, sans-serif',
};

/** Deterministic pseudo-random generator so decoration is identical in both panels. */
export function seededRandom(seed) {
  let state = (seed * 2654435761) >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
