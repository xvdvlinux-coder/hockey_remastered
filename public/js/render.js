import { LOGICAL_WIDTH, LOGICAL_HEIGHT, GOAL_WIDTH } from './config.js';
import { state, puck, p1, p2, spawnManager } from './state.js';

function drawRink(ctx) {
  const goalLeft = (LOGICAL_WIDTH - GOAL_WIDTH) / 2;

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, LOGICAL_WIDTH - 6, LOGICAL_HEIGHT - 6);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, LOGICAL_HEIGHT / 2);
  ctx.lineTo(LOGICAL_WIDTH, LOGICAL_HEIGHT / 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2, 55, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ff0055';
  ctx.shadowColor = '#ff0055';
  ctx.shadowBlur = 10;
  ctx.fillRect(goalLeft, 0, GOAL_WIDTH, 6);

  ctx.fillStyle = '#00f3ff';
  ctx.shadowColor = '#00f3ff';
  ctx.shadowBlur = 10;
  ctx.fillRect(goalLeft, LOGICAL_HEIGHT - 6, GOAL_WIDTH, 6);
  
  ctx.shadowBlur = 0;
}

function drawPaddle(ctx, player) {
  ctx.save();
  ctx.shadowColor = player.color;
  ctx.shadowBlur = 15;

  ctx.fillStyle = player.color;
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0b0f19';
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius * 0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPuck(ctx, p) {
  ctx.save();

  // Speed boost visual aura
  if (p.boostTimer > 0) {
    ctx.strokeStyle = 'rgba(0, 255, 128, 0.8)';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#00ff80';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * 1.35, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Debuff visual aura
  if (p.bounceTimer > 0) {
    ctx.strokeStyle = 'rgba(255, 170, 0, 0.8)';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#ffaa00';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * 1.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.shadowColor = p.glow;
  ctx.shadowBlur = 12;

  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawScores(ctx) {
  ctx.font = '700 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.save();
  ctx.translate(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 90);
  ctx.rotate(Math.PI);
  ctx.fillStyle = 'rgba(255, 0, 85, 0.35)';
  ctx.fillText(state.scoreP2, 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 90);
  ctx.fillStyle = 'rgba(0, 243, 255, 0.35)';
  ctx.fillText(state.scoreP1, 0, 0);
  ctx.restore();
}

export function render(ctx) {
  ctx.save();
  ctx.scale(state.scale, state.scale);

  ctx.fillStyle = '#0b0f19';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  drawRink(ctx);
  spawnManager.render(ctx);
  drawPaddle(ctx, p1);
  drawPaddle(ctx, p2);
  drawPuck(ctx, puck);
  drawScores(ctx);

  ctx.restore();
}