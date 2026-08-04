/**
 * ActBeach — "The Reunion". NOT ROUTED.
 *
 * The old 3-act ending. It is not part of the ten-act structure in acts.md,
 * and Act 4 is now Indonesia. Kept only so its Letter hand-off and reunion
 * dialogue are not lost; delete once Act 10 exists.
 *
 * Was Act 3 until the Corridor of Days took that slot. Still the ending;
 * still the old DOM renderer rather than Phaser.
 *
 * After the painted world, everything here is deliberately imperfect: the sun
 * is coming up badly, the waves don't loop cleanly, and he is asleep on a
 * beach in jeans because of course he is.
 *
 * Walk right. Wake him up. Read the letter you earned.
 */

import React, { useState, useEffect, useCallback } from 'react';
import useGameStore from '../../store/useGameStore';
import usePlayerMovement from '../../hooks/usePlayerMovement';
import Player from '../Game/Player';
import Cat from '../Game/cat';
import Letter from '../Game/Letter';
import DialogueBox from '../Game/DialogueBox';
import { ACT3_DIALOGUES } from '../../data/dialogues';
// Placeholder sprite for Nienie — Chichi's own sheet until his is generated.
import nienieSprite from '../../assets/chichi/standard/sit.png';
import './ActBeach.css';

// The sand, not the sea. maxY stops her at the waterline now that the water
// is along the bottom edge rather than across the middle.
const BOUNDS = { minX: 30, maxX: 540, minY: 130, maxY: 340 };
const NIENIE_X = 470;
const NIENIE_Y = 300;
const WAKE_RANGE = 78;

const ActBeach = ({ onReplay }) => {
  const {
    playerPosition,
    setPlayerPosition,
    startDialogue,
    isDialogueActive,
    flags,
    setFlag,
    resetGame,
  } = useGameStore();

  const [phase, setPhase] = useState('arriving');
  const [showLetter, setShowLetter] = useState(false);
  const [catPosition, setCatPosition] = useState({ x: 70, y: 415 });

  // Start her at the left edge, walking in.
  useEffect(() => {
    setPlayerPosition(60, 400);
  }, [setPlayerPosition]);

  // Opening narration
  useEffect(() => {
    if (phase !== 'arriving') return;
    const t = setTimeout(() => {
      startDialogue([
        ...ACT3_DIALOGUES.arrival.narrator.description,
        ...ACT3_DIALOGUES.arrival.chichi.reaction,
      ]);
    }, 900);
    return () => clearTimeout(t);
  }, [phase, startDialogue]);

  const canMove = !isDialogueActive && !showLetter &&
    (phase === 'walking' || phase === 'noticed');

  usePlayerMovement({ enabled: canMove, bounds: BOUNDS });

  // Delice ambles along behind
  useEffect(() => {
    const id = setInterval(() => {
      setCatPosition((c) => ({
        x: c.x + (playerPosition.x - 52 - c.x) * 0.03,
        y: c.y + (playerPosition.y + 16 - c.y) * 0.03,
      }));
    }, 60);
    return () => clearInterval(id);
  }, [playerPosition.x, playerPosition.y]);

  // Getting close enough to see him properly
  useEffect(() => {
    if (phase !== 'walking') return;
    if (Math.abs(playerPosition.x - NIENIE_X) < 150) {
      setPhase('noticed');
      startDialogue(ACT3_DIALOGUES.approach.chichi.reaction);
    }
  }, [playerPosition.x, phase, startDialogue]);

  // Close enough to wake him
  const canWake = phase === 'noticed' &&
    Math.abs(playerPosition.x - NIENIE_X) < WAKE_RANGE &&
    !isDialogueActive;

  const wakeHim = useCallback(() => {
    if (!canWake) return;
    setPhase('waking');
    setFlag('hasWokenNienie', true);
    startDialogue([
      ...ACT3_DIALOGUES.reunion.nienie.wakeUp,
      ...ACT3_DIALOGUES.reunion.chichi.response,
      ...ACT3_DIALOGUES.reunion.together.ending,
    ]);
  }, [canWake, setFlag, startDialogue]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() === 'e' && canWake) {
        e.preventDefault();
        wakeHim();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canWake, wakeHim]);

  const handleDialogueEnd = useCallback(() => {
    if (phase === 'arriving') {
      setPhase('walking');
      return;
    }
    if (phase === 'noticed') return; // stay put until she walks over
    if (phase === 'waking') {
      setFlag('reunionComplete', true);
      setTimeout(() => setShowLetter(true), 800);
    }
  }, [phase, setFlag]);

  const handleReplay = useCallback(() => {
    resetGame();
    onReplay?.();
  }, [resetGame, onReplay]);

  return (
    <div className="act-four">
      {/* Horizon strip, then sand, then the water along the bottom edge. */}
      <div className="a4-sky" />
      <div className="a4-sun" />
      <div className="a4-scene">
        <div className="a4-sand" />
        <div className="a4-sea">
          <div className="a4-wave w1" />
          <div className="a4-wave w2" />
          <div className="a4-wave w3" />
        </div>

        {/* Him. Asleep. In jeans.
            Placeholder: reuses Chichi's LPC sheet until a Nienie character is
            generated. `sit` reads as dozing on the sand; swap the import and
            the frame offsets once his own spritesheet exists. */}
        <div className={`a4-nienie ${phase === 'waking' || phase === 'done' ? 'awake' : ''}`}>
          <div
            className="a4-nienie-sprite"
            style={{ backgroundImage: `url(${nienieSprite})` }}
          />
          {phase !== 'waking' && phase !== 'done' && <div className="a4-zzz">💤</div>}
          <div className="a4-nienie-label">Nienie</div>
        </div>

        <Cat position={catPosition} visible />
        <Player />

        {canWake && (
          <button type="button" className="a4-wake-prompt" onClick={wakeHim}>
            Press <kbd>E</kbd> — wake him up
          </button>
        )}

        {phase === 'walking' && !isDialogueActive && (
          <div className="a4-hint">He&apos;s down the beach. Walk to him. →</div>
        )}
      </div>

      {showLetter && <Letter variant="real" onReplay={handleReplay} />}

      <DialogueBox onDialogueEnd={handleDialogueEnd} />
    </div>
  );
};

export default ActBeach;
