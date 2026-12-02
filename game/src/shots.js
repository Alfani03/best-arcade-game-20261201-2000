// Lumen Moth — screenshot staging. Only used when the page has ?shot=... in the URL.
// It stages a real render of the game's own code: title, mid-wave play, or game over.
// No network, no borrowed image: the canvas draws everything below.
import { makeWasp, makeThornSeed, makePollen, makeBullet } from './entities.js';
import { makeBoss } from './boss.js';
import { makePowerup } from './powerups.js';
import { waveTable } from './config.js';

export function stageShot(api) {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  if (!shot) return;
  const { game, director } = api;
  if (shot === 'start') {
    game.mode = 'title';
    game.score = 0; game.lives = 3; game.wave = 1;
    api.pickups.length = 0;
    api.pickups.push(makePollen(240, 220, 'pollen'), makePollen(480, 180, 'pollen'), makePollen(720, 230, 'pollen'), makePollen(620, 330, 'petal'));
    api.foes.length = 0;
    api.foes.push(makeWasp(180, 300, 80, 1), makeWasp(780, 280, -80, 1));
  } else if (shot === 'play') {
    api.resetGame();
    game.score = 1250; game.wave = 3; game.lives = 3; game.combo = 3; game.killed = 9;
    game.waveGoal = waveTable(3).waveGoal;
    director.startWave(3);
    api.foes.length = 0;
    api.foes.push(makeWasp(200, 220, 90, 1), makeWasp(520, 180, -100, 2), makeWasp(800, 260, -90, 1));
    api.foes.push(makeThornSeed(360, 300, 70), makeThornSeed(640, 180, 70));
    api.pickups.length = 0;
    api.pickups.push(makePollen(300, 360, 'pollen'), makePollen(480, 300, 'pollen'), makePollen(660, 380, 'pollen'), makePollen(560, 220, 'petal'));
    api.bullets.length = 0;
    api.bullets.push(makeBullet(480, 420), makeBullet(480, 340));
    api.player.x = 480; api.player.y = 500;
    game.banner = 'WAVE 3 — FASTER WASPS';
    game.bannerUntil = performance.now() + 60000;
  } else if (shot === 'boss') {
    api.resetGame();
    game.score = 3420; game.wave = 5; game.lives = 2; game.combo = 4; game.killed = 28;
    game.waveGoal = waveTable(5).waveGoal;
    game.shield = true; game.rapidUntil = performance.now() + 6000;
    director.startWave(5);
    api.foes.length = 0;
    api.foes.push(makeBoss(480, 260, 5), makeWasp(200, 300, 90, 1), makeWasp(760, 320, -90, 1));
    api.foes.push(makeThornSeed(360, 260, 70), makeThornSeed(640, 260, 70));
    api.pickups.length = 0;
    api.pickups.push(makePollen(300, 420, 'pollen'), makePollen(660, 420, 'pollen'), makePollen(560, 300, 'petal'));
    api.powerups.length = 0;
    api.powerups.push(makePowerup(400, 340, 'shield'), makePowerup(580, 380, 'rapid'));
    api.bullets.length = 0;
    api.bullets.push(makeBullet(480, 420), makeBullet(480, 340));
    api.player.x = 480; api.player.y = 500;
    game.banner = 'WAVE 5 — THE THORN QUEEN';
    game.bannerUntil = performance.now() + 60000;
  } else if (shot === 'end') {
    api.resetGame();
    game.score = 2480; game.wave = 5; game.lives = 0; game.totalKills = 41; game.bestCombo = 5; game.best = 2480;
    game.waveGoal = waveTable(5).waveGoal;
    game.mode = 'over';
    api.foes.length = 0;
    api.foes.push(makeWasp(220, 240, 80, 1), makeWasp(740, 260, -80, 1));
    api.pickups.length = 0;
    api.pickups.push(makePollen(480, 380, 'pollen'));
  }
}
