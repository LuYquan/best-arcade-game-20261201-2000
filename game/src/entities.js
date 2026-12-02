// VOID HARVEST — entity factories. One job: build every thing that flies, floats or bursts.
import { ARENA } from './config.js';

export function makePlayer() {
  return { x: 640, y: 420, vx: 0, vy: 0, angle: -Math.PI / 2, radius: 18, fireTimer: 0, invuln: 0, thrust: 0, alive: true };
}
export function makeBullet(x, y, angle) {
  return { x, y, vx: Math.cos(angle) * 640, vy: Math.sin(angle) * 640, radius: 5, life: 0.9, angle };
}
export function makeDrone(kind, x, y, wave) {
  const growth = 1 + Math.min(0.8, (wave - 1) * 0.06);
  if (kind === 'mine') return { kind, x, y, vx: 0, vy: 0, radius: 16, hp: 1, score: 60, spin: 0, pulse: Math.random() * 6, drift: Math.random() * Math.PI * 2 };
  if (kind === 'weaver') return { kind, x, y, vx: 0, vy: 0, radius: 17, hp: 2, score: 150, spin: 0, t: Math.random() * 6, speed: 150 * growth };
  return { kind: 'drone', x, y, vx: 0, vy: 0, radius: 15, hp: 1, score: 100, spin: 0, t: 0, speed: 120 * growth };
}
export function makeShard(x, y, hot) {
  return { x, y, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40, radius: hot ? 11 : 9, hot, value: hot ? 120 : 50, life: 9, spin: Math.random() * 6 };
}
export function makeParticle(x, y, color, speed) {
  const a = Math.random() * Math.PI * 2;
  const s = speed * (0.4 + Math.random() * 0.8);
  return { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, radius: 2 + Math.random() * 3, color, life: 0.5 + Math.random() * 0.4, max: 0.9 };
}
export function makeFloatText(x, y, text, color) {
  return { x, y, text, color, life: 1.1, max: 1.1 };
}
export function burst(parts, x, y, color, n, speed) {
  for (let i = 0; i < n; i++) parts.push(makeParticle(x, y, color, speed));
}
export function clampToArena(e) {
  if (e.x < ARENA.left + e.radius) e.x = ARENA.left + e.radius;
  if (e.x > ARENA.right - e.radius) e.x = ARENA.right - e.radius;
  if (e.y < ARENA.top + e.radius) e.y = ARENA.top + e.radius;
  if (e.y > ARENA.bottom - e.radius) e.y = ARENA.bottom - e.radius;
}
export function dist2(a, b) {
  const dx = a.x - b.x, dy = a.y - b.y;
  return dx * dx + dy * dy;
}
export function touching(a, b) {
  const r = a.radius + b.radius;
  return dist2(a, b) < r * r;
}

