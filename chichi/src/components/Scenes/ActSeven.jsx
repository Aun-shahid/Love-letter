/**
 * ActSeven — The Town.
 *
 * The drive that used to close Act 6, grown into its own act and given the
 * engine of the TV series "From": a road that only ever brings you back. The
 * world is game/act7 (three.js + Rapier); the lines are data/chapter7.js.
 *
 * THE SHAPE
 *   She drives. There is a town. There keeps being a town. On the third pass
 *   she says it out loud — and on the way out of that pass the act's only
 *   oncoming vehicle, a white camper, crosses the centre line and takes her.
 *   White. She wakes up in a room, and that room is Act 8.
 *
 * WHO DRIVES
 *   Every metre is hers — no fail state, no timer, the loop simply outlasts
 *   her. The camper cannot be dodged, and it is not a hazard: it is the act's
 *   exit, arriving the way exits arrive in this game — without asking.
 *
 * THE DINER
 *   The act's one choice, and it has no prompt. After she has said "Wait.",
 *   pulling in and STOPPING on the diner's forecourt plays town4 and
 *   atTheDiner and sets `stoppedAtDiner` for the acts that come after. Rolling
 *   past it does nothing and costs nothing visible. Nobody is told the option
 *   exists; the building is the invitation.
 *
 * The renderer pauses during dialogue (isFrozen -> setPaused) but keeps
 * drawing, so every line plays over the road rather than over a black card.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import useGameStore from '../../store/useGameStore';
import DriveCanvas from '../Game/DriveCanvas';
import DialogueBox from '../Game/DialogueBox';
import Inventory from '../Game/Inventory';
import { CHAPTER7 } from '../../data/chapter7';
import './ActSeven.css';

/**
 * Only the THIRD pass speaks. Passes one and two are deliberately wordless:
 * the player gets the same two silent chances to notice the awning and the
 * blank price sign that she does, and her "Wait." lands as the first thing
 * anyone has said in ten minutes. Dialogue on every lap would be the game
 * elbowing the player in the ribs.
 */
const TOWN_LINES = {
  3: CHAPTER7.town3,
};

const ActSeven = () => {
  const { startDialogue, isDialogueActive, nextAct, setFlag } = useGameStore();

  /** start → driving → (townN dialogue)* → [diner] → crash → out */
  const [phase, setPhase] = useState('start');

  const phaseRef = useRef(phase);
  useEffect(() => { phaseRef.current = phase; });

  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (phase !== 'start') return;
    const t = setTimeout(() => {
      startDialogue(CHAPTER7.beforeDriving);
    }, 700);
    return () => clearTimeout(t);
  }, [phase, startDialogue]);

  const onTown = useCallback((pass) => {
    const lines = TOWN_LINES[Math.min(pass, 3)];
    if (!lines) return;
    setPhase(`town${pass}`);
    startDialogue(lines);
  }, [startDialogue]);

  // The camper. The renderer has already gone to white by the time this
  // fires; the lines play over it, and the far side of them is Act 8.
  const onCrash = useCallback(() => {
    setPhase('crash');
    startDialogue(CHAPTER7.crash);
  }, [startDialogue]);

  // She stopped. The renderer only calls this once, and only after pass 3.
  const onDiner = useCallback(() => {
    setPhase('diner');
    startDialogue([...CHAPTER7.town4, ...CHAPTER7.atTheDiner]);
  }, [startDialogue]);

  const handleDialogueEnd = useCallback(() => {
    const p = phaseRef.current;
    if (p === 'start') { setPhase('driving'); return; }
    if (p === 'crash') { nextAct(); return; }
    if (p === 'diner') {
      // Remembered, not rewarded. Later acts read this; this one says nothing.
      setFlag('stoppedAtDiner', true);
      setPhase('driving');
      return;
    }
    setPhase('driving');
  }, [nextAct, setFlag]);

  /* ---------------------------------------------------------------- */
  /* Debug jumps                                                       */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    // The renderer owns its own coordinates now, so these are semantic
    // jumps rather than the old pokes at rd.x / rd.y in map pixels — which
    // would land her in a field somewhere off the north end of the world.
    window.__act7 = (target) => {
      useGameStore.getState().endDialogue();
      const rd = window.__road;
      const pass = { town1: 1, town2: 2, town3: 3 }[target];
      if (pass && rd?.jumpToPass) { rd.jumpToPass(pass); setPhase('driving'); return; }
      if (target === 'crash' && rd?.jumpToCamper) { rd.jumpToCamper(); setPhase('driving'); return; }
      if (target === 'diner' && rd?.jumpToDiner) { rd.jumpToDiner(); setPhase('driving'); return; }
      setPhase(target);
    };
    return () => { delete window.__act7; };
  }, []);

  /* ---------------------------------------------------------------- */

  const hint = (() => {
    if (isDialogueActive) return null;
    if (phase === 'start') return null;
    if (phase === 'crash' || phase === 'diner') return null;
    return 'Drive.';
  })();

  return (
    <div className="act-seven">
      <div className="phaser-wrap">
        <DriveCanvas
          onTown={onTown}
          onCrash={onCrash}
          onDiner={onDiner}
          isFrozen={isDialogueActive || phase === 'start'}
        />
      </div>

      {hint && <div className="a7-objective">{hint}</div>}

      <Inventory />

      <DialogueBox onDialogueEnd={handleDialogueEnd} />
    </div>
  );
};

export default ActSeven;
