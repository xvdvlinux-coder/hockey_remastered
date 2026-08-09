/**
 * Shuriken Handler - Manages stationary shuriken items that trigger continuous 10-second Shuriken Storms
 * replicating the original legacy behavior with dozens of flying, spinning shurikens.
 */

import { SPAWN_TYPES } from '../types.js';
import { getWellSpacedPosition, checkItemHit, randomBetween } from '../utils.js';
import { drawTexture } from '../../draw_tex/index.js';

export class ShurikenHandler {
  constructor() {
    this.items = [];
    this.movingShurikens = [];
    this.streamTimer = 0; // Duration of active streaming storm
    this.cooldown = 0;
  }

  spawn(bounds, config, activeItems, onEvent) {
    if (
      this.cooldown <= 0 &&
      this.items.length < 1 &&
      this.streamTimer <= 0 &&
      Math.random() < config.SHURIKEN_SPAWN_CHANCE
    ) {
      const size = config.SHURIKEN_SIZE || 34;
      const pos = getWellSpacedPosition(bounds, config, activeItems, 110);

      const shuriken = {
        id: `shuriken_${Date.now()}_${Math.random()}`,
        type: SPAWN_TYPES.SHURIKEN,
        x: pos.x,
        y: pos.y,
        size,
        w: size,
        h: size,
        rotation: 0,
        rotationSpeed: 0.04,
        timer: config.ITEM_LIFETIME || 180, // 3 seconds lifespan
        active: true
      };

      this.items.push(shuriken);
      this.cooldown = config.SHURIKEN_COOLDOWN;
      onEvent('spawn', { type: SPAWN_TYPES.SHURIKEN, item: shuriken });
    }
  }

  /**
   * Continuous stream spawner during active storm (matches original_behavior_legacy)
   */
  streamShurikens(bounds, targetPuck) {
    if (this.streamTimer <= 0) return;

    // Spawn rate per frame during active storm
    if (Math.random() < 0.35) {
      const spawnCount = Math.random() < 0.3 ? 2 : 1;
      const size = 20;
      const speed = 3.8;

      for (let i = 0; i < spawnCount; i++) {
        const fromLeft = Math.random() < 0.5;
        const spawnX = fromLeft ? -size : bounds.width + size;
        const spawnY = randomBetween(80, bounds.height - 80);

        const targetX = targetPuck ? targetPuck.x + randomBetween(-30, 30) : bounds.width / 2;
        const targetY = targetPuck ? targetPuck.y + randomBetween(-30, 30) : bounds.height / 2;

        const angle = Math.atan2(targetY - spawnY, targetX - spawnX) + randomBetween(-0.15, 0.15);

        const s = {
          id: `mov_shuriken_${Date.now()}_${Math.random()}`,
          x: spawnX,
          y: spawnY,
          speedX: Math.cos(angle) * speed * randomBetween(0.9, 1.25),
          speedY: Math.sin(angle) * speed * randomBetween(0.9, 1.25),
          size,
          w: size,
          h: size,
          rotation: randomBetween(0, Math.PI * 2),
          rotationSpeed: (fromLeft ? 0.14 : -0.14) * randomBetween(0.8, 1.5),
          active: true
        };

        this.movingShurikens.push(s);
      }
    }
  }

  update(bounds, puck, onEvent) {
    if (this.cooldown > 0) this.cooldown--;

    // 1. Update stationary shuriken items (3-second despawn)
    for (let i = this.items.length - 1; i >= 0; i--) {
      const s = this.items[i];
      s.timer--;

      if (s.timer <= 0 || !s.active) {
        this.items.splice(i, 1);
        if (typeof onEvent === 'function') {
          onEvent('despawn', { type: SPAWN_TYPES.SHURIKEN, item: s });
        }
      } else {
        s.rotation += s.rotationSpeed;
      }
    }

    // 2. Decrement active storm stream timer and continuously spawn shurikens
    if (this.streamTimer > 0) {
      this.streamTimer--;
      this.streamShurikens(bounds, puck);
    }

    // 3. Update moving shurikens in motion
    for (let i = this.movingShurikens.length - 1; i >= 0; i--) {
      const s = this.movingShurikens[i];
      s.x += s.speedX;
      s.y += s.speedY;
      s.rotation += s.rotationSpeed;

      // Clean out-of-bounds shurikens
      if (
        s.x < -s.size * 3 ||
        s.x > bounds.width + s.size * 3 ||
        s.y < -s.size * 3 ||
        s.y > bounds.height + s.size * 3 ||
        !s.active
      ) {
        this.movingShurikens.splice(i, 1);
      }
    }
  }

  checkCollision(puck, bounds, onEvent) {
    if (!puck) return;

    // 1. Check pickup of stationary shuriken item -> Activates 10-second Shuriken Storm!
    for (let i = this.items.length - 1; i >= 0; i--) {
      const s = this.items[i];
      if (s.active && checkItemHit(puck, s, 6)) {
        s.active = false;
        this.items.splice(i, 1);
        this.cooldown = 480;

        // Activate 10-second (600 frames) continuous storm of flying shurikens
        this.streamTimer = 600;

        // Initial instant burst of 6 shurikens
        for (let j = 0; j < 6; j++) {
          const fromLeft = j % 2 === 0;
          const spawnX = fromLeft ? -20 : bounds.width + 20;
          const spawnY = randomBetween(100, bounds.height - 100);
          const angle = Math.atan2(puck.y - spawnY, puck.x - spawnX);
          this.movingShurikens.push({
            id: `burst_shuriken_${Date.now()}_${j}`,
            x: spawnX,
            y: spawnY,
            speedX: Math.cos(angle) * 4.0,
            speedY: Math.sin(angle) * 4.0,
            size: 20,
            w: 20,
            h: 20,
            rotation: randomBetween(0, Math.PI * 2),
            rotationSpeed: (fromLeft ? 0.15 : -0.15),
            active: true
          });
        }

        onEvent('hit', { type: SPAWN_TYPES.SHURIKEN, item: s });
        break;
      }
    }

    // 2. Check collision between puck and flying moving shurikens (deflects puck)
    for (let i = this.movingShurikens.length - 1; i >= 0; i--) {
      const s = this.movingShurikens[i];
      if (s.active && checkItemHit(puck, s, 4)) {
        s.active = false;
        puck.vx += s.speedX * 0.45;
        puck.vy += s.speedY * 0.45;

        this.movingShurikens.splice(i, 1);
        onEvent('hit', { type: 'moving_shuriken', item: s });
        break;
      }
    }
  }

  render(ctx, textureCode) {
    // 1. Render stationary shuriken item on field
    for (let i = 0; i < this.items.length; i++) {
      const s = this.items[i];
      if (s.active) {
        drawTexture(ctx, textureCode, s.x, s.y, s.size, s.size, {
          center: true,
          rotation: s.rotation,
          fallbackType: 'shuriken',
          fallbackColor: '#ff0055'
        });
      }
    }

    // 2. Render all active flying spinning shurikens
    for (let i = 0; i < this.movingShurikens.length; i++) {
      const s = this.movingShurikens[i];
      if (s.active) {
        drawTexture(ctx, textureCode, s.x, s.y, s.size, s.size, {
          center: true,
          rotation: s.rotation,
          fallbackType: 'shuriken',
          fallbackColor: '#ff0055'
        });
      }
    }
  }

  reset() {
    this.items = [];
    this.movingShurikens = [];
    this.streamTimer = 0;
    this.cooldown = 0;
  }
}
