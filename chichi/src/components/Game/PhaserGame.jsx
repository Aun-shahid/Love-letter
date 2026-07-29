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
import idleSprite from '../../assets/chichi/standard/idle.png';
import deliceSprite from '../../assets/CatPackFree/Idle.png';
import batSprite from '../../assets/bat/32x32-bat-sprite.png';

const ASSETS = {
  lpc: '/tiles/room/lpc-floors.png',
  mem: '/tiles/room/mem-midcentury.png',
  memwalls: '/tiles/room/mem-midcentury-walls.png',
  walk: walkSprite,
  idle: idleSprite,
  delice: deliceSprite,
  bat: batSprite,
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
