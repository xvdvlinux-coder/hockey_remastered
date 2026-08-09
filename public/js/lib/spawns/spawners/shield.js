/**
 * Shield Handler - Manages stationary shield items that spawn automated Helper Bot paddles upon contact
 */

import { SPAWN_TYPES } from '../types.js';
import { getWellSpacedPosition, checkItemHit } from '../utils.js';
import { drawTexture } from '../../draw_tex/index.js';

export class ShieldHandler {
  constructor() {
    this.items = [];
    this.activeBots = [];
    this.cooldown = 0;
  }

  spawn(bounds, config, activeItems, onEvent) {
    if (
      this.cooldown <= 0 &&
      this.items.length < 1 &&
      this.activeBots.length < 2 &&
      Math.random() < config.SHIELD_CHANCE
    ) {
      const size = config.SHIELD_SIZE || 36;
      const pos = getWellSpacedPosition(bounds, config, activeItems, 110);

      const shield = {
        id: `shield_${Date.now()}_${Math.random()}`,
        type: SPAWN_TYPES.SHIELD,
        x: pos.x,
        y: pos.y,
        size,
        w: size,
        h: size,
        timer: config.ITEM_LIFETIME || 180, // 3 seconds lifespan
        active: true
      };

      this.items.push(shield);
      this.cooldown = config.SHIELD_COOLDOWN;
      onEvent('spawn', { type: SPAWN_TYPES.SHIELD, item: shield });
    }
  }

  update(bounds, puck, onEvent) {
    if (this.cooldown > 0) this.cooldown--;

    // 1. Clean inactive or expired field items (3-second despawn)
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.timer--;

      if (item.timer <= 0 || !item.active) {
        this.items.splice(i, 1);
        if (typeof onEvent === 'function') {
          onEvent('despawn', { type: SPAWN_TYPES.SHIELD, item });
        }
      }
    }

    // 2. Update active Helper Bots (movement and duration)
    for (let i = this.activeBots.length - 1; i >= 0; i--) {
      const bot = this.activeBots[i];
      bot.timer--;

      if (bot.timer <= 0) {
        this.activeBots.splice(i, 1);
        if (typeof onEvent === 'function') {
          onEvent('despawn', { type: 'helper_bot', item: bot });
        }
        continue;
      }

      // Smoothly track puck.x to defend goal
      if (puck) {
        const botCenterX = bot.x + bot.w / 2;
        const targetX = puck.x;
        const diff = targetX - botCenterX;
        const speed = Math.min(Math.abs(diff) * 0.09, 6.5);
        const deadZone = 4;

        if (diff > deadZone) {
          bot.x += speed;
        } else if (diff < -deadZone) {
          bot.x -= speed;
        }

        bot.x = Math.max(0, Math.min(bounds.width - bot.w, bot.x));
      }
    }
  }

  checkCollision(puck, bounds, onEvent) {
    if (!puck) return;

    // 1. Check pickup of stationary shield item -> Spawns Helper Bot!
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      if (item.active && checkItemHit(puck, item, 6)) {
        item.active = false;
        this.items.splice(i, 1);
        this.cooldown = 360;

        // Determine player side from puck position
        const player = (puck.y > bounds.height / 2) ? 1 : 2;
        const botWidth = 75;
        const botHeight = 18;
        const botY = player === 1 ? bounds.height - 160 : 160;

        const helperBot = {
          id: `bot_${Date.now()}_${Math.random()}`,
          player,
          x: (bounds.width - botWidth) / 2,
          y: botY,
          w: botWidth,
          h: botHeight,
          timer: 600, // 10 seconds active duration
          color: player === 1 ? '#00f3ff' : '#ff0055'
        };

        this.activeBots.push(helperBot);
        onEvent('hit', { type: SPAWN_TYPES.SHIELD, item });
        onEvent('spawn', { type: 'helper_bot', item: helperBot });
        break;
      }
    }

    // 2. Check puck bouncing against active Helper Bot paddles
    for (let i = 0; i < this.activeBots.length; i++) {
      const bot = this.activeBots[i];
      const botLeft = bot.x;
      const botRight = bot.x + bot.w;
      const botTop = bot.y;
      const botBottom = bot.y + bot.h;

      const isTopBot = bot.y < bounds.height / 2;
      const isComingTowardsBot = isTopBot ? puck.vy < 0 : puck.vy > 0;

      if (
        puck.x + puck.radius > botLeft &&
        puck.x - puck.radius < botRight &&
        (isTopBot
          ? puck.y - puck.radius < botBottom && puck.y + puck.radius > botTop
          : puck.y + puck.radius > botTop && puck.y - puck.radius < botBottom) &&
        isComingTowardsBot
      ) {
        puck.vy = -puck.vy * 0.95 * (puck.bounceModifier || 1);
        puck.vx *= 1.05;

        // Angle deflection based on hit position
        const deltaX = puck.x - (bot.x + bot.w / 2);
        puck.vx += deltaX * 0.12;

        puck.y = isTopBot ? botBottom + puck.radius : botTop - puck.radius;
        break;
      }
    }
  }

  render(ctx, textureCode) {
    // 1. Render stationary shield field items
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (item.active) {
        drawTexture(ctx, textureCode, item.x, item.y, item.w, item.h, {
          center: true,
          fallbackType: 'shield',
          fallbackColor: '#00f3ff'
        });
      }
    }

    // 2. Render active Helper Bot paddles
    for (let i = 0; i < this.activeBots.length; i++) {
      const bot = this.activeBots[i];
      ctx.save();
      ctx.shadowColor = bot.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = bot.color;

      // Draw bot body
      ctx.fillRect(bot.x, bot.y, bot.w, bot.h);

      // Inner tech lines
      ctx.fillStyle = '#0b0f19';
      ctx.fillRect(bot.x + 4, bot.y + 4, bot.w - 8, bot.h - 8);

      // Bot label text
      ctx.fillStyle = bot.color;
      ctx.font = '700 9px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`DEFENDER`, bot.x + bot.w / 2, bot.y + bot.h / 2);

      ctx.restore();
    }
  }

  reset() {
    this.items = [];
    this.activeBots = [];
    this.cooldown = 0;
  }
}
