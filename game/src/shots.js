// Screenshot scenes (?shot=title|play|wave|over). Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by
// a simple autopilot, so the frame is what a short game really looks like
// and the same seed always gives the same frame.
import { FIELD, PLAYER, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 5;
const PLAY_SECONDS = 60;
const WAVE_SECONDS = 90;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;
const CANDIDATES = [
  { x: 0, y: 0 }, { x: -1, y: 0 }, { x: 1, y: 0 },
  { x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: -1 }, { x: 1, y: -1 },
  { x: -1, y: 1 }, { x: 1, y: 1 },
];

/** Seconds until moving along `dir` runs the beetle into a spore; Infinity when it never does. */
function timeToHit(state, dir, horizon) {
  const player = state.player;
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    const x = Math.min(FIELD.width - 24, Math.max(24, player.x + dir.x * PLAYER.speed * t));
    const y = Math.min(FIELD.height - 28, Math.max(90, player.y + dir.y * PLAYER.speed * t));
    for (const enemy of state.enemies) {
      if (enemy.y + enemy.speed * t + enemy.radius > y - PLAYER.radius
        && enemy.y + enemy.speed * t - enemy.radius < y + PLAYER.radius
        && enemy.x - enemy.radius < x + PLAYER.radius + 8
        && enemy.x + enemy.radius > x - PLAYER.radius - 8) return t;
    }
  }
  return Infinity;
}

/**
 * The autopilot: of the moves that stay clear longest, the one toward the
 * lowest dewdrop (or, failing that, under the lowest spore so the bolts
 * land). A short horizon plays hurried and gets caught; a long one survives.
 * Reckless mode flies straight at the lowest spore — it always gets caught,
 * which is what the game-over scene needs.
 */
function autopilot(state, horizon, reckless) {
  let target = null;
  for (const pickup of state.pickups) {
    if (pickup.kind === 'dew' && (target === null || pickup.y > target.y)) target = pickup;
  }
  if (target === null || reckless) {
    target = null;
    for (const enemy of state.enemies) {
      if (target === null || enemy.y > target.y) target = enemy;
    }
  }
  if (reckless && target !== null) {
    const dx = target.x > state.player.x + 8 ? 1 : target.x < state.player.x - 8 ? -1 : 0;
    const dy = target.y > state.player.y + 8 ? 1 : target.y < state.player.y - 8 ? -1 : 0;
    return { move: { x: dx, y: dy, keys: dx !== 0 || dy !== 0 }, mouse: null, firing: true, dash: false };
  }
  const tx = target === null ? FIELD.width / 2 : target.x;
  const ty = target === null ? FIELD.height - 70 : target.y;
  let best = CANDIDATES[0];
  let bestScore = -Infinity;
  for (const dir of CANDIDATES) {
    const safe = timeToHit(state, dir, horizon);
    const nx = state.player.x + dir.x * 40;
    const ny = state.player.y + dir.y * 40;
    const closer = -Math.hypot(nx - tx, ny - ty) / 100;
    const score = Math.min(safe, horizon) * 10 + closer;
    if (score > bestScore) {
      bestScore = score;
      best = dir;
    }
  }
  return { move: { x: best.x, y: best.y, keys: best.x !== 0 || best.y !== 0 }, mouse: null, firing: true, dash: false };
}

/**
 * Set `world` to the named scene (title, play, wave or over; any other
 * name is title) and return the screen to draw over it and the best score
 * to show.
 */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name !== 'play' && name !== 'wave' && name !== 'over') {
    for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) {
      world.step(STEP, { move: { x: 0, y: 0, keys: false }, mouse: null, firing: false, dash: false });
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'over' ? END_LIMIT_SECONDS : name === 'wave' ? WAVE_SECONDS : PLAY_SECONDS;
  const horizon = name === 'over' ? 0.2 : 0.7;
  for (let i = 0; i < limit / STEP; i += 1) {
    if (name === 'wave' && state.wave >= 3 && state.enemies.length >= 5) break;
    if (name === 'play' && state.score >= 250 && state.enemies.length >= 6) break;
    if (world.step(STEP, autopilot(state, horizon, name === 'over')) & EVENT_OVER) break;
  }
  const over = state.lives === 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: state.score };
}
