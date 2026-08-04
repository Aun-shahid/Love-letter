/**
 * PhaserGame — mounts the Phaser world and bridges it to React/zustand.
 *
 * Division of labour:
 *   Phaser  — movement, collision, depth sorting, animation, camera.
 *   React   — dialogue box, puzzle overlay, letter, prompts.
 *   zustand — the single source of truth both sides read from.
 *
 * The scene never holds story state. It calls into `bridge` for anything it
 * needs to know and reports back through callbacks, so there is exactly one
 * place (the store) where progress lives.
 */

import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import useGameStore from '../../store/useGameStore';


import walkSprite from '../../assets/chichi/standard/walk.png';
// *.scarf.png, not the generator's originals: the LPC neck_scarf layer only
// exists for the original animations, so idle and sit shipped without it and
// she lost her scarf whenever she stopped walking.
// Regenerate with: python tools/add_scarf.py idle sit
import idleSprite from '../../assets/chichi/standard/idle.scarf.png';
import sitSprite from '../../assets/chichi/standard/sit.scarf.png';
import deliceSprite from '../../assets/CatPackFree/Idle.png';
import batSprite from '../../assets/bat/32x32-bat-sprite.png';
// Act 3's corridor. LPC monsters, same 64px format as Chichi.
import eBat from '../../assets/enemies/bat.png';
import eSlime from '../../assets/enemies/slime.png';
import eEye from '../../assets/enemies/eyeball.png';
import eWorm from '../../assets/enemies/small_worm.png';
// [LPC] Cats and Dogs, sliced per colour. 3-frame walk in four directions —
// the CatPackFree sheet Delice uses is idle-only, which is why she has never
// been able to follow anyone. See src/assets/cats/CREDITS.txt.
import mimiSprite from '../../assets/cats/ginger.png';

const ASSETS = {
  lpc: '/tiles/room/lpc-floors.png',
  mem: '/tiles/room/mem-midcentury.png',
  memwalls: '/tiles/room/mem-midcentury-walls.png',
  street: '/art/window/strasbourg-night.png',
  walk: walkSprite,
  idle: idleSprite,
  sit: sitSprite,
  delice: deliceSprite,
  bat: batSprite,
  cave: '/tiles/cave/lpc-caves.png',
  eBat, eSlime, eEye, eWorm,
  mimi: mimiSprite,
  beachDesert: '/tiles/outdoor/beach-desert.png',
  giantPlants: '/tiles/outdoor/giant-plants.png',
  vineyTrees: '/tiles/outdoor/viney-trees.png',
  perahu: '/art/act4/perahu.png',
  sand: '/art/act4/sand.png',
  furnitureWood: '/tiles/interior/furniture-dark-wood.png',
  // Act 6's instructor. Packed from the per-frame LPC export in
  // src/assets/driving_instructor by tools/build_instructor.py — one row per
  // direction in ROW order, same as every other sheet here. The whip frames are
  // 192px, not 64: the lash reaches well outside the body box.
  instructorIdle: '/art/act6/instructor-idle.png',
  instructorWhip: '/art/act6/instructor-whip.png',
};

/**
 * @param {class}    scene         Phaser.Scene subclass to run
 * @param {string}   sceneKey      unique key for that scene
 * @param {number}   width
 * @param {number}   height
 * @param {function} onInteract    (spotId) => void — player pressed E on a spot
 * @param {function} onNearChange  (spot|null) => void — what's in reach changed
 * @param {function} isFrozen      () => boolean — true while dialogue/puzzle is up
 * @param {function} getWorldState  () => ({ taken, batVisible, doorUnlocked })
 */
const PhaserGame = ({
  scene,
  sceneKey = 'Main',
  width,
  height,
  onInteract,
  onNearChange,
  isFrozen,
  getWorldState,
}) => {
  const containerRef = useRef(null);
  const gameRef = useRef(null);

  // Callbacks live in a ref so the game is created exactly once — rebuilding
  // a Phaser.Game on every render would reset the player's position.
  const cbRef = useRef({ onInteract, onNearChange, isFrozen, getWorldState });
  useEffect(() => {
    cbRef.current = { onInteract, onNearChange, isFrozen, getWorldState };
  });

  useEffect(() => {
    if (gameRef.current || !containerRef.current) return;

    const bridge = {
      getPlayerStart: () => useGameStore.getState().playerPosition,
      isFrozen: () => cbRef.current.isFrozen(),
      getWorldState: () => cbRef.current.getWorldState(),
      onInteract: (id) => cbRef.current.onInteract(id),
      onNearChange: (spot) => cbRef.current.onNearChange(spot),
    };

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      width,
      height,
      parent: containerRef.current,
      backgroundColor: '#12101a',
      pixelArt: true,
      roundPixels: true,
      physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [],
    });

    game.scene.add(sceneKey, scene, true, { assets: ASSETS, bridge });
    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, [width, height, scene, sceneKey]);

  return <div ref={containerRef} className="phaser-root" />;
};

export default PhaserGame;
