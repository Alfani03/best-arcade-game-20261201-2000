// Lumen Moth — the Thorn Queen, boss of every 5th wave.
// Big, slow, many hits, spawns thorn seeds; beating her pays +200 and clears the wave.
import { VIEW_W } from './config.js';

export function makeBoss(x, y, wave) {
  return { kind: 'boss', x, y, baseY: y, t: 0, speed: 55, hp: 10 + wave, maxHp: 10 + wave, r: 42, score: 200, seedTimer: 0 };
}
export function moveBoss(boss, dt, now) {
  boss.t += dt;
  boss.x += Math.sin(boss.t * 0.9) * 95 * dt;
  boss.x = Math.max(70, Math.min(VIEW_W - 70, boss.x));
  boss.y = boss.baseY + Math.sin(boss.t * 1.7) * 26;
  boss.seedTimer -= dt;
  return boss.seedTimer <= 0;
}
export function bossSeedReady(boss) { boss.seedTimer = 2.4; return true; }
