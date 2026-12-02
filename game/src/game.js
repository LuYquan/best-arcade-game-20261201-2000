// VOID HARVEST — the rules. One job: states, scoring, lives, collisions, waves, game over.
import { ARENA, PLAYER, COMBO, COLORS } from './config.js';
import { makePlayer, makeBullet, makeDrone, makeShard, makeParticle, makeFloatText, burst, clampToArena, touching } from './entities.js';
import { planWave, waveClearBonus } from './waves.js';
import { sfxShoot, sfxBoom, sfxPickup, sfxHit, sfxWave, sfxOver, startMusic, stopMusic } from './audio.js';

export function createGame() {
  const g = {
    state: 'title',
    score: 0, best: 0, lives: PLAYER.lives, wave: 0, kills: 0, shards: 0,
    combo: 1, comboTimer: 0,
    player: makePlayer(),
    bullets: [], enemies: [], shardsArr: [], parts: [], texts: [],
    spawnQueue: [], spawnTimer: 0, waveTimer: 0, banner: '', bannerSub: '', bannerT: 0,
    flash: 0, shake: 0, time: 0, deathCause: '', paused: false, clearTimer: -1,
  };
  function reset() {
    g.score = 0; g.lives = PLAYER.lives; g.wave = 0; g.kills = 0; g.shards = 0;
    g.combo = 1; g.comboTimer = 0;
    g.player = makePlayer();
    g.bullets = []; g.enemies = []; g.shardsArr = []; g.parts = []; g.texts = [];
    g.spawnQueue = []; g.spawnTimer = 0; g.bannerT = 0; g.flash = 0; g.shake = 0; g.clearTimer = -1;
    g.deathCause = ''; g.paused = false;
  }
  function start() {
    reset();
    g.state = 'playing';
    nextWave();
    startMusic();
  }
  function nextWave() {
    g.wave++;
    g.spawnQueue = planWave(g.wave);
    g.spawnTimer = 0;
    g.banner = 'WAVE ' + g.wave;
    g.bannerSub = g.wave === 1 ? 'Salvage the shards — dodge the mines' : 'They come faster now';
    g.bannerT = 2.2;
    sfxWave();
  }
  function addScore(base, x, y) {
    const pts = Math.round(base * g.combo);
    g.score += pts;
    g.texts.push(makeFloatText(x, y, '+' + pts, COLORS.gold));
  }
  function killEnemy(e) {
    g.kills++;
    addScore(e.score, e.x, e.y);
    burst(g.parts, e.x, e.y, e.kind === 'mine' ? COLORS.mine : e.kind === 'weaver' ? COLORS.weaver : COLORS.drone, 16, 260);
    sfxBoom();
    if (e.kind !== 'mine') {
      const hot = Math.random() < 0.25;
      g.shardsArr.push(makeShard(e.x, e.y, hot));
      if (e.kind === 'weaver') g.shardsArr.push(makeShard(e.x + 14, e.y, false));
    }
  }
  function collectShard(s) {
    g.shards++;
    g.combo = Math.min(COMBO.max, g.combo + COMBO.step);
    g.comboTimer = COMBO.window;
    addScore(s.value, s.x, s.y);
    sfxPickup(g.combo);
  }
  function damagePlayer(cause) {
    if (g.player.invuln > 0 || g.state !== 'playing') return;
    g.lives--;
    g.combo = 1; g.comboTimer = 0;
    g.flash = 1; g.shake = 14;
    g.deathCause = cause;
    g.player.invuln = PLAYER.invuln;
    burst(g.parts, g.player.x, g.player.y, COLORS.mine, 22, 320);
    sfxHit();
    if (g.lives <= 0) gameOver();
  }
  function gameOver() {
    g.state = 'gameover';
    g.player.alive = false;
    g.best = Math.max(g.best, g.score);
    stopMusic();
    sfxOver();
  }
  function update(dt, input) {
    g.time += dt;
    if (g.bannerT > 0) g.bannerT -= dt;
    if (g.flash > 0) g.flash = Math.max(0, g.flash - dt * 1.6);
    if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 30);
    updateFx(dt);
    if (g.state === 'title' || g.state === 'gameover') return;
    if (input.wasPressed('KeyP')) { g.paused = !g.paused; return; }
    if (g.paused) return;
    if (input.wasPressed('KeyR')) { start(); return; }
    updatePlayer(dt, input);
    updateSpawns(dt);
    updateEnemies(dt);
    updateBullets(dt);
    updateShards(dt);
    updateCombo(dt);
    checkWaveClear(dt);
  }
  function updateFx(dt) {
    for (let i = g.parts.length - 1; i >= 0; i--) {
      const p = g.parts[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) g.parts.splice(i, 1);
    }
    for (let i = g.texts.length - 1; i >= 0; i--) {
      const f = g.texts[i];
      f.y -= 34 * dt; f.life -= dt;
      if (f.life <= 0) g.texts.splice(i, 1);
    }
  }
  function updatePlayer(dt, input) {
    const p = g.player;
    if (!p.alive) return;
    const ax = input.axisX(), ay = input.axisY();
    p.vx += ax * PLAYER.accel * dt;
    p.vy += ay * PLAYER.accel * dt;
    p.vx *= Math.pow(PLAYER.drag, dt * 60);
    p.vy *= Math.pow(PLAYER.drag, dt * 60);
    const sp = Math.hypot(p.vx, p.vy);
    if (sp > PLAYER.maxSpeed) { p.vx *= PLAYER.maxSpeed / sp; p.vy *= PLAYER.maxSpeed / sp; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    clampToArena(p);
    p.thrust = Math.min(1, Math.hypot(ax, ay) + Math.hypot(p.vx, p.vy) / PLAYER.maxSpeed * 0.4);
    p.angle = Math.atan2(input.mouse.y - p.y, input.mouse.x - p.x);
    if (p.invuln > 0) p.invuln -= dt;
    p.fireTimer -= dt;
    if (input.mouse.down && p.fireTimer <= 0) {
      p.fireTimer = PLAYER.fireCd;
      g.bullets.push(makeBullet(p.x + Math.cos(p.angle) * 22, p.y + Math.sin(p.angle) * 22, p.angle));
      sfxShoot();
    }
  }
  function updateSpawns(dt) {
    g.spawnTimer += dt;
    while (g.spawnQueue.length && g.spawnQueue[0].at <= g.spawnTimer) {
      const s = g.spawnQueue.shift();
      g.enemies.push(makeDrone(s.kind, s.x, s.y, g.wave));
    }
  }
  function updateEnemies(dt) {
    const p = g.player;
    for (const e of g.enemies) {
      e.spin += dt * 2;
      if (e.kind === 'mine') {
        e.x += Math.cos(e.drift) * 22 * dt; e.y += Math.sin(e.drift) * 22 * dt;
        if (e.x < ARENA.left + 20 || e.x > ARENA.right - 20) e.drift = Math.PI - e.drift;
        if (e.y < ARENA.top + 20 || e.y > ARENA.bottom - 20) e.drift = -e.drift;
      } else if (e.kind === 'weaver') {
        e.t += dt;
        const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
        const px = -dy / d, py = dx / d;
        e.vx = dx / d * e.speed * 0.7 + px * Math.sin(e.t * 3) * 130;
        e.vy = dy / d * e.speed * 0.7 + py * Math.sin(e.t * 3) * 130;
        e.x += e.vx * dt; e.y += e.vy * dt;
      } else {
        const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
        e.vx += (dx / d * e.speed - e.vx) * Math.min(1, dt * 3);
        e.vy += (dy / d * e.speed - e.vy) * Math.min(1, dt * 3);
        e.x += e.vx * dt; e.y += e.vy * dt;
      }
      clampToArena(e);
      if (p.alive && p.invuln <= 0 && touching(p, e)) {
        damagePlayer(e.kind === 'mine' ? 'VOID MINE' : e.kind === 'weaver' ? 'SHARD WEAVER' : 'HUNTER DRONE');
      }
    }
  }
  function updateBullets(dt) {
    for (let i = g.bullets.length - 1; i >= 0; i--) {
      const b = g.bullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.life <= 0 || b.x < ARENA.left || b.x > ARENA.right || b.y < ARENA.top || b.y > ARENA.bottom) { g.bullets.splice(i, 1); continue; }
      for (let j = g.enemies.length - 1; j >= 0; j--) {
        const e = g.enemies[j];
        if (touching(b, e)) {
          g.bullets.splice(i, 1);
          e.hp--;
          burst(g.parts, b.x, b.y, COLORS.bullet, 4, 160);
          if (e.hp <= 0) { g.enemies.splice(j, 1); killEnemy(e); }
          break;
        }
      }
    }
  }
  function updateShards(dt) {
    const p = g.player;
    for (let i = g.shardsArr.length - 1; i >= 0; i--) {
      const s = g.shardsArr[i];
      s.life -= dt;
      if (s.life <= 0) { g.shardsArr.splice(i, 1); continue; }
      const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy) || 1;
      if (d < 130 && p.alive) { s.vx += dx / d * 500 * dt; s.vy += dy / d * 500 * dt; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.vx *= 0.98; s.vy *= 0.98;
      if (p.alive && touching(p, s)) { g.shardsArr.splice(i, 1); collectShard(s); }
    }
  }
  function updateCombo(dt) {
    if (g.comboTimer > 0) {
      g.comboTimer -= dt;
      if (g.comboTimer <= 0) g.combo = 1;
    }
  }
  function checkWaveClear(dt) {
    if (g.spawnQueue.length || g.enemies.length) { g.clearTimer = -1; return; }
    if (g.clearTimer < 0) g.clearTimer = 1.4;
    g.clearTimer -= dt;
    if (g.clearTimer <= 0) {
      const bonus = waveClearBonus(g.wave);
      g.texts.push(makeFloatText(640, 360, 'WAVE CLEAR  +' + bonus, COLORS.gold));
      g.score += bonus;
      g.clearTimer = -1;
      nextWave();
    }
  }
  g.start = start;
  g.update = update;
  g.debugSetWave = (n) => { g.wave = n - 1; g.spawnQueue = []; g.enemies = []; nextWave(); };
  g.debugSetScore = (n) => { g.score = n; };
  g.debugHurt = (cause) => { g.player.invuln = 0; damagePlayer(cause || 'VOID MINE'); };
  g.debugSpawn = (kind, x, y) => { g.enemies.push(makeDrone(kind, x, y, g.wave)); };
  return g;
}

