import { state, resetPositions, spawnManager } from './state.js';
import { setupInput } from './input.js';
import { updatePhysics } from './physics.js';
import { render } from './render.js';
import { audioManager } from './audio.js';

const canvas = document.getElementById('hockeyCanvas');
const ctx = canvas.getContext('2d');

const startOverlay = document.getElementById('startOverlay');
const gameOverOverlay = document.getElementById('gameOverOverlay');
const winnerText = document.getElementById('winnerText');
const finalScoreText = document.getElementById('finalScoreText');

const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');

// Bind inputs & interactions
setupInput(canvas);

function startGame() {
  state.scoreP1 = 0;
  state.scoreP2 = 0;
  spawnManager.reset(true);
  resetPositions(1);
  state.gameState = 'PLAYING';
  startOverlay.classList.add('hidden');
  gameOverOverlay.classList.add('hidden');
}

function endGame(winnerName) {
  state.gameState = 'GAMEOVER';
  winnerText.innerText = `${winnerName} WINS!`;
  finalScoreText.innerText = `Final Score: ${state.scoreP1} - ${state.scoreP2}`;
  gameOverOverlay.classList.remove('hidden');
}

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

function gameLoop() {
  updatePhysics(endGame);
  render(ctx);
  requestAnimationFrame(gameLoop);
}

// Start loop
requestAnimationFrame(gameLoop);