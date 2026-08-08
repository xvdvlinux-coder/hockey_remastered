import { LOGICAL_WIDTH, LOGICAL_HEIGHT, GOAL_WIDTH, TARGET_SCORE } from './config.js';
import { state, puck, p1, p2, resetPositions } from './state.js';

function vibrate(ms) {
  if (navigator.vibrate) navigator.vibrate(ms);
}

function updatePaddlePhysics(player) {
  const prevX = player.x;
  const prevY = player.y;

  player.x += (player.targetX - player.x) * 0.4;
  player.y += (player.targetY - player.y) * 0.4;

  player.vx = player.x - prevX;
  player.vy = player.y - prevY;
}

function checkPaddleCollision(player) {
  const dx = puck.x - player.x;
  const dy = puck.y - player.y;
  const dist = Math.hypot(dx, dy);
  const minDist = puck.radius + player.radius;

  if (dist < minDist) {
    vibrate(20);

    const angle = Math.atan2(dy, dx);
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);

    const overlap = minDist - dist;
    puck.x += nx * overlap;
    puck.y += ny * overlap;

    const relativeVx = puck.vx - player.vx;
    const relativeVy = puck.vy - player.vy;
    const velAlongNormal = relativeVx * nx + relativeVy * ny;

    if (velAlongNormal < 0) {
      const impulse = -(1 + 0.8) * velAlongNormal;

      puck.vx += nx * impulse + player.vx * 0.6;
      puck.vy += ny * impulse + player.vy * 0.6;

      const maxSpeed = 22;
      const currentSpeed = Math.hypot(puck.vx, puck.vy);
      if (currentSpeed > maxSpeed) {
        puck.vx = (puck.vx / currentSpeed) * maxSpeed;
        puck.vy = (puck.vy / currentSpeed) * maxSpeed;
      }
    }
  }
}

function scoreGoal(playerWhoScored, onGameOver) {
  vibrate([50, 50, 50]);
  if (playerWhoScored === 1) state.scoreP1++;
  if (playerWhoScored === 2) state.scoreP2++;

  if (state.scoreP1 >= TARGET_SCORE || state.scoreP2 >= TARGET_SCORE) {
    const winner = state.scoreP1 >= TARGET_SCORE ? 'PLAYER 1' : 'PLAYER 2';
    onGameOver(winner);
  } else {
    resetPositions(playerWhoScored === 1 ? 2 : 1);
  }
}

export function updatePhysics(onGameOver) {
  if (state.gameState !== 'PLAYING') return;

  updatePaddlePhysics(p1);
  updatePaddlePhysics(p2);

  puck.x += puck.vx;
  puck.y += puck.vy;

  puck.vx *= 0.988;
  puck.vy *= 0.988;

  // Wall Collisions
  if (puck.x - puck.radius <= 0) {
    puck.x = puck.radius;
    puck.vx *= -0.8;
    vibrate(10);
  } else if (puck.x + puck.radius >= LOGICAL_WIDTH) {
    puck.x = LOGICAL_WIDTH - puck.radius;
    puck.vx *= -0.8;
    vibrate(10);
  }

  const goalLeft = (LOGICAL_WIDTH - GOAL_WIDTH) / 2;
  const goalRight = (LOGICAL_WIDTH + GOAL_WIDTH) / 2;

  // Top Boundary
  if (puck.y - puck.radius <= 0) {
    if (puck.x >= goalLeft && puck.x <= goalRight) {
      scoreGoal(1, onGameOver);
      return;
    } else {
      puck.y = puck.radius;
      puck.vy *= -0.8;
      vibrate(10);
    }
  }

  // Bottom Boundary
  if (puck.y + puck.radius >= LOGICAL_HEIGHT) {
    if (puck.x >= goalLeft && puck.x <= goalRight) {
      scoreGoal(2, onGameOver);
      return;
    } else {
      puck.y = LOGICAL_HEIGHT - puck.radius;
      puck.vy *= -0.8;
      vibrate(10);
    }
  }

  checkPaddleCollision(p1);
  checkPaddleCollision(p2);
}