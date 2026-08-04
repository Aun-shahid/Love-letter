/**
 * ActSix — The Code.
 *
 * Replaces the planned airport act. acts.md flagged that one itself ("Act 6 is
 * the weakest and the first thing I'd drop"), and reference-material.md left it
 * blocked on a question — "Airports — real, or is it all screens?" — that the
 * answer to turned out to be neither. This is the permis instead, because it
 * actually happened.
 *
 * TWO PIECES, IN ORDER
 *   game/LicenceScene.js   the waiting room, walkable like every other act
 *   Game/CodeTest.jsx      the exam. Ten of thirty, all ten or sit it again.
 *
 * The drive that used to close this act is ACT 7 now (ActSeven.jsx) — it grew
 * a town and became about something else. This act ends at the door: she
 * passed, she told him, she walks out to the car park, and the car is the
 * next act's problem.
 *
 * THE RETAKE IS THE ACT. She will not pass first time and she is not meant to.
 * What matters is that failing costs her nothing except sitting back down —
 * there is no health here, no timer, no lockout, and the failure lines get
 * drier rather than crueller. See chapter6.failed.
 *
 * ⚠️ The exam is a React overlay, NOT part of the Phaser scene, and while it is
 * up the scene must be frozen — otherwise she walks away from the desk with the
 * arrow keys while answering question four with the number keys.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import useGameStore from '../../store/useGameStore';
import PhaserGame from '../Game/PhaserGame';
import LicenceScene from '../../game/LicenceScene';
import DialogueBox from '../Game/DialogueBox';
import Inventory from '../Game/Inventory';
import CodeTest from '../Game/CodeTest';
import { VIEW_W, VIEW_H } from '../../game/world';
import { CHAPTER6 } from '../../data/chapter6';
import './ActSix.css';

/** Which failure line she gets, by how close she came. */
const failLines = (score) => {
  if (score >= 7) return CHAPTER6.failed.close;
  if (score >= 4) return CHAPTER6.failed.middling;
  return CHAPTER6.failed.bad;
};

const ActSix = () => {
  const { startDialogue, isDialogueActive, nextAct } = useGameStore();

  const scene = () => (typeof window !== 'undefined' ? window.__scene : null);

  /**
   * arrival → waiting → greeting → whip → waiting → sitting → testing
   *         → (failed → waiting) → passed → waiting → debrief
   *         → toCar → driving → arrived
   *
   * `waiting` is the only phase she has the run of the room in; everything else
   * is either a line being said or a thing being done. The ORDER — him, the
   * terminal, him again — lives in the three booleans below rather than in the
   * phase, because the room has to answer "can I press E on this yet" on every
   * frame regardless of which line is currently on screen.
   */
  const [phase, setPhase] = useState('arrival');
  const [attempt, setAttempt] = useState(0);
  const [met, setMet] = useState(false);
  const [passed, setPassed] = useState(false);
  const [debriefed, setDebriefed] = useState(false);
  const [nearSpot, setNearSpot] = useState(null);
  const [lastScore, setLastScore] = useState(null);

  const phaseRef = useRef(phase);
  useEffect(() => { phaseRef.current = phase; });

  // The scene asks for these every frame, so they cannot be render closures.
  const metRef = useRef(met);
  useEffect(() => { metRef.current = met; });
  const passedRef = useRef(passed);
  useEffect(() => { passedRef.current = passed; });
  const debriefedRef = useRef(debriefed);
  useEffect(() => { debriefedRef.current = debriefed; });

  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (phase !== 'arrival') return;
    const t = setTimeout(() => {
      startDialogue([...CHAPTER6.arrival.narrator, ...CHAPTER6.arrival.chichi]);
    }, 800);
    return () => clearTimeout(t);
  }, [phase, startDialogue]);

  // Frozen during dialogue, during the exam, and on arrival. The exam is the
  // important one — see the header.
  const isFrozen = useCallback(() => {
    const p = phaseRef.current;
    return useGameStore.getState().isDialogueActive
      || p === 'arrival' || p === 'testing' || p === 'passed';
  }, []);

  const getWorldState = useCallback(() => ({
    met: metRef.current,
    passed: passedRef.current,
    debriefed: debriefedRef.current,
  }), []);

  /* ---------------------------------------------------------------- */

  const handleInteract = useCallback((id) => {
    if (useGameStore.getState().isDialogueActive) return;

    if (id === 'instructor') {
      // First time: the welcome, and then he cracks the whip.
      if (!metRef.current) {
        setPhase('greeting');
        startDialogue(CHAPTER6.instructor.welcome);
        return;
      }
      // Passed, and hasn't told him yet: the debrief, and the way out opens.
      if (passedRef.current && !debriefedRef.current) {
        setPhase('debrief');
        startDialogue(CHAPTER6.instructor.passed);
        return;
      }
      // Passed and already told him — he has nothing left to say.
      if (passedRef.current) return;
      // Came back without a pass.
      setPhase('again');
      startDialogue(CHAPTER6.instructor.again);
      return;
    }

    if (id === 'terminal') {
      if (!metRef.current) return;           // he has to call her over first
      if (passedRef.current) return;         // already done; nothing to re-sit
      // She sits down BEFORE the lines about sitting down, so the first one
      // lands over her already in the chair rather than standing beside it.
      scene()?.sitAtDesk();
      setPhase('sitting');
      startDialogue(CHAPTER6.sitDown);
      return;
    }

    if (id === 'exit') {
      // Refuses rather than hides. A locked door you can walk up to and be told
      // "not yet" is a waiting room; a door that isn't drawn is a puzzle.
      if (!debriefedRef.current) return;
      setPhase('toCar');
      startDialogue(CHAPTER6.toTheCar);
    }
  }, [startDialogue]);

  /* ---------------------------------------------------------------- */
  /* The exam                                                          */
  /* ---------------------------------------------------------------- */

  const onPass = useCallback(() => {
    setPassed(true);
    setPhase('passed');
    startDialogue(CHAPTER6.passed);
  }, [startDialogue]);

  const onFail = useCallback((score) => {
    setLastScore(score);
    setPhase('failed');
    startDialogue(failLines(score));
  }, [startDialogue]);

  /* ---------------------------------------------------------------- */

  const handleDialogueEnd = useCallback(() => {
    const p = phaseRef.current;

    // He has finished welcoming her. Now he takes out the whip.
    if (p === 'greeting') {
      setPhase('whip');
      startDialogue(CHAPTER6.instructor.whip);
      // The crack runs UNDER the narration of it rather than before or after,
      // so the line "he cracks it once" arrives while he is cracking it.
      scene()?.whipCrack();
      return;
    }

    // Whip put away. The terminal is hers now.
    if (p === 'whip') { setMet(true); setPhase('waiting'); return; }

    // Sat down, lines said — the paper appears.
    if (p === 'sitting') { setAttempt((a) => a + 1); setPhase('testing'); return; }

    // Failed. Out of the chair, and the terminal is live again.
    if (p === 'failed') { scene()?.standUp(); setPhase('waiting'); return; }

    // Passed. She gets up — but the act is not over until she has told him.
    if (p === 'passed') { scene()?.standUp(); setPhase('waiting'); return; }

    // Told him. Now the door means something.
    if (p === 'debrief') { setDebriefed(true); setPhase('waiting'); return; }

    // Out to the car park. The car, the road and everything the road does
    // next belong to Act 7.
    if (p === 'toCar') { nextAct(); return; }

    setPhase('waiting');
  }, [nextAct, startDialogue]);

  /* ---------------------------------------------------------------- */
  /* Debug jumps                                                       */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    window.__act6 = (target) => {
      useGameStore.getState().endDialogue();
      switch (target) {
        case 'arrival':
          setMet(false); setPassed(false); setDebriefed(false);
          setAttempt(0); setPhase('arrival'); break;
        case 'greeting':
          setMet(false); setPassed(false); setDebriefed(false);
          setPhase('greeting'); startDialogue(CHAPTER6.instructor.welcome); break;
        case 'whip':
          setPhase('whip'); startDialogue(CHAPTER6.instructor.whip);
          scene()?.whipCrack(); break;
        case 'test':
          setMet(true); setPassed(false); setDebriefed(false);
          setAttempt((a) => a + 1); setPhase('testing'); break;
        case 'passed':
          setMet(true); setPassed(true); setDebriefed(false);
          setPhase('passed'); startDialogue(CHAPTER6.passed); break;
        case 'debrief':
          setMet(true); setPassed(true);
          setPhase('debrief'); startDialogue(CHAPTER6.instructor.passed); break;
        case 'car':
          setMet(true); setPassed(true); setDebriefed(true);
          setPhase('toCar'); startDialogue(CHAPTER6.toTheCar); break;
        default:
          setPhase(target);
      }
    };
    return () => { delete window.__act6; };
  }, [startDialogue]);

  /* ---------------------------------------------------------------- */

  const hint = (() => {
    if (isDialogueActive || phase === 'arrival') return null;
    if (phase === 'testing') return null;
    if (!met) return 'There is a man by the blackboard.';
    if (!passed) {
      return attempt === 0
        ? 'The terminal is against the far wall.'
        : `Attempt ${attempt}. Ten out of ten, or you sit it again.`;
    }
    if (!debriefed) return 'Go and tell him.';
    return 'The door is the one you came in by.';
  })();

  return (
    <div className="act-six">
      <div className="phaser-wrap">
        <PhaserGame
          scene={LicenceScene}
          sceneKey="Licence"
          width={VIEW_W}
          height={VIEW_H}
          onInteract={handleInteract}
          onNearChange={setNearSpot}
          isFrozen={isFrozen}
          getWorldState={getWorldState}
        />

        {/* key={attempt} — a retake remounts rather than resets. See CodeTest. */}
        {phase === 'testing' && (
          <CodeTest key={attempt} onPass={onPass} onFail={onFail} />
        )}
      </div>

      {nearSpot && !isDialogueActive && phase !== 'testing' && (
        <div className="interact-prompt-fixed">
          <kbd>E</kbd> {nearSpot.label}
        </div>
      )}

      {hint && <div className="a6-objective">{hint}</div>}

      {lastScore !== null && phase === 'waiting' && !passed && (
        <div className="a6-score">Last attempt: {lastScore} / 10</div>
      )}

      <Inventory />

      <DialogueBox onDialogueEnd={handleDialogueEnd} />
    </div>
  );
};

export default ActSix;
