// Ember Garden — tuning constants. One place for every number the world,
// the renderer and the screenshot autopilot share, so a balance change
// never needs hunting through the game logic.
export const FIELD = { width: 960, height: 640 };
export const STEP = 1 / 60;
export const START_LIVES = 3;
export const MAX_LIVES = 5;
export const BEST_KEY = 'ember-garden-best';

export const PLAYER = {
  speed: 360,
  radius: 15,
  fireCooldown: 0.16,
  dashCooldown: 1.4,
  dashTime: 0.18,
  dashSpeed: 950,
  invulnerableTime: 2,
};

export const BULLET_SPEED = 640;
export const BULLET_RADIUS = 5;
export const COMBO_WINDOW = 2.5;
export const COMBO_MAX = 5;
export const BRAVE_DISTANCE = 150;
export const GRAZE_DISTANCE = 36;
export const WAVE_CLEAR_BONUS = 100;

// Every blight spore kind: hit points, fall speed, size, points, colours.
// Motes drift, wisps weave, pods split in two when popped, husks are armoured.
export const ENEMIES = {
  mote: { hp: 1, speed: 95, radius: 14, score: 10, body: '#7a5cff', core: '#d9ccff', name: 'mote' },
  wisp: { hp: 1, speed: 130, radius: 13, score: 15, body: '#ff5fa2', core: '#ffd0e6', name: 'wisp' },
  pod: { hp: 2, speed: 75, radius: 19, score: 25, body: '#37c978', core: '#c8ffe2', name: 'pod' },
  husk: { hp: 3, speed: 55, radius: 24, score: 40, body: '#ff7847', core: '#ffe1b3', name: 'husk' },
};

export const PICKUPS = {
  dew: { score: 50, radius: 11, color: '#7fe7ff' },
  heart: { radius: 12, color: '#ff5f7a' },
};
