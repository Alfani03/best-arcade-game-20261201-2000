// Lumen Moth — game loop, state machine, collisions and scoring.
import { VIEW_W, VIEW_H, PLAYER_START_X, PLAYER_START_Y, MAX_LIVES, POLLEN_VALUE, MOONPETAL_VALUE, DARE_BONUS, DARE_RADIUS, COMBO_WINDOW_MS, FIRE_COOLDOWN_MS, RAPID_COOLDOWN_MS, waveTable } from './config.js';
import { createSoundEngine } from './audio.js';
import { createInput } from './input.js';
import { makePlayer, makeBullet, makeSpark, makePollen, makeThornSeed, movePlayer, dist } from './entities.js';
import { createWaveDirector } from './waves.js';
import { makePowerup, rollDrop, applyPowerup, activePowerups } from './powerups.js';
import { moveBoss, bossSeedReady } from './boss.js';
import { drawBackground, drawMoth, drawFoe, drawPickup, drawPowerup, drawBulletsAndSparks, drawHud, drawTitle, drawGameOver, drawPaused, drawWaveBanner } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const sound = createSoundEngine();
const input = createInput(canvas);
const director = createWaveDirector();

const stars = Array.from({ length: 90 }, () => ({
  x: Math.random() * VIEW_W, y: Math.random() * 420, r: 1 + Math.random() * 2,
  tw: 0.5 + Math.random() * 2, ph: Math.random() * 6,
}));

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem('lumen-moth-best') ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(v) {
  try { window.localStorage.setItem('lumen-moth-best', String(v)); } catch { /* storage off: best lasts this visit */ }
}
const game = {
  mode: 'title', score: 0, lives: MAX_LIVES, wave: 1, waveGoal: waveTable(1).waveGoal,
  combo: 0, bestCombo: 0, comboUntil: 0, best: readBest(), totalKills: 0, killed: 0,
  banner: '', bannerUntil: 0, lastFire: 0, paused: false,
  shield: false, rapidUntil: 0, magnetUntil: 0,
};
const player = makePlayer(PLAYER_START_X, PLAYER_START_Y);
let foes = [];
let pickups = [];
let powerups = [];
let bullets = [];
let sparks = [];
let lastTime = performance.now();

function resetGame() {
  game.score = 0; game.lives = MAX_LIVES; game.wave = 1; game.combo = 0; game.bestCombo = 0;
  game.totalKills = 0; game.killed = 0; game.waveGoal = waveTable(1).waveGoal;
  game.shield = false; game.rapidUntil = 0; game.magnetUntil = 0;
  director.reset();
  // Mutate in place (never reassign): shots.js stages scenes through these same objects.
  player.x = PLAYER_START_X; player.y = PLAYER_START_Y; player.vx = 0; player.vy = 0;
  player.wing = 0; player.invulnUntil = 0; player.alive = true;
  foes.length = 0; bullets.length = 0; sparks.length = 0; pickups.length = 0; powerups.length = 0;
  pickups.push(makePollen(240, 200, 'pollen'), makePollen(480, 160, 'pollen'), makePollen(720, 210, 'pollen'), makePollen(600, 320, 'petal'));
  game.banner = 'WAVE 1 — GATHER THE POLLEN';
  game.bannerUntil = performance.now() + 2200;
  game.mode = 'play';
  sound.startMusic();
}
function loseLife(now, reason) {
  if (now < player.invulnUntil) return;
  if (game.shield) {
    game.shield = false;
    sound.petal();
    sparks.push(...makeSpark(player.x, player.y, '#4cc9f0', 18));
    player.invulnUntil = now + 1200;
    statusEl.textContent = 'Shield Lantern absorbed the hit!';
    return;
  }
  game.lives--;
  game.combo = 0;
  sound.hit();
  sparks.push(...makeSpark(player.x, player.y, '#ff5964', 16));
  player.invulnUntil = now + 1800;
  statusEl.textContent = 'Hit: ' + reason + '. Lives left: ' + game.lives;
  if (game.lives <= 0) {
    game.mode = 'over';
    game.best = Math.max(game.best, game.score);
    saveBest(game.best);
    sound.stopMusic();
    sound.gameOver();
    statusEl.textContent = 'Game over. Final score ' + game.score;
  }
}
function collectPickup(p, now) {
  const nearFoe = foes.some((f) => dist(f, p) < DARE_RADIUS);
  const isPetal = p.kind === 'petal';
  const mult = Math.max(1, game.combo);
  let value = (isPetal ? MOONPETAL_VALUE : POLLEN_VALUE) * mult;
  if (nearFoe) value += DARE_BONUS;
  game.score += value;
  game.combo = now < game.comboUntil ? game.combo + 1 : 1;
  game.comboUntil = now + COMBO_WINDOW_MS;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  director.collected++;
  if (isPetal) sound.petal(); else sound.collect(game.combo);
  sparks.push(...makeSpark(p.x, p.y, isPetal ? '#ff9ff3' : '#ffe066', isPetal ? 14 : 7));
}
function update(dt, now) {
  const t = now / 1000;
  if (game.mode === 'play' && !game.paused) {
    movePlayer(player, input.state, dt, now);
    const cooldown = now < game.rapidUntil ? RAPID_COOLDOWN_MS : FIRE_COOLDOWN_MS;
    if (input.state.firing && now - game.lastFire > cooldown) {
      bullets.push(makeBullet(player.x, player.y - 18));
      game.lastFire = now;
      sound.shoot();
    }
    const waveDone = director.update(dt, foes, pickups);
    for (const f of foes) {
      if (f.kind === 'wasp') {
        f.t += dt;
        const dir = f.speed > 0 ? 1 : -1;
        f.x += f.speed * dt;
        f.y = f.baseY + Math.sin(f.t * 2.2) * 34;
        if ((dir > 0 && f.x > VIEW_W + 40) || (dir < 0 && f.x < -40)) {
          f.x = dir > 0 ? -30 : VIEW_W + 30;
          f.baseY = 110 + Math.random() * 240;
          f.y = f.baseY;
        }
      } else if (f.kind === 'mite') {
        f.t += dt;
        const dir = f.speed > 0 ? 1 : -1;
        f.x += f.speed * dt;
        f.y = f.baseY + Math.sin(f.t * 5) * 52;
        if ((dir > 0 && f.x > VIEW_W + 30) || (dir < 0 && f.x < -30)) {
          f.x = dir > 0 ? -20 : VIEW_W + 20;
          f.baseY = 110 + Math.random() * 260;
        }
      } else if (f.kind === 'boss') {
        if (moveBoss(f, dt, now)) {
          bossSeedReady(f);
          foes.push(makeThornSeed(f.x - 40, f.y + 30, 90), makeThornSeed(f.x + 40, f.y + 30, 90));
        }
      } else {
        f.y += f.vy * dt;
        f.rot += f.vr * dt;
        if (f.y > 640) { f.y = 70; f.x = 60 + Math.random() * 840; }
      }
    }
    for (const p of pickups) {
      if (now < game.magnetUntil) {
        const dx = player.x - p.x, dy = player.y - p.y, d = Math.hypot(dx, dy);
        if (d < 200 && d > 1) { p.x += (dx / d) * 260 * dt; p.y += (dy / d) * 260 * dt; }
      }
    }
    for (const u of powerups) { u.y += u.vy * dt; if (u.y > 640) u.y = 70; }
    for (const u of [...powerups]) {
      if (dist(player, u) < player.r + u.r + 4) {
        statusEl.textContent = applyPowerup(game, u.kind, now);
        sound.petal();
        sparks.push(...makeSpark(u.x, u.y, '#4cc9f0', 10));
        powerups.splice(powerups.indexOf(u), 1);
      }
    }
    for (const b of bullets) b.y += b.vy * dt;
    bullets = bullets.filter((b) => b.y > 50 && !b.dead);
    for (const b of bullets) {
      for (const f of foes) {
        if ((f.kind === 'wasp' || f.kind === 'mite' || f.kind === 'boss') && dist(b, f) < f.r + 6) {
          b.dead = true; f.hp--;
          sparks.push(...makeSpark(f.x, f.y, '#ffd166', 8));
          if (f.hp <= 0) {
            game.score += f.score * Math.max(1, game.combo);
            game.killed++; game.totalKills++;
            sparks.push(...makeSpark(f.x, f.y, '#ff6b35', 14));
            const drop = rollDrop();
            if (drop && f.kind !== 'boss') powerups.push(makePowerup(f.x, f.y, drop));
            if (f.kind === 'boss') statusEl.textContent = 'Thorn Queen down! +200';
            foes.splice(foes.indexOf(f), 1);
          }
          break;
        }
      }
    }
    bullets = bullets.filter((b) => !b.dead);
    for (const p of [...pickups]) {
      if (dist(player, p) < player.r + p.r + 4) {
        collectPickup(p, now);
        pickups.splice(pickups.indexOf(p), 1);
      }
    }
    for (const f of [...foes]) {
      if (dist(player, f) < player.r + f.r - 6) {
        const reason = f.kind === 'wasp' ? 'a thornwasp stung the moth' : f.kind === 'mite' ? 'a dusk mite bit the moth' : f.kind === 'boss' ? 'the Thorn Queen struck the moth' : 'a thorn seed hit the moth';
        loseLife(now, reason);
        if (f.kind === 'seed') foes.splice(foes.indexOf(f), 1);
        if (game.mode !== 'play') break;
      }
    }
    for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; }
    sparks = sparks.filter((s) => s.life > 0);
    if (waveDone) {
      game.wave++;
      game.waveGoal = waveTable(game.wave).waveGoal;
      director.startWave(game.wave);
      game.score += 100 * game.wave;
      game.banner = game.wave % 5 === 0 ? 'WAVE ' + game.wave + ' — THE THORN QUEEN' : 'WAVE ' + game.wave + ' — FASTER WASPS';
      game.bannerUntil = now + 2200;
      sound.waveClear();
      statusEl.textContent = 'Wave ' + game.wave + '. Score ' + game.score;
    }
  }
  if (input.consumeKey('enter') || input.consumeKey(' ')) {
    if (game.mode === 'title') { sound.unlock(); resetGame(); }
  }
  if (input.consumeKey('r') && game.mode === 'over') resetGame();
  if (input.consumeKey('p') && game.mode === 'play') game.paused = !game.paused;
  if (input.consumeKey('m')) sound.toggleMute();
  if (input.state.mouseDown && game.mode === 'title') { sound.unlock(); resetGame(); input.state.mouseDown = false; }
  if (input.state.mouseDown && game.mode === 'over') { resetGame(); input.state.mouseDown = false; }
}
function render(now) {
  const t = now / 1000;
  drawBackground(ctx, t, stars);
  for (const p of pickups) drawPickup(ctx, p, t);
  for (const u of powerups) drawPowerup(ctx, u, t);
  for (const f of foes) drawFoe(ctx, f, t);
  if (game.mode !== 'title') drawMoth(ctx, player, now);
  drawBulletsAndSparks(ctx, bullets, sparks);
  drawHud(ctx, { wave: game.wave, waveGoal: game.waveGoal, score: game.score, lives: game.lives, combo: game.combo, best: game.best, killed: game.killed, powers: activePowerups(game, now) });
  if (game.mode === 'play' && now < game.bannerUntil) {
    drawWaveBanner(ctx, game.banner, Math.min(1, (game.bannerUntil - now) / 600));
  }
  if (game.mode === 'title') drawTitle(ctx, t);
  if (game.mode === 'over') drawGameOver(ctx, { score: game.score, wave: game.wave, totalKills: game.totalKills, bestCombo: game.bestCombo, best: game.best });
  if (game.paused && game.mode === 'play') drawPaused(ctx);
}
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt, now);
  render(now);
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=start|play|end stages a readable, deterministic scene.
stageShot({ game, player, foes, pickups, powerups, bullets, director, resetGame, makeState: () => game });
requestAnimationFrame(frame);
