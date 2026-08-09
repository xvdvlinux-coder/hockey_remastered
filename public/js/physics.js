import { LOGICAL_WIDTH, LOGICAL_HEIGHT, GOAL_WIDTH, TARGET_SCORE } from './config.js';
import { state, puck, p1, p2, resetPositions, spawnManager } from './state.js';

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

function checkPaddleCollision(player, p) {
  const dx = p.x - player.x;
  const dy = p.y - player.y;
  const dist = Math.hypot(dx, dy);
  const minDist = p.radius + player.radius;

  if (dist < minDist) {
    vibrate(20);

    const angle = Math.atan2(dy, dx);
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);

    const overlap = minDist - dist;
    p.x += nx * overlap;
    p.y += ny * overlap;

    const relativeVx = p.vx - player.vx;
    const relativeVy = p.vy - player.vy;
    const velAlongNormal = relativeVx * nx + relativeVy * ny;

    if (velAlongNormal < 0) {
      const impulse = -(1 + 0.8) * velAlongNormal;

      p.vx += nx * impulse + player.vx * 0.6;
      p.vy += ny * impulse + player.vy * 0.6;

      const maxSpeed = 22;
      const currentSpeed = Math.hypot(p.vx, p.vy);
      if (currentSpeed > maxSpeed) {
        p.vx = (p.vx / currentSpeed) * maxSpeed;
        p.vy = (p.vy / currentSpeed) * maxSpeed;
      }
    }
  }
}

function scoreGoal(playerWhoScored, onGameOver) {
  vibrate([50, 50, 50]);
  if (playerWhoScored === 1) state.scoreP1++;
  if (playerWhoScored === 2) state.scoreP2++;

  // Reset consumable field events upon goal
  spawnManager.reset(false);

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

  // Update spawn engine (timers, helper bots, shuriken swarms, new spawns)
  spawnManager.update(puck);

  const goalLeft = (LOGICAL_WIDTH - GOAL_WIDTH) / 2;
  const goalRight = (LOGICAL_WIDTH + GOAL_WIDTH) / 2;

  // Track previous position for continuous swept collision
  puck.prevX = puck.x;
  puck.prevY = puck.y;

  // Update puck buff/debuff timers
  if (puck.boostTimer > 0) {
    puck.boostTimer--;
    if (puck.boostTimer <= 0) puck.speedMultiplier = 1;
  }
  if (puck.bounceTimer > 0) {
    puck.bounceTimer--;
    if (puck.bounceTimer <= 0) puck.bounceModifier = 1;
  }

  const speedMult = puck.speedMultiplier || 1;
  const bounceMod = puck.bounceModifier || 1;

  puck.x += puck.vx * speedMult;
  puck.y += puck.vy * speedMult;

  puck.vx *= 0.988;
  puck.vy *= 0.988;

  // Side Wall Collisions
  if (puck.x - puck.radius <= 0) {
    puck.x = puck.radius;
    puck.vx *= -0.8 * bounceMod;
    vibrate(10);
  } else if (puck.x + puck.radius >= LOGICAL_WIDTH) {
    puck.x = LOGICAL_WIDTH - puck.radius;
    puck.vx *= -0.8 * bounceMod;
    vibrate(10);
  }

  // Top Boundary (Player 2 Goal)
  if (puck.y - puck.radius <= 0) {
    if (puck.x >= goalLeft && puck.x <= goalRight) {
      scoreGoal(1, onGameOver);
      return;
    } else {
      puck.y = puck.radius;
      puck.vy *= -0.8 * bounceMod;
      vibrate(10);
    }
  }

  // Bottom Boundary (Player 1 Goal)
  if (puck.y + puck.radius >= LOGICAL_HEIGHT) {
    if (puck.x >= goalLeft && puck.x <= goalRight) {
      scoreGoal(2, onGameOver);
      return;
    } else {
      puck.y = LOGICAL_HEIGHT - puck.radius;
      puck.vy *= -0.8 * bounceMod;
      vibrate(10);
    }
  }

  // Paddle Collisions
  checkPaddleCollision(p1, puck);
  checkPaddleCollision(p2, puck);

  // Field Item and Obstacle Collisions (Shield/Bot, Shuriken Swarm, Sandwich, Soda)
  spawnManager.checkCollisions(puck);
}