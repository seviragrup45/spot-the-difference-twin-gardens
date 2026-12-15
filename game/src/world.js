// Twin Gardens game state and rules. Pure logic, no drawing: render.js reads
// this state, input.js feeds it guesses, main.js ticks it.

import { RULES, SCORE, clamp } from './config.js';
import { LEVELS } from './levels.js';

export const SCREEN = { MENU: 'menu', PLAY: 'play', PAUSE: 'pause', LEVEL_END: 'levelEnd', GAME_END: 'gameEnd' };

export class World {
  constructor() {
    this.screen = SCREEN.MENU;
    this.levelIndex = 0;
    this.totalScore = 0;
    this.bestStreak = 0;
    this.levelsCleared = 0;
    this.unlocked = 1; // levels available from the menu (grows as you clear)
    this.resetLevel(0);
    this.message = '';
    this.messageUntil = 0;
    this.elapsed = 0;
  }

  get level() {
    return LEVELS[this.levelIndex];
  }

  get foundCount() {
    return this.found.size;
  }

  get leftCount() {
    return this.level.diffs.length - this.found.size;
  }

  resetLevel(index) {
    this.levelIndex = clamp(index, 0, LEVELS.length - 1);
    this.found = new Set();
    this.foundOrder = []; // diff indices in the order the player spotted them
    this.mistakes = 0;
    this.hintsLeft = RULES.hintsPerLevel;
    this.hintIndex = -1;
    this.hintUntil = 0;
    this.timeLeft = this.level.time;
    this.levelScore = 0;
    this.streak = 0;
    this.wrongMarks = []; // {panel, x, y, until}
    this.lastFound = null; // {index, at} for the pop animation
    this.levelResult = null; // {won, reason, timeBonus, perfect}
    this.crosshair = { panel: 0, x: 298, y: 274, visible: false };
  }

  startLevel(index) {
    this.resetLevel(index);
    this.screen = SCREEN.PLAY;
    this.say(`${this.level.name} — find ${this.level.diffs.length} differences!`);
  }

  startGame() {
    this.totalScore = 0;
    this.bestStreak = 0;
    this.levelsCleared = 0;
    this.startLevel(0);
  }

  say(text, seconds = 2.6) {
    this.message = text;
    this.messageUntil = this.elapsed + seconds;
  }

  /** Advance timers. dt in seconds. */
  tick(dt) {
    this.elapsed += dt;
    this.wrongMarks = this.wrongMarks.filter((mark) => mark.until > this.elapsed);
    if (this.screen !== SCREEN.PLAY) return;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.finishLevel(false, 'Time ran out');
    }
  }

  /**
   * A guess at panel-local (x, y). Either panel counts; the marker is drawn
   * in both. Returns 'found' | 'wrong' | 'already' | 'ignored'.
   */
  guess(panel, x, y) {
    if (this.screen !== SCREEN.PLAY) return 'ignored';
    const diffs = this.level.diffs;
    let nearest = -1;
    let nearestDist = Infinity;
    for (let i = 0; i < diffs.length; i += 1) {
      const diff = diffs[i];
      // Shifted objects can be clicked at either their left or right spot.
      const spots = [{ x: diff.x, y: diff.y }];
      if (diff.type === 'shift' && diff.alt) {
        spots.push({ x: diff.x + (diff.alt.dx || 0), y: diff.y + (diff.alt.dy || 0) });
      }
      for (const spot of spots) {
        const dist = Math.hypot(x - spot.x, y - spot.y);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearest = i;
        }
      }
    }
    if (nearest >= 0 && nearestDist <= diffs[nearest].r) {
      if (this.found.has(nearest)) return 'already';
      this.found.add(nearest);
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const comboBonus = (this.streak - 1) * SCORE.streakBonusPerStep;
      this.foundOrder.push(nearest);
      const gained = SCORE.find + comboBonus;
      this.levelScore += gained;
      this.lastFound = { index: nearest, at: this.elapsed, gained };
      if (this.hintIndex === nearest) this.hintIndex = -1;
      if (this.leftCount === 0) {
        this.finishLevel(true, 'Every difference found');
      } else {
        this.say(`Found it — ${diffs[nearest].label}! +${gained} · ${this.leftCount} left`);
      }
      return 'found';
    }
    // Wrong guess: penalty, a brief red X, streak reset, mistake counted.
    this.mistakes += 1;
    this.streak = 0;
    this.levelScore = Math.max(0, this.levelScore - SCORE.wrongPenalty);
    this.timeLeft = Math.max(0, this.timeLeft - SCORE.wrongTimePenalty);
    this.wrongMarks.push({ panel, x, y, until: this.elapsed + RULES.wrongMarkSeconds });
    if (this.mistakes >= RULES.maxMistakes) {
      this.finishLevel(false, 'Too many wrong guesses');
    } else if (this.timeLeft <= 0) {
      this.finishLevel(false, 'Time ran out');
    } else {
      this.say(`Not a difference. −${SCORE.wrongTimePenalty}s · mistakes ${this.mistakes}/${RULES.maxMistakes}`);
    }
    return 'wrong';
  }

  /** Spend a hint: pulse a ring around one unfound difference. */
  useHint() {
    if (this.screen !== SCREEN.PLAY) return false;
    if (this.hintsLeft <= 0) {
      this.say('No hints left in this level');
      return false;
    }
    const remaining = this.level.diffs.map((_, i) => i).filter((i) => !this.found.has(i));
    if (remaining.length === 0) return false;
    this.hintsLeft -= 1;
    this.levelScore = Math.max(0, this.levelScore - SCORE.hintCost);
    // Deterministic pick (first remaining) keeps shot mode reproducible;
    // rotate by hints used so repeated hints move around the scene.
    this.hintIndex = remaining[(RULES.hintsPerLevel - this.hintsLeft - 1) % remaining.length];
    this.hintUntil = this.elapsed + RULES.hintPulseSeconds;
    this.say(`Hint: look near ${this.level.diffs[this.hintIndex].label} (−${SCORE.hintCost})`);
    return true;
  }

  finishLevel(won, reason) {
    let timeBonus = 0;
    let perfect = false;
    if (won) {
      timeBonus = Math.round(this.timeLeft) * SCORE.timeBonusPerSecond;
      perfect = this.mistakes === 0;
      this.levelScore += timeBonus + (perfect ? SCORE.perfectBonus : 0);
      this.levelsCleared = Math.max(this.levelsCleared, this.levelIndex + 1);
      this.unlocked = Math.min(LEVELS.length, Math.max(this.unlocked, this.levelIndex + 2));
    }
    this.totalScore += this.levelScore;
    this.levelResult = { won, reason, timeBonus, perfect, score: this.levelScore };
    this.screen = this.levelIndex === LEVELS.length - 1 && won ? SCREEN.GAME_END : SCREEN.LEVEL_END;
  }

  nextLevel() {
    if (this.levelIndex < LEVELS.length - 1) this.startLevel(this.levelIndex + 1);
    else this.screen = SCREEN.GAME_END;
  }

  togglePause() {
    if (this.screen === SCREEN.PLAY) this.screen = SCREEN.PAUSE;
    else if (this.screen === SCREEN.PAUSE) this.screen = SCREEN.PLAY;
  }

  toMenu() {
    this.screen = SCREEN.MENU;
    this.resetLevel(this.levelIndex);
  }
}
