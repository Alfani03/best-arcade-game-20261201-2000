// Lumen Moth — entities: the moth, wasps, thorn seeds, pollen, bullets, sparks.
import { PLAY_TOP, PLAY_BOTTOM, VIEW_W } from './config.js';

export function makePlayer(x, y) {
  return { x, y, vx: 0, vy: 0, r: 18, wing: 0, invulnUntil: 0, alive: true };
}
export function makeWasp(x, y, speed, hp) {
  return { kind: 'wasp', x, y, baseY: y, t: Math.random() * 6, speed, hp, r: 17, score: 40 };
}
export function makeThornSeed(x, y, speed) {
  return { kind: 'seed', x, y, vy: speed, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 3, r: 11 };
}
export function makeMite(x, y, speed) {
  return { kind: 'mite', x, y, baseY: y, t: Math.random() * 6, speed, hp: 1, r: 10, score: 20 };
}
export function makePollen(x, y, kind) {
  return { kind: kind || 'pollen', x, y, t: Math.random() * 6, r: kind === 'petal' ? 14 : 10, bob: 0 };
}
export function makeBullet(x, y) {
  return { x, y, vy: -620, r: 5, dead: false };
}
export function makeSpark(x, y, color, n) {
  const out = [];
  for (let i = 0; i < (n || 10); i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 60 + Math.random() * 160;
    out.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.45 + Math.random() * 0.3, max: 0.75, color });
  }
  return out;
}
export function movePlayer(p, input, dt, now) {
  const accel = 2400;
  let ax = 0, ay = 0;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  if (input.mouseX !== null && input.mouseY !== null && !input.firing) {
    const dx = input.mouseX - p.x, dy = input.mouseY - p.y;
    if (Math.hypot(dx, dy) > 14) { p.x += dx * Math.min(1, dt * 9); p.y += dy * Math.min(1, dt * 9); }
  }
  if (ax || ay) {
    const len = Math.hypot(ax, ay);
    p.vx += (ax / len) * accel * dt;
    p.vy += (ay / len) * accel * dt;
  }
  p.vx *= Math.pow(0.0001, dt);
  p.vy *= Math.pow(0.0001, dt);
  p.x = Math.max(28, Math.min(VIEW_W - 28, p.x + p.vx * dt));
  p.y = Math.max(PLAY_TOP + 24, Math.min(PLAY_BOTTOM - 20, p.y + p.vy * dt));
  p.wing += dt * (10 + Math.hypot(p.vx, p.vy) * 0.02);
  return now < p.invulnUntil;
}
export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
