// VOID HARVEST — bootstrap. One job: wire canvas, loop and input together and start.
import { VIEW_W, VIEW_H } from './config.js';
import { createInput } from './input.js';
import { createGame } from './game.js';
import { unlockAudio, toggleMute } from './audio.js';
import { createStarfield, drawBackground, drawPlayer, drawBullet, drawEnemy, drawShard, drawParticles, drawFloatTexts, drawHUD, drawBanner, drawTitle, drawGameOver, drawDamageFlash, drawPaused } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const game = createGame();
const stars = createStarfield(140);
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  unlockAudio();
  if (input.wasPressed('KeyM')) toggleMute();
  if (game.state === 'title' && (input.wasPressed('Enter') || input.mouse.clicked)) game.start();
  else if (game.state === 'gameover' && (input.wasPressed('KeyR') || input.mouse.clicked)) game.start();
  game.update(dt, input);
  render(now / 1000);
  input.endFrame();
  requestAnimationFrame(frame);
}
function render(t) {
  ctx.save();
  if (game.shake > 0) ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  drawBackground(ctx, stars, t);
  if (game.state === 'title') { drawTitle(ctx, t); }
  else {
    for (const s of game.shardsArr) drawShard(ctx, s, t);
    for (const e of game.enemies) drawEnemy(ctx, e, t);
    for (const b of game.bullets) drawBullet(ctx, b);
    if (game.player.alive) drawPlayer(ctx, game.player, t);
    drawParticles(ctx, game.parts);
    drawFloatTexts(ctx, game.texts);
    drawHUD(ctx, game);
    if (game.bannerT > 0) drawBanner(ctx, game.banner, game.bannerSub, Math.min(1, game.bannerT));
    if (game.state === 'gameover') drawGameOver(ctx, game);
    if (game.paused) drawPaused(ctx);
  }
  ctx.restore();
  drawDamageFlash(ctx, game.flash);
}
window.__voidHarvest = { game, input };
requestAnimationFrame(frame);

