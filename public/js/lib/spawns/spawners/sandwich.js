/**
 * Sandwich Handler - Manages debuff spawn items that slow down the puck
 */

import { SPAWN_TYPES } from '../types.js';
import { getWellSpacedPosition, checkItemHit } from '../utils.js';
import { drawTexture } from '../../draw_tex/index.js';

export class SandwichHandler {
  constructor() {
    this.items = [];
    this.cooldown = 0;
  }

  spawn(bounds, config, activeItems, onEvent) {
    if (
      this.cooldown <= 0 &&
      this.items.length < 1 &&
      Math.random() < config.SANDWICH_CHANCE
    ) {
      const size = config.SANDWICH_SIZE || 36;
      const pos = getWellSpacedPosition(bounds, config, activeItems, 110);

      const sandwich = {
        id: `sandwich_${Date.now()}_${Math.random()}`,
        type: SPAWN_TYPES.SANDWICH,
        x: pos.x,
        y: pos.y,
        size,
        w: size,
        h: size,
        timer: config.ITEM_LIFETIME || 180, // 3 seconds lifespan
        active: true
      };

      this.items.push(sandwich);
      this.cooldown = config.SANDWICH_COOLDOWN;
      onEvent('spawn', { type: SPAWN_TYPES.SANDWICH, item: sandwich });
    }
  }

  update(onEvent) {
    if (this.cooldown > 0) this.cooldown--;

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.timer--;

      // 3-second despawn if not touched
      if (item.timer <= 0 || !item.active) {
        this.items.splice(i, 1);
        if (typeof onEvent === 'function') {
          onEvent('despawn', { type: SPAWN_TYPES.SANDWICH, item });
        }
      }
    }
  }

  checkCollision(puck, config, onEvent) {
    if (!puck) return;

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      if (item.active && checkItemHit(puck, item, 6)) {
        item.active = false;
        this.items.splice(i, 1);
        this.cooldown = config.SANDWICH_COOLDOWN;

        // Directly reduce/dampen ball velocity heavily
        const mult = config.SANDWICH_VELOCITY_MULTIPLIER || 0.35;
        puck.vx *= mult;
        puck.vy *= mult;

        puck.bounceModifier = 0.5;
        puck.bounceTimer = config.SANDWICH_DURATION || 300;

        onEvent('hit', { type: SPAWN_TYPES.SANDWICH, item });
        break;
      }
    }
  }

  render(ctx, textureCode) {
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (item.active) {
        drawTexture(ctx, textureCode, item.x, item.y, item.w, item.h, {
          center: true,
          fallbackType: 'sandwich',
          fallbackColor: '#ffaa00'
        });
      }
    }
  }

  reset() {
    this.items = [];
    this.cooldown = 0;
  }
}
