// Lumen Moth — shared tuning. One clear job: every number the game balances on.
export const VIEW_W = 960;
export const VIEW_H = 640;
export const PLAY_TOP = 64;
export const PLAY_BOTTOM = 608;
export const PLAYER_START_X = 480;
export const PLAYER_START_Y = 520;
export const MAX_LIVES = 3;
export const POLLEN_VALUE = 10;
export const MOONPETAL_VALUE = 50;
export const DARE_BONUS = 25;
export const DARE_RADIUS = 110;
export const COMBO_WINDOW_MS = 2600;
export const BULLET_SPEED = 620;
export const FIRE_COOLDOWN_MS = 170;
export const RAPID_COOLDOWN_MS = 85;
export const MITE_VALUE = 20;
export const BOSS_VALUE = 200;
export const WAVE_CLEAR_BONUS_PER_WAVE = 100;

export function waveTable(wave) {
  const w = Math.max(1, wave);
  return {
    waspCount: Math.min(4 + w * 2, 26),
    waspSpeed: Math.min(62 + w * 13, 210),
    seedSpeed: Math.min(48 + w * 9, 150),
    spawnGapMs: Math.max(1500 - w * 110, 420),
    pollenTarget: Math.min(5 + w, 12),
    waveGoal: 14 + w * 6,
  };
}

export const PALETTE = {
  night: '#070b1a',
  nightDeep: '#0b1230',
  lantern: '#ffd166',
  pollen: '#ffe066',
  petal: '#ff9ff3',
  wasp: '#ff6b35',
  thorn: '#c94f7c',
  mothWing: '#ffd166',
  mothBody: '#fff3b0',
  hud: '#f8f9fa',
  danger: '#ff5964',
};
