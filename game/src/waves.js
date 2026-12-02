// Lumen Moth — wave director: spawn patterns that escalate in a readable way.
import { waveTable, VIEW_W, PLAY_TOP } from './config.js';
import { makeWasp, makeThornSeed, makePollen, makeMite } from './entities.js';
import { makeBoss } from './boss.js';

export function createWaveDirector() {
  return {
    wave: 1,
    spawned: 0,
    killed: 0,
    collected: 0,
    spawnTimer: 0,
    pollenTimer: 0,
    table: waveTable(1),
    reset() {
      this.wave = 1; this.spawned = 0; this.killed = 0; this.collected = 0;
      this.spawnTimer = 0; this.pollenTimer = 0; this.table = waveTable(1);
    },
    startWave(wave) {
      this.wave = wave; this.spawned = 0; this.killed = 0;
      this.table = waveTable(wave);
      this.bossSpawned = false;
    },
    update(dt, foes, pickups) {
      this.spawnTimer -= dt * 1000;
      this.pollenTimer -= dt * 1000;
      if (this.wave % 5 === 0 && !this.bossSpawned) {
        foes.push(makeBoss(VIEW_W / 2, PLAY_TOP + 200, this.wave));
        this.bossSpawned = true;
      }
      if (this.spawnTimer <= 0 && this.spawned < this.table.waspCount) {
        const fromLeft = Math.random() < 0.5;
        const x = fromLeft ? -30 : VIEW_W + 30;
        const y = PLAY_TOP + 40 + Math.random() * 220;
        if (this.wave >= 2 && Math.random() < 0.3) {
          foes.push(makeMite(x, y, 240 + this.wave * 8));
        } else {
          foes.push(makeWasp(x, y, this.table.waspSpeed * (fromLeft ? 1 : -1), this.wave >= 4 ? 2 : 1));
        }
        this.spawned++;
        this.spawnTimer = this.table.spawnGapMs;
        if (this.wave >= 2 && Math.random() < 0.45) {
          foes.push(makeThornSeed(60 + Math.random() * (VIEW_W - 120), PLAY_TOP + 10, this.table.seedSpeed));
        }
      }
      if (this.pollenTimer <= 0 && pickups.filter((p) => p.kind === 'pollen').length < this.table.pollenTarget) {
        const kind = Math.random() < 0.12 ? 'petal' : 'pollen';
        pickups.push(makePollen(70 + Math.random() * (VIEW_W - 140), PLAY_TOP + 50 + Math.random() * 360, kind));
        this.pollenTimer = 900 + Math.random() * 700;
      }
      const bossDone = this.wave % 5 !== 0 || foes.filter((f) => f.kind === 'boss').length === 0;
      const done = this.spawned >= this.table.waspCount && foes.filter((f) => f.kind === 'wasp' || f.kind === 'mite').length === 0 && bossDone;
      return done;
    },
  };
}
