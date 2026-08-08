import { LOGICAL_WIDTH, LOGICAL_HEIGHT } from './config.js';
import { state, p1, p2 } from './state.js';

export function setupInput(canvas) {
  function resizeCanvas() {
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    const scaleX = windowWidth / LOGICAL_WIDTH;
    const scaleY = windowHeight / LOGICAL_HEIGHT;
    state.scale = Math.min(scaleX, scaleY) * 0.96;

    canvas.width = LOGICAL_WIDTH * state.scale;
    canvas.height = LOGICAL_HEIGHT * state.scale;
    state.canvasRect = canvas.getBoundingClientRect();
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  function getLogicalCoords(touch) {
    return {
      x: (touch.clientX - state.canvasRect.left) / state.scale,
      y: (touch.clientY - state.canvasRect.top) / state.scale
    };
  }

  function updatePaddleTarget(player, coords) {
    player.targetX = Math.max(player.radius, Math.min(LOGICAL_WIDTH - player.radius, coords.x));
    player.targetY = Math.max(player.minY, Math.min(player.maxY, coords.y));
  }

  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const coords = getLogicalCoords(touch);

      if (coords.y > LOGICAL_HEIGHT / 2) {
        if (p1.id === null) {
          p1.id = touch.identifier;
          updatePaddleTarget(p1, coords);
        }
      } else {
        if (p2.id === null) {
          p2.id = touch.identifier;
          updatePaddleTarget(p2, coords);
        }
      }
    }
  }, { passive: false });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const coords = getLogicalCoords(touch);

      if (touch.identifier === p1.id) {
        updatePaddleTarget(p1, coords);
      } else if (touch.identifier === p2.id) {
        updatePaddleTarget(p2, coords);
      }
    }
  }, { passive: false });

  const handleTouchEnd = (e) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === p1.id) p1.id = null;
      if (touch.identifier === p2.id) p2.id = null;
    }
  };

  canvas.addEventListener('touchend', handleTouchEnd, { passive: false });
  canvas.addEventListener('touchcancel', handleTouchEnd, { passive: false });
}