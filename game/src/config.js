// VOID HARVEST — tuning constants. One job: every number the game balances on.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const HUD_H = 64;
export const ARENA = { left: 10, top: HUD_H + 10, right: VIEW_W - 10, bottom: VIEW_H - 10 };
export const PLAYER = { radius: 18, accel: 2600, maxSpeed: 360, drag: 0.88, fireCd: 0.14, bulletSpeed: 640, invuln: 2.0, lives: 3 };
export const SCORE = { drone: 100, weaver: 150, mine: 60, shard: 50, hotShard: 120, waveClear: 250 };
export const COMBO = { step: 0.5, max: 5, window: 4 };
export const WAVES = { drones: 4, dronesPer: 2, mines: 2, minesPer: 1, weaverFrom: 3, interval: 0.9, speedGrowth: 0.06, maxGrowth: 1.8 };
export const COLORS = { bg: '#070b1d', deep: '#04061a', star: '#cfe4ff', player: '#37f2c8', playerDark: '#0e8f74', bullet: '#ffe45e', shard: '#7ee7ff', hot: '#ff9d2e', mine: '#ff4d6d', drone: '#ff7a59', weaver: '#c77dff', text: '#eef4ff', dim: '#8fa3c8', gold: '#ffd166' };
