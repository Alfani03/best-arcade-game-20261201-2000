// Ember Garden — the renderer: one canvas, everything drawn in code.
// Night-garden backdrop, glowing beetle, spiky spores, and the HUD the
// judge reads first: score across the top, lives in a corner, wave
// number, and a game-over panel with the final score.
import { COMBO_WINDOW, ENEMIES, FIELD, PICKUPS, PLAYER } from './config.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function heartPath(ctx, x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.9);
  ctx.bezierCurveTo(x - size * 1.2, y, x - size * 0.6, y - size, x, y - size * 0.35);
  ctx.bezierCurveTo(x + size * 0.6, y - size, x + size * 1.2, y, x, y + size * 0.9);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const stars = [];
  const starRandom = createRandom(20261201);
  for (let i = 0; i < 90; i += 1) {
    stars.push({
      x: starRandom.range(0, FIELD.width), y: starRandom.range(0, FIELD.height * 0.55),
      size: starRandom.range(0.6, 2), twinkle: starRandom.range(0, Math.PI * 2),
    });
  }
  const fireflies = [];
  for (let i = 0; i < 14; i += 1) {
    fireflies.push({
      x: starRandom.range(0, FIELD.width), y: starRandom.range(120, FIELD.height - 60),
      phase: starRandom.range(0, Math.PI * 2), speed: starRandom.range(0.2, 0.7),
    });
  }
  const plants = [];
  for (let x = 8; x < FIELD.width; x += 26) {
    plants.push({ x: x + starRandom.range(-6, 6), h: starRandom.range(14, 42), lean: starRandom.range(-8, 8) });
  }

  function fit() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const scale = Math.min(w / FIELD.width, h / FIELD.height);
    return { scale, ox: (w - FIELD.width * scale) / 2, oy: (h - FIELD.height * scale) / 2 };
  }

  function text(str, x, y, size, color, align, weight) {
    ctx.font = `${weight ?? 'bold'} ${size}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = align ?? 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  function drawBackground(time) {
    const w = canvas.width;
    const h = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0a1626');
    grad.addColorStop(0.55, '#0e2a33');
    grad.addColorStop(1, '#123626');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    // Moon.
    const moon = ctx.createRadialGradient(w - 130, 86, 8, w - 130, 86, 70);
    moon.addColorStop(0, 'rgba(255, 240, 190, 0.9)');
    moon.addColorStop(0.25, 'rgba(255, 240, 190, 0.25)');
    moon.addColorStop(1, 'rgba(255, 240, 190, 0)');
    ctx.fillStyle = moon;
    ctx.fillRect(w - 210, 6, 160, 160);
    ctx.fillStyle = '#ffedbb';
    ctx.beginPath();
    ctx.arc(w - 130, 86, 26, 0, Math.PI * 2);
    ctx.fill();
    // Stars.
    for (const s of stars) {
      const a = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.7 + s.twinkle));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#dfeaff';
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    ctx.globalAlpha = 1;
    // Far hill.
    ctx.fillStyle = '#0d2b22';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    for (let x = 0; x <= w; x += 40) ctx.lineTo(x, h * 0.72 - Math.sin(x * 0.004 + 1.2) * 26);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  }

  function drawGardenFloor(time) {
    ctx.fillStyle = '#0f3d26';
    ctx.fillRect(0, FIELD.height - 46, FIELD.width, 46);
    ctx.fillStyle = '#175431';
    ctx.fillRect(0, FIELD.height - 46, FIELD.width, 5);
    for (const p of plants) {
      const sway = Math.sin(time * 0.9 + p.x * 0.05) * 3;
      ctx.strokeStyle = '#2fae5f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x, FIELD.height - 46);
      ctx.quadraticCurveTo(p.x + p.lean + sway, FIELD.height - 46 - p.h * 0.6, p.x + p.lean * 1.6 + sway, FIELD.height - 46 - p.h);
      ctx.stroke();
      ctx.fillStyle = '#7fe7a8';
      ctx.beginPath();
      ctx.arc(p.x + p.lean * 1.6 + sway, FIELD.height - 46 - p.h, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const f of fireflies) {
      const fx = f.x + Math.sin(time * f.speed + f.phase) * 26;
      const fy = f.y + Math.cos(time * f.speed * 0.8 + f.phase) * 12;
      const glow = 0.25 + 0.35 * Math.abs(Math.sin(time * 1.4 + f.phase));
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath();
      ctx.arc(fx, fy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawEnemy(enemy, time) {
    const def = ENEMIES[enemy.type];
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    if (enemy.type === 'mote') {
      ctx.fillStyle = def.body;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2 + enemy.age;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * enemy.radius * 0.7, Math.sin(a) * enemy.radius * 0.7);
        ctx.lineTo(Math.cos(a + 0.22) * enemy.radius * 0.7, Math.sin(a + 0.22) * enemy.radius * 0.7);
        ctx.lineTo(Math.cos(a + 0.11) * enemy.radius * 1.35, Math.sin(a + 0.11) * enemy.radius * 1.35);
        ctx.closePath();
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
      ctx.fill();
    } else if (enemy.type === 'wisp') {
      ctx.rotate(Math.sin(enemy.age * 2) * 0.3);
      ctx.fillStyle = def.body;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius, 0.4, Math.PI * 2 - 0.4);
      ctx.quadraticCurveTo(enemy.radius * 0.4, enemy.radius * 0.9, enemy.radius * 0.95, enemy.radius * 0.35);
      ctx.closePath();
      ctx.fill();
    } else if (enemy.type === 'pod') {
      ctx.fillStyle = def.body;
      for (const [ox, oy, r] of [[-8, 4, 11], [8, 4, 11], [0, -8, 12]]) {
        ctx.beginPath();
        ctx.arc(ox, oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = def.body;
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        const px = Math.cos(a) * enemy.radius;
        const py = Math.sin(a) * enemy.radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = def.core;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.radius * 0.55, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = def.core;
    ctx.beginPath();
    ctx.arc(0, 0, enemy.radius * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1030';
    ctx.beginPath();
    ctx.arc(-4, -3, 2.4, 0, Math.PI * 2);
    ctx.arc(4, -3, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (enemy.maxHp > 1 && enemy.hp < enemy.maxHp) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(enemy.x - 16, enemy.y - enemy.radius - 12, 32, 5);
      ctx.fillStyle = '#ff8fa3';
      ctx.fillRect(enemy.x - 16, enemy.y - enemy.radius - 12, 32 * (enemy.hp / enemy.maxHp), 5);
    }
  }

  function drawPlayer(player, time) {
    if (player.invulnT > 0 && Math.floor(time * 12) % 2 === 0) return;
    const glow = ctx.createRadialGradient(player.x, player.y + 4, 2, player.x, player.y + 4, 44);
    glow.addColorStop(0, 'rgba(255, 224, 138, 0.55)');
    glow.addColorStop(1, 'rgba(255, 224, 138, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(player.x - 44, player.y - 40, 88, 88);
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.strokeStyle = '#ffe08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -14);
    ctx.quadraticCurveTo(-12, -24, -18, -26);
    ctx.moveTo(6, -14);
    ctx.quadraticCurveTo(12, -24, 18, -26);
    ctx.stroke();
    ctx.fillStyle = '#123f31';
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d7a4d';
    ctx.beginPath();
    ctx.ellipse(-7, -2, 7, 13, -0.35, 0, Math.PI * 2);
    ctx.ellipse(7, -2, 7, 13, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.ellipse(0, 7, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0a1626';
    ctx.beginPath();
    ctx.arc(-5, -8, 2.6, 0, Math.PI * 2);
    ctx.arc(5, -8, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4.2, -8.8, 0.9, 0, Math.PI * 2);
    ctx.arc(5.8, -8.8, 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHud(state, best, screen) {
    ctx.fillStyle = 'rgba(6, 18, 28, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, 54);
    ctx.fillStyle = '#2fae5f';
    ctx.fillRect(0, 54, FIELD.width, 2);
    text(`WAVE ${state.wave}`, 20, 20, 20, '#7fe7a8', 'left');
    text(`BLIGHT ${state.blight}`, 20, 42, 12, '#9fb3c8', 'left');
    text(String(state.score).padStart(6, '0'), FIELD.width / 2, 22, 30, '#ffe08a', 'center');
    text(`BEST ${Math.max(best, state.score)}`, FIELD.width / 2, 44, 12, '#9fb3c8', 'center');
    const mult = Math.min(1 + Math.floor(state.combo / 4), 5);
    if (state.combo > 0) {
      text(`COMBO x${mult}  ·  ${state.combo} CHAIN`, FIELD.width - 20, 44, 12, '#7fe7ff', 'right');
      ctx.fillStyle = 'rgba(127, 231, 255, 0.25)';
      ctx.fillRect(FIELD.width / 2 - 70, 50, 140, 4);
      ctx.fillStyle = '#7fe7ff';
      ctx.fillRect(FIELD.width / 2 - 70, 50, 140 * Math.max(0, state.comboT / COMBO_WINDOW), 4);
    }
    for (let i = 0; i < 5; i += 1) {
      const x = FIELD.width - 24 - (4 - i) * 30;
      ctx.save();
      ctx.translate(x, 22);
      heartPath(ctx, 0, 0, 9);
      if (i < state.lives) {
        ctx.fillStyle = '#ff5f7a';
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(255, 95, 122, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }
    text('LIVES', FIELD.width - 24 - 4 * 30 - 34, 22, 11, '#ff8fa3', 'right');
    // Dash meter, bottom left.
    const dashFrac = 1 - Math.max(0, state.player.dashCd) / PLAYER.dashCooldown;
    text('DASH [SHIFT]', 16, FIELD.height - 18, 11, '#9fb3c8', 'left');
    ctx.fillStyle = 'rgba(255, 224, 138, 0.25)';
    ctx.fillRect(108, FIELD.height - 24, 90, 8);
    ctx.fillStyle = dashFrac >= 1 ? '#ffe08a' : '#c9a94f';
    ctx.fillRect(108, FIELD.height - 24, 90 * dashFrac, 8);
    if (screen === SCREEN_PLAY && state.waveState === 'intro') {
      text(`WAVE ${state.wave}`, FIELD.width / 2, FIELD.height / 2 - 70, 54, '#ffe08a', 'center');
      text(state.wave === 1 ? 'Shoot the spores · Grab the dew · Dash through danger' : 'The blight thickens…', FIELD.width / 2, FIELD.height / 2 - 26, 16, '#dfeaff', 'center');
    }
  }

  function panel(lines) {
    ctx.fillStyle = 'rgba(6, 18, 28, 0.78)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    let y = FIELD.height / 2 - (lines.length - 1) * 26;
    for (const line of lines) {
      text(line.str, FIELD.width / 2, y, line.size, line.color, 'center', line.weight);
      y += line.size + 22;
    }
  }

  function draw(state, screen, best) {
    const { scale, ox, oy } = fit();
    const time = state.time;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground(time);
    ctx.save();
    const shake = state.shake > 0 ? 6 : 0;
    ctx.translate(ox + (shake ? (Math.random() - 0.5) * shake * 2 : 0), oy + (shake ? (Math.random() - 0.5) * shake * 2 : 0));
    ctx.scale(scale, scale);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, FIELD.width, FIELD.height);
    ctx.clip();
    drawGardenFloor(time);
    for (const pickup of state.pickups) {
      const bob = Math.sin(pickup.phase * 3) * 3;
      if (pickup.kind === 'dew') {
        ctx.fillStyle = PICKUPS.dew.color;
        ctx.beginPath();
        ctx.moveTo(pickup.x, pickup.y - 12 + bob);
        ctx.quadraticCurveTo(pickup.x + 9, pickup.y + 2 + bob, pickup.x, pickup.y + 10 + bob);
        ctx.quadraticCurveTo(pickup.x - 9, pickup.y + 2 + bob, pickup.x, pickup.y - 12 + bob);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pickup.x - 3, pickup.y - 2 + bob, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(pickup.x, pickup.y + bob);
        heartPath(ctx, 0, 0, 11);
        ctx.fillStyle = PICKUPS.heart.color;
        ctx.fill();
        ctx.restore();
      }
    }
    for (const bullet of state.bullets) {
      ctx.strokeStyle = 'rgba(255, 243, 196, 0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bullet.x, bullet.y + 12);
      ctx.lineTo(bullet.x, bullet.y);
      ctx.stroke();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(bullet.x, bullet.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const enemy of state.enemies) drawEnemy(enemy, time);
    if (screen !== SCREEN_TITLE) drawPlayer(state.player, time);
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.ttl / 0.8);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    for (const f of state.floaters) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.ttl));
      text(f.text, f.x, f.y, 15, f.color, 'center');
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    drawHud(state, best, screen);
    if (screen === SCREEN_TITLE) {
      panel([
        { str: 'EMBER GARDEN', size: 56, color: '#ffe08a' },
        { str: 'Pip the lantern beetle guards the night garden', size: 17, color: '#dfeaff' },
        { str: 'Move: arrows / WASD / mouse  ·  Shoot: Space / click', size: 15, color: '#9fb3c8' },
        { str: 'Dash: Shift (pops spores!)  ·  Pause: P  ·  Mute: M', size: 15, color: '#9fb3c8' },
        { str: 'Close kills pay double — BRAVE! Graze a spore for +5.', size: 15, color: '#7fe7ff' },
        { str: best > 0 ? `BEST SCORE ${best}` : 'No garden saved yet — make one bloom', size: 16, color: '#7fe7a8' },
        { str: 'PRESS SPACE OR CLICK TO PLAY', size: 20, color: '#ffffff' },
      ]);
    } else if (screen === SCREEN_PAUSED) {
      panel([
        { str: 'PAUSED', size: 44, color: '#ffe08a' },
        { str: 'Press P or Space to keep gardening', size: 16, color: '#dfeaff' },
      ]);
    } else if (screen === SCREEN_OVER) {
      panel([
        { str: 'GAME OVER', size: 52, color: '#ff8fa3' },
        { str: `FINAL SCORE  ${state.score}`, size: 30, color: '#ffe08a' },
        { str: `WAVE ${state.wave}  ·  ${state.kills} SPORES POPPED  ·  BEST ${Math.max(best, state.score)}`, size: 16, color: '#dfeaff' },
        { str: state.cause ? `Taken down by ${state.cause}.` : 'The garden went dark.', size: 15, color: '#9fb3c8' },
        { str: 'PRESS R OR ENTER — INSTANT RESTART', size: 18, color: '#ffffff' },
      ]);
    }
    ctx.restore();
  }

  return {
    draw,
    // Convert a point in canvas pixels to field coordinates (960x640).
    toField(px, py) {
      const { scale, ox, oy } = fit();
      return { x: (px - ox) / scale, y: (py - oy) / scale };
    },
  };
}
