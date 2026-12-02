// VOID HARVEST — wave plans. One job: decide what spawns, when, and how hard wave N hits.
import { WAVES, ARENA } from './config.js';
import { makeRng, hashSeed } from './random.js';

export function waveCounts(n) {
  const drones = WAVES.drones + (n - 1) * WAVES.dronesPer;
  const mines = WAVES.mines + (n - 1) * WAVES.minesPer;
  const weavers = n >= WAVES.weaverFrom ? Math.floor((n - WAVES.weaverFrom) / 2) + 1 : 0;
  return { drones, mines, weavers };
}
export function planWave(n) {
  const rng = makeRng(hashSeed('void-harvest-wave-' + n));
  const { drones, mines, weavers } = waveCounts(n);
  const queue = [];
  let t = 0.5;
  const edgeSpawn = () => {
    const side = rng.int(0, 3);
    if (side === 0) return { x: rng.range(ARENA.left + 30, ARENA.right - 30), y: ARENA.top + 24 };
    if (side === 1) return { x: rng.range(ARENA.left + 30, ARENA.right - 30), y: ARENA.bottom - 24 };
    if (side === 2) return { x: ARENA.left + 24, y: rng.range(ARENA.top + 30, ARENA.bottom - 30) };
    return { x: ARENA.right - 24, y: rng.range(ARENA.top + 30, ARENA.bottom - 30) };
  };
  for (let i = 0; i < drones; i++) { const s = edgeSpawn(); queue.push({ kind: 'drone', x: s.x, y: s.y, at: t }); t += WAVES.interval * rng.range(0.6, 1.2); }
  for (let i = 0; i < mines; i++) { queue.push({ kind: 'mine', x: rng.range(ARENA.left + 60, ARENA.right - 60), y: rng.range(ARENA.top + 60, ARENA.bottom - 60), at: t }); t += WAVES.interval * 0.8; }
  for (let i = 0; i < weavers; i++) { const s = edgeSpawn(); queue.push({ kind: 'weaver', x: s.x, y: s.y, at: t }); t += WAVES.interval * 1.4; }
  return queue.sort((a, b) => a.at - b.at);
}
export function waveClearBonus(n) { return 250 + (n - 1) * 50; }
