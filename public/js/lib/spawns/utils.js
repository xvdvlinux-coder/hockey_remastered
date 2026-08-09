/**
 * Shared utility functions for modular spawn library
 */

export function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

export function distance(x1, y1, x2, y2) {
  return Math.hypot(x1 - x2, y1 - y2);
}

/**
 * Finds a spawn position that maintains a minimum distance separation from all other active items.
 */
export function getWellSpacedPosition(bounds, config, activeItems = [], minDistance = 110) {
  const marginX = (config.MARGIN_X_RATIO || 0.1) * bounds.width + 30;
  const minY = config.SPAWN_MARGIN_Y_TOP || 160;
  const maxY = config.SPAWN_MARGIN_Y_BOTTOM || 540;

  for (let attempt = 0; attempt < 20; attempt++) {
    const x = randomBetween(marginX, bounds.width - marginX);
    const y = randomBetween(minY, maxY);

    let tooClose = false;
    for (let i = 0; i < activeItems.length; i++) {
      const item = activeItems[i];
      if (item && item.active !== false) {
        const dist = Math.hypot(x - item.x, y - item.y);
        if (dist < minDistance) {
          tooClose = true;
          break;
        }
      }
    }

    if (!tooClose) {
      return { x, y };
    }
  }

  return {
    x: randomBetween(marginX, bounds.width - marginX),
    y: randomBetween(minY, maxY)
  };
}

/**
 * Robust collision check supporting AABB bounding and swept continuous motion.
 */
export function checkItemHit(puck, item, extraPadding = 6) {
  const halfW = (item.w || item.size || 36) / 2 + extraPadding;
  const halfH = (item.h || item.size || 36) / 2 + extraPadding;

  // 1. Current position box check
  const dx = puck.x - item.x;
  const dy = puck.y - item.y;
  if (Math.abs(dx) <= puck.radius + halfW && Math.abs(dy) <= puck.radius + halfH) {
    return true;
  }

  // 2. Swept segment check for fast-moving pucks
  if (puck.prevX !== undefined && puck.prevY !== undefined) {
    const moveDist = Math.hypot(puck.x - puck.prevX, puck.y - puck.prevY);
    if (moveDist > 2) {
      const steps = Math.min(Math.ceil(moveDist / 4), 10);
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const interpX = puck.prevX + (puck.x - puck.prevX) * t;
        const interpY = puck.prevY + (puck.y - puck.prevY) * t;
        if (
          Math.abs(interpX - item.x) <= puck.radius + halfW &&
          Math.abs(interpY - item.y) <= puck.radius + halfH
        ) {
          return true;
        }
      }
    }
  }

  return false;
}
