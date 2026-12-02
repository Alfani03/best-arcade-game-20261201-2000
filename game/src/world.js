// Ember Garden — the world: Pip the lantern beetle, the blight spores
// drifting down the night garden, pollen bolts, dewdrops, waves and the
// combo that pays for risk. Pure rules, no drawing, no sound: the
// renderer and the screenshot autopilot both read this state.
import {
  BRAVE_DISTANCE, BULLET_RADIUS, BULLET_SPEED, COMBO_MAX, COMBO_WINDOW,
  ENEMIES, FIELD, GRAZE_DISTANCE, MAX_LIVES, PICKUPS, PLAYER, START_LIVES,
  STEP, WAVE_CLEAR_BONUS,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_WAVE = 4;
export const EVENT_PICKUP = 8;
export const EVENT_POP = 16;
export const EVENT_SPLIT = 32;

function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      player: {
        x: FIELD.width / 2, y: FIELD.height - 70,
        fireCd: 0, dashCd: 0, dashT: 0, dashX: 0, dashY: -1, invulnT: 0,
      },
      bullets: [], enemies: [], pickups: [], particles: [], floaters: [],
      wave: 1, score: 0, lives: START_LIVES, combo: 0, comboT: 0,
      kills: 0, blight: 0, dashId: 0,
      waveState: 'intro', waveT: 2.2, spawnQueue: [], spawnT: 0,
      shake: 0, over: false, cause: '', time: 0,
    };
  }

  function multiplier() {
    return Math.min(1 + Math.floor(state.combo / 4), COMBO_MAX);
  }

  function addFloater(x, y, text, color) {
    state.floaters.push({ x, y, text, color: color ?? '#ffe08a', ttl: 1.1 });
  }

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const angle = random.range(0, Math.PI * 2);
      const v = random.range(speed * 0.3, speed);
      state.particles.push({
        x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v,
        ttl: random.range(0.35, 0.8), color, size: random.range(2, 5),
      });
    }
  }

  function spawnEnemy(type, x) {
    const def = ENEMIES[type];
    state.enemies.push({
      type, x, y: -30, baseX: x, hp: def.hp, maxHp: def.hp,
      radius: def.radius, speed: def.speed * random.range(0.9, 1.15),
      score: def.score, age: random.range(0, Math.PI * 2),
      phase: random.range(0, Math.PI * 2), grazed: false, lastDash: -1,
    });
  }

  function buildWave(n) {
    const queue = [];
    const count = 8 + 3 * n;
    const gap = Math.max(0.28, 0.5 - n * 0.02);
    for (let i = 0; i < count; i += 1) {
      let type = 'mote';
      const roll = random.next();
      if (n >= 4 && roll < 0.12) type = 'husk';
      else if (n >= 3 && roll < 0.32) type = 'pod';
      else if (n >= 2 && roll < 0.57) type = 'wisp';
      queue.push({ type, x: random.range(40, FIELD.width - 40), delay: i * gap + random.range(0, 0.3) });
    }
    return queue;
  }

  function killEnemy(enemy, index, events) {
    const def = ENEMIES[enemy.type];
    const brave = dist(enemy.x, enemy.y, state.player.x, state.player.y) < BRAVE_DISTANCE;
    const points = def.score * multiplier() * (brave ? 2 : 1);
    state.score += points;
    state.combo += 1;
    state.comboT = COMBO_WINDOW;
    state.kills += 1;
    burst(enemy.x, enemy.y, def.core, enemy.type === 'husk' ? 16 : 9, 170);
    addFloater(enemy.x, enemy.y - 14, brave ? `+${points} BRAVE!` : `+${points}`, brave ? '#ffb347' : '#ffe08a');
    state.enemies.splice(index, 1);
    if (enemy.type === 'pod') {
      spawnEnemy('mote', Math.max(30, enemy.x - 26));
      spawnEnemy('mote', Math.min(FIELD.width - 30, enemy.x + 26));
      state.enemies[state.enemies.length - 2].y = enemy.y;
      state.enemies[state.enemies.length - 1].y = enemy.y;
      return events | EVENT_POP | EVENT_SPLIT;
    }
    const dewChance = enemy.type === 'husk' ? 0.4 : enemy.type === 'pod' ? 0.3 : 0.14;
    if (random.chance(dewChance)) {
      state.pickups.push({ kind: 'dew', x: enemy.x, y: enemy.y, vy: 70, phase: random.range(0, 6) });
    } else if (enemy.type === 'husk' && state.lives < MAX_LIVES && random.chance(0.25)) {
      state.pickups.push({ kind: 'heart', x: enemy.x, y: enemy.y, vy: 60, phase: 0 });
    }
    return events | EVENT_POP;
  }

  function hitPlayer(enemy) {
    const player = state.player;
    state.lives -= 1;
    state.combo = 0;
    state.comboT = 0;
    player.invulnT = PLAYER.invulnerableTime;
    state.shake = 0.5;
    state.cause = `a ${ENEMIES[enemy.type].name} spore`;
    burst(player.x, player.y, '#ff5f7a', 18, 240);
    addFloater(player.x, player.y - 30, 'HIT!', '#ff8fa3');
    // Mercy burst: spores crowding the beetle pop, so the death reads clearly.
    for (let i = state.enemies.length - 1; i >= 0; i -= 1) {
      const other = state.enemies[i];
      if (dist(other.x, other.y, player.x, player.y) < 95) {
        burst(other.x, other.y, ENEMIES[other.type].core, 6, 140);
        state.enemies.splice(i, 1);
      }
    }
    if (state.lives <= 0) {
      state.over = true;
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  function step(dt, control) {
    let events = 0;
    const player = state.player;
    state.time += dt;
    if (state.over) {
      updateFx(dt);
      return 0;
    }

    if (state.comboT > 0) {
      state.comboT -= dt;
      if (state.comboT <= 0) state.combo = 0;
    }
    if (player.invulnT > 0) player.invulnT -= dt;
    if (player.fireCd > 0) player.fireCd -= dt;
    if (player.dashCd > 0) player.dashCd -= dt;
    if (state.shake > 0) state.shake -= dt;

    // Wave flow: a short banner, then the queue drips spores in.
    if (state.waveState === 'intro') {
      state.waveT -= dt;
      if (state.waveT <= 0) {
        state.waveState = 'active';
        state.spawnQueue = buildWave(state.wave);
        state.spawnT = 0;
      }
    } else if (state.spawnQueue.length > 0) {
      state.spawnT += dt;
      while (state.spawnQueue.length > 0 && state.spawnQueue[0].delay <= state.spawnT) {
        const next = state.spawnQueue.shift();
        spawnEnemy(next.type, next.x);
      }
    }

    // Movement: keys first, then the mouse steers when no key is held.
    const move = control.move;
    if (player.dashT > 0) {
      player.dashT -= dt;
      player.x += player.dashX * PLAYER.dashSpeed * dt;
      player.y += player.dashY * PLAYER.dashSpeed * dt;
    } else if (move.keys) {
      player.x += move.x * PLAYER.speed * dt;
      player.y += move.y * PLAYER.speed * dt;
    } else if (control.mouse) {
      const dx = control.mouse.x - player.x;
      const dy = control.mouse.y - player.y;
      const d = Math.hypot(dx, dy);
      if (d > 6) {
        const v = Math.min(PLAYER.speed, d * 8);
        player.x += (dx / d) * v * dt;
        player.y += (dy / d) * v * dt;
      }
    }
    player.x = Math.max(24, Math.min(FIELD.width - 24, player.x));
    player.y = Math.max(90, Math.min(FIELD.height - 28, player.y));

    // Dash: a short invulnerable burst that also pops spores it crosses.
    if (control.dash && player.dashCd <= 0 && player.dashT <= 0) {
      player.dashT = PLAYER.dashTime;
      player.dashCd = PLAYER.dashCooldown;
      state.dashId += 1;
      const dir = move.keys ? { x: move.x, y: move.y } : { x: 0, y: -1 };
      const len = Math.hypot(dir.x, dir.y) || 1;
      player.dashX = dir.x / len;
      player.dashY = dir.y / len;
      burst(player.x, player.y, '#ffe08a', 8, 120);
    }

    // Fire: one pollen bolt, two when the combo is hot.
    if (control.firing && player.fireCd <= 0) {
      player.fireCd = PLAYER.fireCooldown;
      const twin = state.combo >= 8;
      state.bullets.push({ x: player.x, y: player.y - 18, vx: 0, vy: -BULLET_SPEED });
      if (twin) {
        state.bullets.push({ x: player.x - 10, y: player.y - 12, vx: -70, vy: -BULLET_SPEED });
        state.bullets.push({ x: player.x + 10, y: player.y - 12, vx: 70, vy: -BULLET_SPEED });
      }
    }

    // Bullets fly and pop spores.
    for (let i = state.bullets.length - 1; i >= 0; i -= 1) {
      const bullet = state.bullets[i];
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      if (bullet.y < -12 || bullet.x < -12 || bullet.x > FIELD.width + 12) {
        state.bullets.splice(i, 1);
        continue;
      }
      for (let j = state.enemies.length - 1; j >= 0; j -= 1) {
        const enemy = state.enemies[j];
        if (dist(bullet.x, bullet.y, enemy.x, enemy.y) < enemy.radius + BULLET_RADIUS) {
          state.bullets.splice(i, 1);
          enemy.hp -= 1;
          burst(bullet.x, bullet.y, '#fff3c4', 3, 90);
          if (enemy.hp <= 0) events |= killEnemy(enemy, j, events);
          break;
        }
      }
    }

    // Spores drift down; wisps weave, pods and husks fall straight.
    for (let i = state.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = state.enemies[i];
      enemy.age += dt;
      enemy.y += enemy.speed * dt;
      if (enemy.type === 'wisp') {
        enemy.x = enemy.baseX + Math.sin(enemy.age * 3 + enemy.phase) * 70;
        enemy.x = Math.max(20, Math.min(FIELD.width - 20, enemy.x));
      } else if (enemy.type === 'mote') {
        enemy.x += Math.sin(enemy.age * 2 + enemy.phase) * 18 * dt;
      }
      if (enemy.y > FIELD.height + 40) {
        state.enemies.splice(i, 1);
        state.combo = 0;
        state.comboT = 0;
        state.blight += 1;
        addFloater(enemy.x, FIELD.height - 50, 'BLIGHT LANDED', '#9fb3c8');
        continue;
      }
      const d = dist(enemy.x, enemy.y, player.x, player.y);
      if (!enemy.grazed && d < enemy.radius + GRAZE_DISTANCE && d >= enemy.radius + PLAYER.radius) {
        enemy.grazed = true;
        state.score += 5;
        state.comboT = COMBO_WINDOW;
        addFloater(enemy.x, enemy.y - 16, '+5 GRAZE', '#7fe7ff');
      }
      if (d < enemy.radius + PLAYER.radius) {
        if (player.dashT > 0) {
          if (enemy.lastDash !== state.dashId) {
            enemy.lastDash = state.dashId;
            enemy.hp -= 1;
            burst(enemy.x, enemy.y, '#ffe08a', 6, 150);
            if (enemy.hp <= 0) events |= killEnemy(enemy, i, events);
          }
        } else if (player.invulnT <= 0) {
          events |= hitPlayer(enemy);
          if (state.over) {
            updateFx(dt);
            return events;
          }
        }
      }
    }

    // Dewdrops and hearts drift down, magnetised near the beetle.
    for (let i = state.pickups.length - 1; i >= 0; i -= 1) {
      const pickup = state.pickups[i];
      pickup.phase += dt;
      pickup.y += pickup.vy * dt;
      const d = dist(pickup.x, pickup.y, player.x, player.y);
      if (d < 100) {
        pickup.x += ((player.x - pickup.x) / d) * 160 * dt;
        pickup.y += ((player.y - pickup.y) / d) * 160 * dt;
      }
      if (pickup.y > FIELD.height + 20) {
        state.pickups.splice(i, 1);
        continue;
      }
      if (d < PLAYER.radius + PICKUPS[pickup.kind].radius + 6) {
        state.pickups.splice(i, 1);
        if (pickup.kind === 'heart') {
          state.lives = Math.min(MAX_LIVES, state.lives + 1);
          addFloater(player.x, player.y - 30, '+1 LIFE', '#ff8fa3');
        } else {
          const points = PICKUPS.dew.score * multiplier();
          state.score += points;
          state.combo += 1;
          state.comboT = COMBO_WINDOW;
          addFloater(pickup.x, pickup.y - 12, `+${points} DEW`, '#7fe7ff');
        }
        burst(pickup.x, pickup.y, PICKUPS[pickup.kind].color, 7, 110);
        events |= EVENT_PICKUP;
      }
    }

    // Wave cleared: bonus, banner, next wave.
    if (state.waveState === 'active' && state.spawnQueue.length === 0 && state.enemies.length === 0) {
      const bonus = WAVE_CLEAR_BONUS * state.wave;
      state.score += bonus;
      addFloater(FIELD.width / 2, FIELD.height / 2 - 40, `WAVE BONUS +${bonus}`, '#ffe08a');
      state.wave += 1;
      state.waveState = 'intro';
      state.waveT = 2.5;
      events |= EVENT_WAVE;
    }

    updateFx(dt);
    return events;
  }

  function updateFx(dt) {
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 60 * dt;
      p.ttl -= dt;
      if (p.ttl <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floaters.length - 1; i >= 0; i -= 1) {
      const f = state.floaters[i];
      f.y -= 34 * dt;
      f.ttl -= dt;
      if (f.ttl <= 0) state.floaters.splice(i, 1);
    }
  }

  return {
    state,
    multiplier,
    reset() {
      const next = freshState();
      for (const key of Object.keys(next)) state[key] = next[key];
    },
    step,
  };
}
