// VOID HARVEST — all drawing. One job: turn game state into pixels on the canvas.
import { VIEW_W, VIEW_H, HUD_H, COLORS } from './config.js';

export function createStarfield(count) {
  const stars = [];
  for (let i = 0; i < count; i++) stars.push({ x: Math.random() * VIEW_W, y: Math.random() * VIEW_H, r: 0.5 + Math.random() * 1.6, tw: Math.random() * 6.28, sp: 0.5 + Math.random() * 2 });
  return stars;
}
function heart(ctx, x, y, s, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.2, y, x - s * 0.6, y - s, x, y - s * 0.3);
  ctx.bezierCurveTo(x + s * 0.6, y - s, x + s * 1.2, y, x, y + s * 0.9);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
export function drawBackground(ctx, stars, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#0a1030');
  g.addColorStop(0.55, COLORS.bg);
  g.addColorStop(1, COLORS.deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // nebula blobs
  ctx.globalAlpha = 0.16;
  nebula(ctx, 220, 180, 190, '#2b3a8f', t);
  nebula(ctx, 1050, 520, 230, '#0e5f6e', t + 2);
  nebula(ctx, 700, 120, 150, '#5b2a86', t + 4);
  ctx.globalAlpha = 1;
  for (const s of stars) {
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * s.sp + s.tw));
    ctx.fillStyle = COLORS.star;
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
}
function nebula(ctx, x, y, r, color, t) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
}
export function drawPlayer(ctx, p, t) {
  if (p.invuln > 0 && Math.floor(t * 14) % 2 === 0) return;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  if (p.thrust > 0.1) {
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.moveTo(-14, 7); ctx.lineTo(-14 - 10 - p.thrust * 14, 0); ctx.lineTo(-14, -7);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = COLORS.playerDark;
  ctx.beginPath();
  ctx.moveTo(22, 0); ctx.lineTo(-12, -13); ctx.lineTo(-7, 0); ctx.lineTo(-12, 13);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = COLORS.player;
  ctx.beginPath();
  ctx.moveTo(20, 0); ctx.lineTo(-9, -9); ctx.lineTo(-5, 0); ctx.lineTo(-9, 9);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#eafffb';
  ctx.beginPath(); ctx.arc(4, 0, 4, 0, 6.2832); ctx.fill();
  ctx.restore();
}
export function drawBullet(ctx, b) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.angle);
  ctx.fillStyle = COLORS.bullet;
  ctx.fillStyle = COLORS.bullet;
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 3, 0, 0, 6.2832); ctx.fill();
  ctx.fillStyle = '#fff7cc';
  ctx.beginPath(); ctx.arc(6, 0, 2.5, 0, 6.2832); ctx.fill();
  ctx.restore();
}
export function drawEnemy(ctx, e, t) {
  ctx.save();
  ctx.translate(e.x, e.y);
  if (e.kind === 'mine') {
    const pulse = 1 + 0.12 * Math.sin(t * 4 + e.pulse);
    ctx.rotate(e.spin);
    ctx.fillStyle = COLORS.mine;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832;
      const r = i % 2 === 0 ? 18 * pulse : 10 * pulse;
      ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd7de';
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, 6.2832); ctx.fill();
  } else if (e.kind === 'weaver') {
    ctx.rotate(Math.sin(e.t * 2) * 0.4);
    ctx.fillStyle = COLORS.weaver;
    ctx.beginPath();
    ctx.moveTo(0, -18); ctx.lineTo(13, 0); ctx.lineTo(0, 18); ctx.lineTo(-13, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f3e8ff';
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, 6.2832); ctx.fill();
  } else {
    ctx.rotate(e.spin);
    ctx.fillStyle = COLORS.drone;
    ctx.beginPath();
    ctx.moveTo(17, 0); ctx.lineTo(-11, -12); ctx.lineTo(-6, 0); ctx.lineTo(-11, 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe1d6';
    ctx.beginPath(); ctx.arc(2, 0, 4, 0, 6.2832); ctx.fill();
  }
  ctx.restore();
}
export function drawShard(ctx, s, t) {
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(Math.sin(t * 2 + s.spin) * 0.3);
  const c = s.hot ? COLORS.hot : COLORS.shard;
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.arc(0, 0, s.radius + 7, 0, 6.2832); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.moveTo(0, -s.radius); ctx.lineTo(s.radius * 0.7, 0); ctx.lineTo(0, s.radius); ctx.lineTo(-s.radius * 0.7, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, 0, 3, 0, 6.2832); ctx.fill();
  ctx.restore();
}
export function drawParticles(ctx, parts) {
  for (const p of parts) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, 6.2832); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
export function drawFloatTexts(ctx, texts) {
  ctx.textAlign = 'center';
  for (const f of texts) {
    ctx.globalAlpha = Math.max(0, f.life / f.max);
    ctx.fillStyle = f.color;
    ctx.font = '700 18px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
export function drawHUD(ctx, g) {
  ctx.fillStyle = 'rgba(4, 8, 26, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, HUD_H);
  ctx.fillStyle = '#24335e';
  ctx.fillRect(0, HUD_H - 2, VIEW_W, 2);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.dim;
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 20, 20);
  ctx.fillStyle = COLORS.text;
  ctx.font = '700 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(g.score).padStart(6, '0'), 20, 44);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.dim;
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('WAVE', VIEW_W / 2, 20);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '700 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(g.wave), VIEW_W / 2, 44);
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.dim;
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('LIVES', VIEW_W - 20, 20);
  for (let i = 0; i < 3; i++) heart(ctx, VIEW_W - 34 - i * 30, 44, 11, i < g.lives ? COLORS.mine : 'rgba(120,130,160,0.35)');
  if (g.combo > 1) {
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.hot;
    ctx.font = '700 16px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('COMBO x' + g.combo.toFixed(1), 20, HUD_H + 22);
    ctx.fillStyle = 'rgba(255,157,46,0.35)';
    ctx.fillRect(20, HUD_H + 34, 120 * (g.comboTimer / 4), 5);
  }
}
export function drawBanner(ctx, text, sub, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 54px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(text, VIEW_W / 2, 300);
  ctx.fillStyle = COLORS.text;
  ctx.font = '400 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(sub, VIEW_W / 2, 340);
  ctx.restore();
}
export function drawTitle(ctx, t) {
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 84px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('VOID HARVEST', VIEW_W / 2, 210);
  ctx.fillStyle = COLORS.player;
  ctx.font = '700 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Salvage the starshards. Dodge the mines. Chain the combo.', VIEW_W / 2, 268);
  ctx.fillStyle = COLORS.text;
  ctx.font = '400 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('WASD / ARROWS — fly      MOUSE — aim      CLICK / HOLD — fire harpoon', VIEW_W / 2, 340);
  ctx.fillText('Grab shards to raise your combo — a hit resets it. Hot shards near mines pay double.', VIEW_W / 2, 372);
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = COLORS.player;
  ctx.font = '700 28px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('CLICK OR PRESS ENTER TO LAUNCH', VIEW_W / 2, 470);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.dim;
  ctx.font = '400 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('P pause    M mute    R instant restart', VIEW_W / 2, 540);
}
export function drawGameOver(ctx, g) {
  ctx.fillStyle = 'rgba(4, 6, 20, 0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.mine;
  ctx.font = '800 72px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('GAME OVER', VIEW_W / 2, 220);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '700 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW_W / 2, 300);
  ctx.fillStyle = COLORS.gold;
  ctx.font = '800 64px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(g.score), VIEW_W / 2, 370);
  ctx.fillStyle = COLORS.text;
  ctx.font = '400 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('WAVE ' + g.wave + '  ·  ' + g.kills + ' KILLS  ·  ' + g.shards + (g.shards === 1 ? ' SHARD SALVAGED' : ' SHARDS SALVAGED'), VIEW_W / 2, 430);
  ctx.fillStyle = COLORS.mine;
  ctx.font = '400 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Hull lost to: ' + g.deathCause, VIEW_W / 2, 468);
  if (g.score >= g.best && g.score > 0) {
    ctx.fillStyle = COLORS.player;
    ctx.font = '700 22px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('NEW BEST RUN!', VIEW_W / 2, 508);
  }
  ctx.globalAlpha = 0.6 + 0.4 * Math.sin(performance.now() / 300);
  ctx.fillStyle = COLORS.text;
  ctx.font = '700 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO FLY AGAIN', VIEW_W / 2, 580);
  ctx.globalAlpha = 1;
}
export function drawDamageFlash(ctx, a) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.3, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.75);
  g.addColorStop(0, 'rgba(255,40,70,0)');
  g.addColorStop(1, 'rgba(255,40,70,' + (0.55 * a).toFixed(3) + ')');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(4, 6, 20, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.text;
  ctx.font = '800 48px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
  ctx.font = '400 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Press P to resume', VIEW_W / 2, VIEW_H / 2 + 40);
}

