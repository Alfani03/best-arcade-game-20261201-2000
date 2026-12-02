// Lumen Moth — power-ups: Shield Lantern, Rapid Light, Pollen Magnet.
// Dropped by wasps, picked up by touch, each with a clear visible effect.
export const POWERUP_TYPES = ['shield', 'rapid', 'magnet'];

export function makePowerup(x, y, kind) {
  return { kind, x, y, vy: 55, t: Math.random() * 6, r: 13 };
}
export function rollDrop() {
  if (Math.random() < 0.18) return POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
  return null;
}
export function applyPowerup(game, kind, now) {
  if (kind === 'shield') { game.shield = true; return 'SHIELD LANTERN — one free hit'; }
  if (kind === 'rapid') { game.rapidUntil = now + 8000; return 'RAPID LIGHT — double fire for 8s'; }
  game.magnetUntil = now + 8000;
  return 'POLLEN MAGNET — pollen flies to you for 8s';
}
export function activePowerups(game, now) {
  const out = [];
  if (game.shield) out.push('SHIELD');
  if (now < game.rapidUntil) out.push('RAPID ' + Math.ceil((game.rapidUntil - now) / 1000) + 's');
  if (now < game.magnetUntil) out.push('MAGNET ' + Math.ceil((game.magnetUntil - now) / 1000) + 's');
  return out;
}
