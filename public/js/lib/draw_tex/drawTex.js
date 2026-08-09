/**
 * draw_tex Engine - Standalone Pixel Art Sprite Decoder & Renderer
 * 
 * Supports DT1 format: DT1;[W]x[H];[PALETTE];[GRID_DATA]
 * Features offscreen canvas caching for high performance 60fps rendering,
 * nearest-neighbor pixelated scaling, arbitrary rotation, and graceful fallback.
 */

// Memory cache for offscreen pre-rendered texture canvases
const textureCache = new Map();

/**
 * Parses a raw DT1 formatted string.
 * @param {string} rawData 
 * @returns {{ width: number, height: number, palette: string[], pixelData: string } | null}
 */
export function parseDT1(rawData) {
  if (typeof rawData !== 'string' || !rawData.startsWith('DT1;')) {
    return null;
  }

  try {
    const parts = rawData.split(';');
    if (parts.length < 4) return null;

    const dimensions = parts[1].split('x');
    const width = parseInt(dimensions[0], 10);
    const height = parseInt(dimensions[1], 10);

    if (isNaN(width) || isNaN(height) || width <= 0 || height <= 0) {
      return null;
    }

    const palette = parts[2] ? parts[2].split(',').filter(Boolean) : [];
    const pixelData = parts[3];

    return { width, height, palette, pixelData };
  } catch (err) {
    console.warn('draw_tex: Error parsing DT1 data', err);
    return null;
  }
}

/**
 * Retrieves or creates a pre-rendered offscreen canvas for a given DT1 string.
 * @param {string} rawData 
 * @returns {HTMLCanvasElement | null}
 */
export function getTextureCanvas(rawData) {
  if (!rawData || typeof rawData !== 'string') return null;

  if (textureCache.has(rawData)) {
    return textureCache.get(rawData);
  }

  const parsed = parseDT1(rawData);
  if (!parsed) return null;

  const { width, height, palette, pixelData } = parsed;
  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const offCtx = offscreen.getContext('2d', { willReadFrequently: false });

  if (!offCtx) return null;

  offCtx.clearRect(0, 0, width, height);

  for (let i = 0; i < pixelData.length && i < width * height; i++) {
    const char = pixelData[i];
    if (char !== '.') {
      const paletteIndex = parseInt(char, 36);
      const color = palette[paletteIndex];
      if (color) {
        const px = i % width;
        const py = Math.floor(i / width);
        offCtx.fillStyle = color;
        offCtx.fillRect(px, py, 1, 1);
      }
    }
  }

  textureCache.set(rawData, offscreen);
  return offscreen;
}

/**
 * Draws fallback graphics when texture is pending or invalid.
 */
function renderFallback(ctx, x, y, width, height, rotation, options) {
  const type = options.fallbackType || 'generic';
  const color = options.fallbackColor || '#00f3ff';

  ctx.save();
  ctx.translate(x, y);
  if (rotation) ctx.rotate(rotation);

  ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;

  const hw = width / 2;
  const hh = height / 2;

  switch (type) {
    case 'shield':
      ctx.fillStyle = 'rgba(0, 243, 255, 0.25)';
      ctx.fillRect(-hw, -hh, width, height);
      ctx.strokeRect(-hw, -hh, width, height);
      // Inner line detail
      ctx.beginPath();
      ctx.moveTo(-hw + 4, 0);
      ctx.lineTo(hw - 4, 0);
      ctx.stroke();
      break;

    case 'sandwich':
      ctx.fillStyle = 'rgba(255, 170, 0, 0.25)';
      ctx.strokeStyle = '#ffaa00';
      ctx.shadowColor = '#ffaa00';
      ctx.beginPath();
      ctx.roundRect(-hw, -hh, width, height, 4);
      ctx.fill();
      ctx.stroke();
      // Detail dot
      ctx.fillStyle = '#ffaa00';
      ctx.fillRect(-hw * 0.4, -hh * 0.2, hw * 0.8, hh * 0.4);
      break;

    case 'soda':
      ctx.fillStyle = 'rgba(0, 255, 128, 0.25)';
      ctx.strokeStyle = '#00ff80';
      ctx.shadowColor = '#00ff80';
      ctx.beginPath();
      ctx.roundRect(-hw, -hh, width, height, 6);
      ctx.fill();
      ctx.stroke();
      // Can tab / bubble detail
      ctx.fillStyle = '#00ff80';
      ctx.beginPath();
      ctx.arc(0, 0, width * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'shuriken':
      ctx.fillStyle = 'rgba(255, 0, 85, 0.3)';
      ctx.strokeStyle = '#ff0055';
      ctx.shadowColor = '#ff0055';
      ctx.beginPath();
      ctx.moveTo(0, -hh);
      ctx.lineTo(hw * 0.3, -hh * 0.3);
      ctx.lineTo(hw, 0);
      ctx.lineTo(hw * 0.3, hh * 0.3);
      ctx.lineTo(0, hh);
      ctx.lineTo(-hw * 0.3, hh * 0.3);
      ctx.lineTo(-hw, 0);
      ctx.lineTo(-hw * 0.3, -hh * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    default:
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.strokeRect(-hw, -hh, width, height);
      break;
  }

  ctx.restore();
}

/**
 * Public rendering API for draw_tex.
 * Renders a DT1 texture with positioning, sizing, rotation, and automatic fallback.
 * 
 * @param {CanvasRenderingContext2D} ctx Target 2D rendering context
 * @param {string} textureCode Raw DT1 string or placeholder
 * @param {number} x Center X coordinate
 * @param {number} y Center Y coordinate
 * @param {number} width Target rendered width
 * @param {number} height Target rendered height
 * @param {object} [options] Optional parameters (rotation, fallbackType, fallbackColor, center)
 */
export function drawTexture(ctx, textureCode, x, y, width, height, options = {}) {
  const cachedCanvas = getTextureCanvas(textureCode);

  if (cachedCanvas) {
    ctx.save();
    ctx.imageSmoothingEnabled = false; // Preserve crisp pixel-art appearance

    const isCentered = options.center !== false;
    const rotation = options.rotation || 0;

    if (rotation !== 0 || isCentered) {
      ctx.translate(x, y);
      if (rotation !== 0) ctx.rotate(rotation);
      ctx.drawImage(
        cachedCanvas,
        isCentered ? -width / 2 : 0,
        isCentered ? -height / 2 : 0,
        width,
        height
      );
    } else {
      ctx.drawImage(cachedCanvas, x, y, width, height);
    }

    ctx.restore();
  } else {
    // Graceful fallback for placeholder or unassigned textures
    renderFallback(ctx, x, y, width, height, options.rotation || 0, options);
  }
}

/**
 * Clears the texture cache (useful if textures are reloaded dynamically).
 */
export function clearTextureCache() {
  textureCache.clear();
}
