/**
 * ActThree — The Corridor of Days.
 *
 * Plays acts.md ACT 3; the lines live in data/chapter3.js and the world in
 * game/CorridorScene.js. Short by design — acts.md says five minutes, "it's a
 * corridor, not a level."
 *
 * WHAT THE ACT IS FOR
 *   It teaches the rule the back half of the game turns on, without anyone
 *   giving a speech: some days are real and some are Mirror Chichi's copies,
 *   and the copies are always slightly better than the day actually was.
 *
 * 💍 The chipped earring catches the light on real doors. Carrying it makes
 *   this quick. Not carrying it means opening doors and finding out, which is
 *   slower and worse — which is the whole point of the keepsake system.
 *
 * Nothing here is a hard lock. Wrong doors cost time; the creatures cost half
 * a heart. There is no way to fail this corridor.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import useGameStore from '../../store/useGameStore';
import PhaserGame from '../Game/PhaserGame';
import CorridorScene from '../../game/CorridorScene';
import DialogueBox from '../Game/DialogueBox';
import Inventory from '../Game/Inventory';
import HealthBar from '../Game/HealthBar';
import { ROOM_W, ROOM_H } from '../../data/roomLayouts';
import { CHAPTER3 } from '../../data/chapter3';
import './ActThree.css';

const ActThree = () => {
  const { startDialogue, isDialogueActive, nextAct, collectibles } = useGameStore();

  const [phase, setPhase] = useState('arrival');
  const [opened, setOpened] = useState([]);
  const [nearSpot, setNearSpot] = useState(null);

  const phaseRef = useRef(phase);
  useEffect(() => { phaseRef.current = phase; });

  // The scene reads this every frame; a render closure would keep offering
  // doors she has already been through.
  const openedRef = useRef(opened);
  useEffect(() => { openedRef.current = opened; });

  // The "Ow" beat is flavour, not feedback — the hearts and the screen shake
  // are the feedback. Firing it on every contact turns a five-minute corridor
  // into a dialogue box you keep having to dismiss, so it plays once.
  const hurtShownRef = useRef(false);

  const scene = () => (typeof window !== 'undefined' ? window.__scene : null);
  const hasEarrings = collectibles.toothEarrings;

  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (phase !== 'arrival') return;
    const t = setTimeout(() => {
      startDialogue([...CHAPTER3.arrival.narrator, ...CHAPTER3.arrival.chichi]);
    }, 800);
    return () => clearTimeout(t);
  }, [phase, startDialogue]);

  const isFrozen = useCallback(
    () => useGameStore.getState().isDialogueActive || phaseRef.current === 'arrival',
    [],
  );

  const getWorldState = useCallback(() => ({ opened: openedRef.current }), []);

  /* ---------------------------------------------------------------- */

  const handleInteract = useCallback((id) => {
    // Fired by the scene on contact with a creature, not by a keypress.
    if (id === 'hurt') {
      const live = useGameStore.getState();
      if (hurtShownRef.current || live.isDialogueActive || phaseRef.current === 'arrival') return;
      hurtShownRef.current = true;
      startDialogue(CHAPTER3.hurt);
      setPhase('hurt');
      return;
    }

    if (useGameStore.getState().isDialogueActive) return;

    if (id.startsWith('door_')) {
      const i = Number(id.slice(5));
      const door = scene()?.doors?.[i];
      if (!door) return;

      setOpened((o) => (o.includes(i) ? o : [...o, i]));

      if (door.exit) {
        startDialogue(CHAPTER3.theEnd);
        setPhase('leaving');
        return;
      }
      startDialogue(door.real ? CHAPTER3.real : CHAPTER3.copies[door.copy]);
      setPhase(door.real ? 'openedReal' : 'openedCopy');
    }
  }, [startDialogue]);

  const handleDialogueEnd = useCallback(() => {
    const p = phaseRef.current;

    if (p === 'arrival') {
      // She has seen the passage and counted the doors; now the dark shuts
      // down to what one person can actually see. Runs under the next lines
      // rather than before them, so it plays as a realisation, not a wipe.
      scene()?.closeIn();

      // The tell, or the lack of it. Either way she learns how the corridor
      // works before she's asked to choose in it.
      if (hasEarrings) {
        scene()?.revealReal();
        startDialogue(CHAPTER3.earringsTell);
      } else {
        startDialogue(CHAPTER3.noEarrings);
      }
      setPhase('told');
      return;
    }
    if (p === 'leaving') { nextAct(); return; }
    setPhase('exploring');
  }, [hasEarrings, startDialogue, nextAct]);

  /* ---------------------------------------------------------------- */
  /* Debug jumps                                                       */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    window.__act3 = (target) => {
      useGameStore.getState().endDialogue();
      // Every jump except 'arrival' lands after the dark has closed. Without
      // this the cave stays lit at its arrival width for the rest of the act
      // and none of the torchlight reads.
      if (target === 'arrival') scene()?.openWide();
      else scene()?.closeIn(true);

      switch (target) {
        case 'arrival':
          setOpened([]); hurtShownRef.current = false; setPhase('arrival'); break;
        case 'tell':
          if (hasEarrings) scene()?.revealReal();
          startDialogue(hasEarrings ? CHAPTER3.earringsTell : CHAPTER3.noEarrings);
          setPhase('told'); break;
        case 'copy':
          startDialogue(CHAPTER3.copies[0]); setPhase('openedCopy'); break;
        case 'real':
          startDialogue(CHAPTER3.real); setPhase('openedReal'); break;
        case 'exit':
          startDialogue(CHAPTER3.theEnd); setPhase('leaving'); break;
        default:
          setPhase(target);
      }
    };
    return () => { delete window.__act3; };
  }, [hasEarrings, startDialogue]);

  /* ---------------------------------------------------------------- */

  const hint = (() => {
    if (isDialogueActive || phase === 'arrival') return null;
    if (!opened.length) {
      // No "walk right" — the cave climbs and drops, so the only honest
      // direction to give is "follow it". Both lines name the torches, because
      // in the dark they are the only thing separating a door she can open
      // from the several hundred she can't.
      return hasEarrings
        ? 'Torches mark the ones that open. The real ones also catch the light.'
        : 'Torches mark the ones that open. You have to open them to know.';
    }
    return `${opened.length} of 906. The way out is somewhere ahead.`;
  })();

  return (
    <div className="act-three">
      <div className="phaser-wrap">
        {/* width/height are the VIEWPORT, not the world — the corridor is
            five screens wide and CorridorScene sets its own camera bounds. */}
        <PhaserGame
          scene={CorridorScene}
          sceneKey="Corridor"
          width={ROOM_W}
          height={ROOM_H}
          onInteract={handleInteract}
          onNearChange={setNearSpot}
          isFrozen={isFrozen}
          getWorldState={getWorldState}
        />
        <HealthBar />
      </div>

      {nearSpot && !isDialogueActive && (
        <div className="interact-prompt-fixed">
          <kbd>E</kbd> {nearSpot.label}
        </div>
      )}

      {hint && <div className="a3-objective">{hint}</div>}

      <Inventory />

      <DialogueBox onDialogueEnd={handleDialogueEnd} />
    </div>
  );
};

export default ActThree;
