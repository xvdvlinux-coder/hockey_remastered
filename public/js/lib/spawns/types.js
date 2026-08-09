/**
 * Spawn System Types and Default Configuration Constants
 * Scaled and balanced for 400x700 logical arena dimensions.
 */

export const SPAWN_TYPES = {
  SHIELD: 'shield',
  SANDWICH: 'sandwich',
  SODA: 'soda',
  SHURIKEN: 'shuriken'
};

export const DEFAULT_SPAWN_CONFIG = {
  // Global 3-second field item lifespan (180 frames at 60fps)
  ITEM_LIFETIME: 180,

  // Shield parameters (Defensive Helper Bot barrier)
  SHIELD_CHANCE: 0.002,
  SHIELD_COOLDOWN: 360,
  SHIELD_SIZE: 36,

  // Sandwich parameters (Debuff: velocity reduction / friction)
  SANDWICH_CHANCE: 0.0025,
  SANDWICH_COOLDOWN: 360,
  SANDWICH_DURATION: 300,
  SANDWICH_SIZE: 36,
  SANDWICH_VELOCITY_MULTIPLIER: 0.35,

  // Soda parameters (Speed boost: multiplies velocity directly)
  SODA_CHANCE: 0.0025,
  SODA_COOLDOWN: 360,
  SODA_DURATION: 300,
  SODA_SIZE: 36,
  SODA_VELOCITY_MULTIPLIER: 1.8,

  // Shuriken parameters (Moving Shurikens Swarm)
  SHURIKEN_SPAWN_CHANCE: 0.0025,
  SHURIKEN_COOLDOWN: 360,
  SHURIKEN_SIZE: 34,

  // Boundaries & Margins
  MARGIN_X_RATIO: 0.1,
  SPAWN_MARGIN_Y_TOP: 150,
  SPAWN_MARGIN_Y_BOTTOM: 550
};
