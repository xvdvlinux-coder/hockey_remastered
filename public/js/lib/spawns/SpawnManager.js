/**
 * SpawnManager - Modular Orchestrator for In-Game Object Spawning
 * 
 * Coordinates specialized sub-spawners:
 * - ShieldHandler: Defensive barriers that activate automated Helper Bot paddles
 * - SandwichHandler: Debuff items (direct velocity reduction & friction)
 * - SodaHandler: Speed buff items (direct velocity multiplier)
 * - ShurikenHandler: Continuous multi-wave Shuriken Storms
 */

import { SPAWN_TYPES, DEFAULT_SPAWN_CONFIG } from './types.js';
import { TEXTURES } from '../draw_tex/index.js';
import { ShieldHandler } from './spawners/shield.js';
import { SandwichHandler } from './spawners/sandwich.js';
import { SodaHandler } from './spawners/soda.js';
import { ShurikenHandler } from './spawners/shuriken.js';

export class SpawnManager {
  /**
   * @param {object} options
   * @param {object} [options.bounds] Logical dimensions { width: 400, height: 700 }
   * @param {object} [options.config] Custom spawn chances and physics tuning
   * @param {object} [options.textures] Map of texture DT1 strings
   * @param {function} [options.onEvent] Callback for spawn/collision events (type, payload)
   */
  constructor(options = {}) {
    this.bounds = Object.assign({ width: 400, height: 700 }, options.bounds);
    this.config = Object.assign({}, DEFAULT_SPAWN_CONFIG, options.config);
    this.textures = Object.assign({}, TEXTURES, options.textures);
    this.onEvent = typeof options.onEvent === 'function' ? options.onEvent : () => {};

    // Sub-system handlers
    this.shield = new ShieldHandler();
    this.sandwich = new SandwichHandler();
    this.soda = new SodaHandler();
    this.shuriken = new ShurikenHandler();
  }

  setBounds(width, height) {
    this.bounds.width = width;
    this.bounds.height = height;
  }

  setTextures(newTextures) {
    Object.assign(this.textures, newTextures);
  }

  /**
   * Returns all currently active stationary field items across all sub-systems.
   */
  getAllActiveFieldItems() {
    return [
      ...this.shield.items,
      ...this.sandwich.items,
      ...this.soda.items,
      ...this.shuriken.items
    ].filter(item => item && item.active !== false);
  }

  /**
   * Advances cooldowns, sub-spawner logic, and puck modifier timers.
   * @param {object} [puck]
   */
  update(puck) {
    // 1. Update sub-handlers (handles 3-second despawn, bot defense, and 10s shuriken storm)
    this.shield.update(this.bounds, puck, this.onEvent);
    this.sandwich.update(this.onEvent);
    this.soda.update(this.onEvent);
    this.shuriken.update(this.bounds, puck, this.onEvent);

    // 2. Update puck buff/debuff timers if single puck passed
    if (puck) {
      if (puck.boostTimer > 0) {
        puck.boostTimer--;
        if (puck.boostTimer <= 0) puck.speedMultiplier = 1;
      }
      if (puck.bounceTimer > 0) {
        puck.bounceTimer--;
        if (puck.bounceTimer <= 0) puck.bounceModifier = 1;
      }
    }

    // 3. Trigger random field spawns with spatial separation (guaranteed never close)
    const activeItems = this.getAllActiveFieldItems();
    
    // Limit to max 2 simultaneous field items total on the arena
    if (activeItems.length < 2) {
      this.shield.spawn(this.bounds, this.config, activeItems, this.onEvent);
      this.sandwich.spawn(this.bounds, this.config, activeItems, this.onEvent);
      this.soda.spawn(this.bounds, this.config, activeItems, this.onEvent);
      this.shuriken.spawn(this.bounds, this.config, activeItems, this.onEvent);
    }
  }

  /**
   * Tests puck collisions across all sub-systems.
   * @param {object} puck Target puck
   */
  checkCollisions(puck) {
    if (!puck) return;

    this.shield.checkCollision(puck, this.bounds, this.onEvent);
    this.sandwich.checkCollision(puck, this.config, this.onEvent);
    this.soda.checkCollision(puck, this.config, this.onEvent);
    this.shuriken.checkCollision(puck, this.bounds, this.onEvent);
  }

  /**
   * Renders all active items and sub-systems using draw_tex engine.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    this.shield.render(ctx, this.textures[SPAWN_TYPES.SHIELD]);
    this.sandwich.render(ctx, this.textures[SPAWN_TYPES.SANDWICH]);
    this.soda.render(ctx, this.textures[SPAWN_TYPES.SODA]);
    this.shuriken.render(ctx, this.textures[SPAWN_TYPES.SHURIKEN]);
  }

  /**
   * Resets active items across all sub-systems.
   * @param {boolean} [clearAll=true]
   */
  reset(clearAll = true) {
    if (clearAll) {
      this.shield.reset();
    }
    this.sandwich.reset();
    this.soda.reset();
    this.shuriken.reset();
  }
}
