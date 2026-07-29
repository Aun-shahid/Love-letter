/**
 * RoomCanvas — draws the room from the LPC tilesets.
 *
 * Why LPC: the player is an LPC character (64x64 frames from the Universal
 * LPC Spritesheet Generator). The room was previously drawn with CSS
 * gradients and <div> furniture, and before that with LimeZu tiles — a
 * different art style AND a different scale, so a good sprite always looked
 * pasted onto a mismatched background. These sheets are drawn to the same
 * style guide as the character, on the same 32px grid.
 *
 * Sheets (all under /public/tiles/lpc/, see CREDITS files there):
 *   floors.png       1024x2048  — 100+ interior floors & materials
 *   walls.png        2048x3072  — wall autotile sets & ceiling trims
 *   house_inside.png  512x448   — furniture: beds, wardrobes, shelves, plants
 *
 * Everything is drawn with imageSmoothingEnabled = false so it stays crisp.
 */

import React, { useEffect, useRef } from 'react';

const T = 32;

const SHEETS = {
  floors: '/tiles/lpc/floors.png',
  walls: '/tiles/lpc/walls.png',
  house: '/tiles/lpc/house_inside.png',
};

/** Single repeating tiles, verified to tile seamlessly. */
export const WALL_TILES = {
  creamStone: { sheet: 'floors', col: 12, row: 53 },
  sageStone: { sheet: 'floors', col: 12, row: 56 },
  sandPlaster: { sheet: 'floors', col: 24, row: 53 },
  greyStone: { sheet: 'floors', col: 12, row: 60 },
  woodPanel: { sheet: 'house', col: 1, row: 4 },
};

export const FLOOR_TILES = {
  floorboards: { sheet: 'floors', col: 1, row: 42 },
  parquet: { sheet: 'floors', col: 3, row: 42 },
  warmPlanks: { sheet: 'floors', col: 7, row: 42 },
  redBrick: { sheet: 'floors', col: 1, row: 45 },
  stone: { sheet: 'floors', col: 12, row: 60 },
};

/**
 * @param {object}  wall       entry from WALL_TILES
 * @param {object}  floor      entry from FLOOR_TILES
 * @param {Array}   furniture  [{ sheet, sx, sy, w, h, x, y, scale }]
 *                             sx/sy/w/h in TILES; x/y in px (top-left)
 * @param {Array}   rugs       [{ rug, x, y, w, h }] w/h in tiles
 * @param {number}  zoom       scales tiles AND furniture together, so the room
 *                             matches the player sprite's own CSS scale
 * @param {string}  tint       optional overlay colour (mood)
 */
const RoomCanvas = ({
  width = 600,
  height = 500,
  wallHeight = 288,
  wall = WALL_TILES.creamStone,
  floor = FLOOR_TILES.floorboards,
  furniture = [],
  rugs = [],
  zoom = 1,
  tint = null,
  tintAlpha = 0.25,
  vignette = 0.42,
  className = '',
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let cancelled = false;

    const load = (src) => new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = src;
    });

    const keys = Object.keys(SHEETS);
    Promise.all(keys.map((k) => load(SHEETS[k])))
      .then((imgs) => {
        if (cancelled) return;
        const sheet = {};
        keys.forEach((k, i) => { sheet[k] = imgs[i]; });

        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, width, height);

        // On-screen size of one tile. Zooming here scales the whole room —
        // walls, floor and furniture together — so nothing drifts out of
        // proportion with the character.
        const px = T * zoom;
        const cols = Math.ceil(width / px);

        // ---- Wall ----
        const wallImg = sheet[wall.sheet];
        const wallRows = Math.ceil(wallHeight / px);
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < wallRows; r++) {
            ctx.drawImage(
              wallImg, wall.col * T, wall.row * T, T, T,
              Math.round(c * px), Math.round(r * px), Math.ceil(px), Math.ceil(px),
            );
          }
        }

        // ---- Floor ----
        const floorImg = sheet[floor.sheet];
        const floorRows = Math.ceil((height - wallHeight) / px);
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < floorRows; r++) {
            ctx.drawImage(
              floorImg, floor.col * T, floor.row * T, T, T,
              Math.round(c * px), Math.round(wallHeight + r * px),
              Math.ceil(px), Math.ceil(px),
            );
          }
        }

        // ---- Skirting board where wall meets floor ----
        ctx.fillStyle = 'rgba(38, 26, 20, 0.55)';
        ctx.fillRect(0, wallHeight - 6, width, 6);
        ctx.fillStyle = 'rgba(255, 240, 214, 0.14)';
        ctx.fillRect(0, wallHeight - 7, width, 1);

        // Contact shadow so the floor reads as receding
        const grad = ctx.createLinearGradient(0, wallHeight, 0, wallHeight + 26);
        grad.addColorStop(0, 'rgba(0,0,0,0.34)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, wallHeight, width, 26);

        // ---- Rugs (under the furniture) ----
        // Complete standalone images at PIXEL offsets on the sheet — they are
        // not tile-aligned and are not autotiles.
        for (const r of rugs) {
          const img = sheet[r.sheet];
          if (!img || !r.px) continue;
          const [rx, ry, rw, rh] = r.px;
          ctx.drawImage(
            img, rx, ry, rw, rh,
            Math.round(r.x), Math.round(r.y),
            Math.round(rw * (r.scale || 1)), Math.round(rh * (r.scale || 1)),
          );
        }

        // ---- Furniture ----
        // Sorted by baseline so lower items overlap higher ones correctly.
        const ordered = [...furniture].sort(
          (a, b) => (a.y + a.h * px) - (b.y + b.h * px),
        );
        for (const f of ordered) {
          const img = sheet[f.sheet || 'house'];
          if (!img) continue;
          const s = (f.scale || 1) * zoom;
          ctx.drawImage(
            img,
            f.sx * T, f.sy * T, f.w * T, f.h * T,
            Math.round(f.x), Math.round(f.y),
            Math.round(f.w * T * s), Math.round(f.h * T * s),
          );
        }

        // ---- Mood ----
        if (tint) {
          ctx.globalAlpha = tintAlpha;
          ctx.fillStyle = tint;
          ctx.fillRect(0, 0, width, height);
          ctx.globalAlpha = 1;
        }

        if (vignette > 0) {
          const vig = ctx.createRadialGradient(
            width / 2, height * 0.46, Math.min(width, height) * 0.3,
            width / 2, height * 0.46, Math.max(width, height) * 0.75,
          );
          vig.addColorStop(0, 'rgba(0,0,0,0)');
          vig.addColorStop(1, `rgba(0,0,0,${vignette})`);
          ctx.fillStyle = vig;
          ctx.fillRect(0, 0, width, height);
        }
      })
      .catch(() => {
        // Tilesheets unreachable — flat but readable, so the scene still plays.
        ctx.fillStyle = '#6b5b48';
        ctx.fillRect(0, 0, width, wallHeight);
        ctx.fillStyle = '#4a3529';
        ctx.fillRect(0, wallHeight, width, height - wallHeight);
      });

    return () => { cancelled = true; };
  }, [width, height, wallHeight, wall, floor, furniture, rugs, zoom, tint, tintAlpha, vignette]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`room-canvas ${className}`}
      style={{
        position: 'absolute',
        inset: 0,
        width: `${width}px`,
        height: `${height}px`,
        imageRendering: 'pixelated',
        pointerEvents: 'none',
      }}
    />
  );
};

export default RoomCanvas;
