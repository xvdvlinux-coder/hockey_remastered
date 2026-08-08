import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from './config.js';

export const state = {
  gameState: 'START', // 'START', 'PLAYING', 'GAMEOVER'
  scoreP1: 0,
  scoreP2: 0,
  scale: 1,
  canvasRect: { left: 0, top: 0, width: 0, height: 0 }
};

export const puck = {
  x: LOGICAL_WIDTH / 2,
  y: LOGICAL_HEIGHT / 2,
  vx: 0,
  vy: 0,
  radius: 15,
  color: '#ffffff',
  glow: '#ffffff'
};

export const p1 = {
  id: null,
  x: LOGICAL_WIDTH / 2,
  y: LOGICAL_HEIGHT - 100,
  targetX: LOGICAL_WIDTH / 2,
  targetY: LOGICAL_HEIGHT - 100,
  vx: 0,
  vy: 0,
  radius: 28,
  color: '#00f3ff',
  minY: LOGICAL_HEIGHT / 2 + 28,
  maxY: LOGICAL_HEIGHT - 28
};

export const p2 = {
  id: null,
  x: LOGICAL_WIDTH / 2,
  y: 100,
  targetX: LOGICAL_WIDTH / 2,
  targetY: 100,
  vx: 0,
  vy: 0,
  radius: 28,
  color: '#ff0055',
  minY: 28,
  maxY: LOGICAL_HEIGHT / 2 - 28
};

export function resetPositions(servingPlayer) {
  puck.x = LOGICAL_WIDTH / 2;
  puck.y = LOGICAL_HEIGHT / 2 + (servingPlayer === 1 ? 80 : -80);
  puck.vx = 0;
  puck.vy = 0;

  p1.targetX = LOGICAL_WIDTH / 2;
  p1.targetY = LOGICAL_HEIGHT - 100;
  p2.targetX = LOGICAL_WIDTH / 2;
  p2.targetY = 100;
}