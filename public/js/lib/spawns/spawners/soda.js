/**
 * Soda Handler - Manages speed buff spawn items that accelerate the puck
 */

import { SPAWN_TYPES } from '../types.js';
import { getWellSpacedPosition, checkItemHit } from '../utils.js';
import { drawTexture } from '../../draw_tex/index.js';

export class SodaHandler {
  constructor() {
    this.items = [];
    this.cooldown = 0;
  }

  spawn(bounds, config, activeItems, onEvent) {
    if (
      this.cooldown <= 0 &&
      this.items.length < 1 &&
      Math.random() < config.SODA_CHANCE
    ) {
      const size = config.SODA_SIZE || 36;
      const pos = getWellSpacedPosition(bounds, config, activeItems, 110);

      const soda = {
        id: `soda_${Date.now()}_${Math.random()}`,
        type: SPAWN_TYPES.SODA,
        x: pos.x,
        y: pos.y,
        size,
        w: size,
        h: size,
        timer: config.ITEM_LIFETIME || 180, // 3 seconds lifespan
        active: true
      };

      this.items.push(soda);
      this.cooldown = config.SODA_COOLDOWN;
      onEvent('spawn', { type: SPAWN_TYPES.SODA, item: soda });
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
          onEvent('despawn', { type: SPAWN_TYPES.SODA, item });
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
        this.cooldown = config.SODA_COOLDOWN;

        // Directly multiply ball velocity
        const mult = config.SODA_VELOCITY_MULTIPLIER || 1.8;
        const currentSpeed = Math.hypot(puck.vx, puck.vy);

        if (currentSpeed < 4) {
          const angle = currentSpeed > 0 ? Math.atan2(puck.vy, puck.vx) : (Math.random() > 0.5 ? Math.PI / 2 : -Math.PI / 2);
          puck.vx = Math.cos(angle) * 12;
          puck.vy = Math.sin(angle) * 12;
        } else {
          puck.vx *= mult;
          puck.vy *= mult;
        }

        const newSpeed = Math.hypot(puck.vx, puck.vy);
        if (newSpeed > 22) {
          puck.vx = (puck.vx / newSpeed) * 22;
          puck.vy = (puck.vy / newSpeed) * 22;
        }

        puck.speedMultiplier = 1.5;
        puck.boostTimer = config.SODA_DURATION || 300;

        onEvent('hit', { type: SPAWN_TYPES.SODA, item });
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
          fallbackType: 'soda',
          fallbackColor: '#00ff80'
        });
      }
    }
  }

  reset() {
    this.items = [];
    this.cooldown = 0;
  }
}
