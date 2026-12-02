// Lumen Moth — all drawing: night garden, moth, foes, pollen, HUD and screens.
import { VIEW_W, VIEW_H, PLAY_TOP, MAX_LIVES, PALETTE } from './config.js';

export function drawBackground(ctx, t, stars) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, PALETTE.nightDeep);
  g.addColorStop(1, PALETTE.night);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (const s of stars) {
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * s.tw + s.ph));
    ctx.fillStyle = '#fff8d6';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#0e1a3a';
  for (let i = 0; i < 7; i++) {
    const x = 60 + i * 140;
    ctx.beginPath();
    ctx.moveTo(x, 640); ctx.lineTo(x + 28, 470 + (i % 3) * 22); ctx.lineTo(x + 56, 640);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,209,102,0.08)';
  ctx.beginPath(); ctx.arc(830, 110, 54, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.lantern;
  ctx.beginPath(); ctx.arc(830, 110, 34, 0, Math.PI * 2); ctx.fill();
}
export function drawMoth(ctx, p, now) {
  const blink = now < p.invulnUntil && Math.floor(now / 90) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const flap = Math.sin(p.wing) * 0.55;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.fillStyle = PALETTE.mothWing;
  ctx.beginPath(); ctx.ellipse(-13, -6 - flap * 8, 15, 9, -0.5 - flap * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(13, -6 - flap * 8, 15, 9, 0.5 + flap * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.mothBody;
  ctx.beginPath(); ctx.ellipse(0, 2, 8, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a5c00'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-4, -12); ctx.quadraticCurveTo(-14, -26, -20, -24); ctx.moveTo(4, -12); ctx.quadraticCurveTo(14, -26, 20, -24); ctx.stroke();
  ctx.fillStyle = '#1a1a2e';
  ctx.beginPath(); ctx.arc(-3, -6, 2, 0, Math.PI * 2); ctx.arc(3, -6, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
  const glow = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 52);
  glow.addColorStop(0, 'rgba(255,224,102,0.30)');
  glow.addColorStop(1, 'rgba(255,224,102,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(p.x, p.y, 52, 0, Math.PI * 2); ctx.fill();
}
export function drawPowerup(ctx, p, t) {
  const bob = Math.sin(t * 2.4 + p.t) * 3;
  ctx.save();
  ctx.translate(p.x, p.y + bob);
  const colors = { shield: '#4cc9f0', rapid: '#ff9f1c', magnet: '#b5179e' };
  const letters = { shield: 'S', rapid: 'R', magnet: 'M' };
  ctx.fillStyle = colors[p.kind] || '#fff';
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(letters[p.kind] || '?', 0, 1);
  ctx.restore();
}
export function drawBoss(ctx, f, t) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.fillStyle = '#7b2cbf';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.lineTo(Math.cos(a) * 46, Math.sin(a) * 46);
    ctx.lineTo(Math.cos(a + 0.4) * 22, Math.sin(a + 0.4) * 22);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.wasp;
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1a00';
  ctx.fillRect(-16, -22, 7, 44); ctx.fillRect(0, -22, 7, 44); ctx.fillRect(16, -22, 7, 44);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(-20, -28); ctx.lineTo(-10, -44); ctx.lineTo(0, -28); ctx.lineTo(10, -44); ctx.lineTo(20, -28); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff5964';
  ctx.beginPath(); ctx.arc(-10, -2, 4, 0, Math.PI * 2); ctx.arc(10, -2, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(f.x - 42, f.y - 58, 84, 7);
  ctx.fillStyle = '#ff5964';
  ctx.fillRect(f.x - 42, f.y - 58, 84 * Math.max(0, f.hp / f.maxHp), 7);
}
export function drawFoe(ctx, f, t) {
  if (f.kind === 'boss') { drawBoss(ctx, f, t); return; }
  if (f.kind === 'mite') {
    ctx.save();
    ctx.translate(f.x, f.y + Math.sin(t * 6 + f.t) * 8);
    ctx.fillStyle = '#5a189a';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffea00';
    ctx.beginPath(); ctx.arc(-3, -2, 2, 0, Math.PI * 2); ctx.arc(3, -2, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.translate(f.x, f.y);
  if (f.kind === 'wasp') {
    const wob = Math.sin(t * 3 + f.t) * 6;
    ctx.translate(0, wob * 0.3);
    ctx.fillStyle = PALETTE.wasp;
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b1a00';
    ctx.fillRect(-8, -11, 4, 22); ctx.fillRect(1, -11, 4, 22);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(-8, -13, 10, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, -13, 10, 5, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff5964';
    ctx.beginPath(); ctx.arc(-5, -1, 2.5, 0, Math.PI * 2); ctx.arc(5, -1, 2.5, 0, Math.PI * 2); ctx.fill();
    if (f.hp > 1) { ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('x2', 0, -20); }
  } else {
    ctx.rotate(f.rot);
    ctx.fillStyle = PALETTE.thorn;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13);
      ctx.lineTo(Math.cos(a + 0.5) * 5, Math.sin(a + 0.5) * 5);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
export function drawPickup(ctx, p, t) {
  const bob = Math.sin(t * 2.4 + p.t) * 4;
  const y = p.y + bob;
  ctx.save();
  ctx.translate(p.x, y);
  if (p.kind === 'petal') {
    ctx.fillStyle = PALETTE.petal;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + t;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * 8, Math.sin(a) * 8, 7, 5, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
    glow.addColorStop(0, 'rgba(255,224,102,0.55)');
    glow.addColorStop(1, 'rgba(255,224,102,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.pollen;
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(-2, -2, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
export function drawBulletsAndSparks(ctx, bullets, sparks) {
  for (const b of bullets) {
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,224,102,0.5)';
    ctx.beginPath(); ctx.arc(b.x, b.y + 8, 3, 0, Math.PI * 2); ctx.fill();
  }
  for (const s of sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.max);
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
}
export function drawHud(ctx, s) {
  ctx.fillStyle = 'rgba(4,8,22,0.85)';
  ctx.fillRect(0, 0, VIEW_W, PLAY_TOP);
  ctx.fillStyle = PALETTE.lantern;
  ctx.fillRect(0, PLAY_TOP - 3, VIEW_W, 3);
  ctx.fillStyle = PALETTE.hud;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('WAVE ' + s.wave, 18, 22);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#9fb3ff';
  ctx.fillText('GOAL ' + s.waveGoal + '  •  ' + s.killed + ' DOWN', 18, 44);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.hud;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(String(s.score).padStart(6, '0'), VIEW_W / 2, 26);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#9fb3ff';
  ctx.fillText('SCORE', VIEW_W / 2, 50);
  if (s.combo > 1) {
    ctx.fillStyle = PALETTE.lantern;
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('COMBO x' + s.combo, VIEW_W / 2 + 150, 26);
  }
  if (s.powers && s.powers.length) {
    ctx.fillStyle = '#4cc9f0';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(s.powers.join('  •  '), 300, 26);
    ctx.textAlign = 'center';
  }
  ctx.textAlign = 'right';
  for (let i = 0; i < MAX_LIVES; i++) {
    const x = VIEW_W - 24 - i * 30, y = 24;
    ctx.fillStyle = i < s.lives ? '#ff5964' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(x, y + 7); ctx.bezierCurveTo(x - 11, y - 3, x - 6, y - 12, x, y - 5);
    ctx.bezierCurveTo(x + 6, y - 12, x + 11, y - 3, x, y + 7);
    ctx.fill();
  }
  ctx.fillStyle = '#9fb3ff'; ctx.font = '12px sans-serif';
  ctx.fillText('LIVES', VIEW_W - 18, 48);
  ctx.textAlign = 'left';
}
export function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(4,8,22,0.72)';
  ctx.fillRect(0, PLAY_TOP, VIEW_W, VIEW_H - PLAY_TOP);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.lantern;
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText('LUMEN MOTH', VIEW_W / 2, 210);
  ctx.fillStyle = '#fff3b0';
  ctx.font = '20px sans-serif';
  ctx.fillText('— Lantern Run —', VIEW_W / 2, 248);
  ctx.fillStyle = PALETTE.hud;
  ctx.font = '16px sans-serif';
  ctx.fillText('Gather pollen. Dodge thornwasps. Shoot light. Dare close for +25.', VIEW_W / 2, 300);
  ctx.fillText('Move: arrows / WASD / mouse  •  Shoot: Space / click  •  M: mute  •  P: pause', VIEW_W / 2, 328);
  ctx.fillStyle = '#4cc9f0';
  ctx.font = '15px sans-serif';
  ctx.fillText('Power-ups: Shield (S) blocks one hit • Rapid (R) doubles fire • Magnet (M) pulls pollen', VIEW_W / 2, 354);
  ctx.fillStyle = '#ff9ff3';
  ctx.fillText('Every 5th wave: the THORN QUEEN boss — break her crown for +200.', VIEW_W / 2, 376);
  ctx.fillStyle = Math.floor(t * 2) % 2 ? PALETTE.lantern : '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Press ENTER or click to start', VIEW_W / 2, 418);
  ctx.fillStyle = '#9fb3ff'; ctx.font = '13px sans-serif';
  ctx.fillText('An original arcade game — score top, lives top right, wave top left.', VIEW_W / 2, 452);
}
export function drawGameOver(ctx, s) {
  ctx.fillStyle = 'rgba(10,4,12,0.78)';
  ctx.fillRect(0, PLAY_TOP, VIEW_W, VIEW_H - PLAY_TOP);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5964';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText('GAME OVER', VIEW_W / 2, 220);
  ctx.fillStyle = PALETTE.hud;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('FINAL SCORE  ' + String(s.score).padStart(6, '0'), VIEW_W / 2, 285);
  ctx.font = '18px sans-serif';
  ctx.fillText('Wave reached: ' + s.wave + '   •   Wasps down: ' + s.totalKills + '   •   Best combo: x' + s.bestCombo, VIEW_W / 2, 325);
  ctx.fillText('Best score this session: ' + s.best, VIEW_W / 2, 355);
  ctx.fillStyle = PALETTE.lantern;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Press R or click to play again — instant restart', VIEW_W / 2, 410);
}
export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(4,8,22,0.65)';
  ctx.fillRect(0, PLAY_TOP, VIEW_W, VIEW_H - PLAY_TOP);
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('PAUSED', VIEW_W / 2, 300);
  ctx.font = '16px sans-serif';
  ctx.fillText('Press P to resume', VIEW_W / 2, 340);
}
export function drawWaveBanner(ctx, text, alpha) {
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.lantern;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(text, VIEW_W / 2, 170);
  ctx.globalAlpha = 1;
}
