/**
 * ActSeven — The Town.
 *
 * The drive that used to close Act 6, grown into its own act and given the
 * engine of the TV series "From": a road that only ever brings you back. The
 * world is game/RoadRenderer.js in loop mode; the lines are data/chapter7.js.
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
  const { startDialogue, isDialogueActive, nextAct } = useGameStore();

  /** start → driving → (townN dialogue)* → crash → out */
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

  const handleDialogueEnd = useCallback(() => {
    const p = phaseRef.current;
    if (p === 'start') { setPhase('driving'); return; }
    if (p === 'crash') { nextAct(); return; }
    setPhase('driving');
  }, [nextAct]);

  /* ---------------------------------------------------------------- */
  /* Debug jumps                                                       */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    window.__act7 = (target) => {
      useGameStore.getState().endDialogue();
      const rd = window.__road;
      const pass = { town1: 1, town2: 2, town3: 3 }[target];
      if (pass && rd) {
        // Park her south of the town zone, driving in, with the counter set
        // so this entry becomes pass N.
        rd.pass = pass - 1;
        rd.inZone = false;
        rd.state = 'driving';
        rd.x = 1200;
        rd.y = 2600;
        rd.heading = -Math.PI / 2;
        rd.travel = rd.heading;
        rd.speed = 300;
        setPhase('driving');
        return;
      }
      if (target === 'crash' && rd) {
        // Third pass done, well clear of town: the camper's conditions.
        rd.pass = 3;
        rd.inZone = false;
        rd.state = 'driving';
        rd.x = 1200;
        rd.y = 4200;
        rd.heading = Math.PI / 2;
        rd.travel = rd.heading;
        rd.speed = 320;
        setPhase('driving');
        return;
      }
      setPhase(target);
    };
    return () => { delete window.__act7; };
  }, []);

  /* ---------------------------------------------------------------- */

  const hint = (() => {
    if (isDialogueActive) return null;
    if (phase === 'start') return null;
    if (phase === 'crash') return null;
    return 'Drive.';
  })();

  return (
    <div className="act-seven">
      <div className="phaser-wrap">
        <DriveCanvas
          onTown={onTown}
          onCrash={onCrash}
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
