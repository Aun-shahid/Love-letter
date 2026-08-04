/**
 * ActFour — Indonesia.
 *
 * The world is game/StreetScene.js, the lines are data/chapter4.js, and both
 * follow acts.md ACT 4 and script.md §3.1–3.5.
 *
 * THE ACT'S JOB, quoted from acts.md: "she doesn't need rescuing from
 * loneliness. She's already done a year of it and enjoyed most of it." So
 * there is no threat here, no puzzle and no fail state — the only pressure is
 * Mirror Chichi at the very end, and she arrives grieving rather than menacing.
 *
 * THE DECISION is expressed by walking, not by a menu: the three memories are
 * skippable and the exit is open from the start. Per design.md's Disco Elysium
 * rule, walking past them has to be written as well as visiting them, so the
 * leaving text acknowledges it either way.
 *
 * ⬜ The three memories are BLOCKED on real details — see the header of
 * data/chapter4.js. The act is wired end to end; the writing in those three
 * beats is placeholder and marked as such on screen.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import useGameStore from '../../store/useGameStore';
import PhaserGame from '../Game/PhaserGame';
import StreetScene from '../../game/StreetScene';
import DialogueBox from '../Game/DialogueBox';
import Inventory from '../Game/Inventory';
import HealthBar from '../Game/HealthBar';
import { VIEW_W, VIEW_H } from '../../game/world';
import { CHAPTER4 } from '../../data/chapter4';
import './ActFour.css';

const MEMORIES = ['institute', 'warung', 'third'];

const ActFour = () => {
  const { startDialogue, isDialogueActive, nextAct } = useGameStore();

  const [phase, setPhase] = useState('arrival');
  const [visited, setVisited] = useState([]);
  const [metMimi, setMetMimi] = useState(false);
  const [nearSpot, setNearSpot] = useState(null);

  const phaseRef = useRef(phase);
  useEffect(() => { phaseRef.current = phase; });

  // The scene reads these every frame; render closures go stale.
  const visitedRef = useRef(visited);
  useEffect(() => { visitedRef.current = visited; });

  // See ActOne: DialogueBox defers onDialogueEnd, so a choice has to survive
  // in a ref or it reads back as null.
  const pendingChoiceRef = useRef(null);

  const scene = () => (typeof window !== 'undefined' ? window.__scene : null);

  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (phase !== 'arrival') return;
    const t = setTimeout(() => {
      startDialogue([...CHAPTER4.arrival.narrator, ...CHAPTER4.arrival.chichi]);
    }, 800);
    return () => clearTimeout(t);
  }, [phase, startDialogue]);

  const isFrozen = useCallback(
    () => useGameStore.getState().isDialogueActive || phaseRef.current === 'arrival',
    [],
  );

  const getWorldState = useCallback(() => ({
    visited: visitedRef.current,
    mimiHere: true,
    // The way home is open from the start. The memories are optional and the
    // act must never gate on them.
    exitOpen: true,
  }), []);

  /* ---------------------------------------------------------------- */

  const handleInteract = useCallback((id) => {
    if (useGameStore.getState().isDialogueActive) return;

    if (id === 'exit') {
      startDialogue(CHAPTER4.leaving);
      setPhase('leaving');
      return;
    }

    if (id === 'mimi') {
      if (!metMimi) {
        setMetMimi(true);
        startDialogue(CHAPTER4.mimi.first);
        setPhase('mimiFirst');
        return;
      }
      // The candour beat. Offered once she's seen a memory — she needs
      // something to be honest about first.
      if (visited.length && phaseRef.current !== 'toldMimi') {
        startDialogue(CHAPTER4.mimi.theTruth);
        setPhase('mimiTruth');
      }
      return;
    }

    if (id.startsWith('mem_')) {
      const which = id.slice(4);
      if (visited.includes(which)) return;
      const next = [...visited, which];
      setVisited(next);
      startDialogue(CHAPTER4.memories[which]);
      setPhase(`memory:${next.length}`);
      // Mimi walks on to the next one she hasn't shown her yet.
      const remaining = MEMORIES.filter((m) => !next.includes(m));
      if (remaining.length) {
        const spot = scene()?.spotMarks?.find((s) => s.id === remaining[0]);
        if (spot) scene()?.mimiLeadTo(spot.x);
      }
    }
  }, [visited, metMimi, startDialogue]);

  const handleChoice = useCallback((choiceId) => {
    pendingChoiceRef.current = choiceId;
  }, []);

  const handleDialogueEnd = useCallback(() => {
    const p = phaseRef.current;

    if (pendingChoiceRef.current) {
      const choice = pendingChoiceRef.current;
      pendingChoiceRef.current = null;
      // CANDOUR is an invisible tally — no meter, no notification (design.md).
      if (choice === 'candour') useGameStore.getState().setFlag('act4Candour', true);
      startDialogue(choice === 'candour' ? CHAPTER4.mimi.said : CHAPTER4.mimi.unsaid);
      setPhase('toldMimi');
      return;
    }

    if (p === 'arrival') {
      // Mimi is sitting in the way, which is how she introduces herself.
      setPhase('exploring');
      return;
    }

    if (p === 'mimiFirst') {
      const first = scene()?.spotMarks?.[0];
      if (first) scene()?.mimiLeadTo(first.x);
      setPhase('exploring');
      return;
    }

    if (p === 'leaving') {
      // She arrives at the end whether or not she visited anything.
      scene()?.revealMirror();
      startDialogue(CHAPTER4.mirror.arrival);
      setPhase('mirrorArrival');
      return;
    }
    if (p === 'mirrorArrival') {
      startDialogue(CHAPTER4.mirror.refusal);
      setPhase('refusal');
      return;
    }
    if (p === 'refusal') {
      startDialogue(CHAPTER4.mirror.lastShot);
      setPhase('lastShot');
      return;
    }
    if (p === 'lastShot') { nextAct(); return; }

    setPhase('exploring');
  }, [startDialogue, nextAct]);

  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    window.__act4 = (target) => {
      useGameStore.getState().endDialogue();
      switch (target) {
        case 'arrival': setVisited([]); setMetMimi(false); setPhase('arrival'); break;
        case 'mimi': startDialogue(CHAPTER4.mimi.first); setPhase('mimiFirst'); break;
        case 'truth': startDialogue(CHAPTER4.mimi.theTruth); setPhase('mimiTruth'); break;
        case 'memory': startDialogue(CHAPTER4.memories.warung); setPhase('memory:1'); break;
        case 'mirror':
          scene()?.revealMirror();
          startDialogue(CHAPTER4.mirror.arrival); setPhase('mirrorArrival'); break;
        case 'refusal':
          scene()?.revealMirror();
          startDialogue(CHAPTER4.mirror.refusal); setPhase('refusal'); break;
        default: setPhase(target);
      }
    };
    return () => { delete window.__act4; };
  }, [startDialogue]);

  /* ---------------------------------------------------------------- */

  const hint = (() => {
    if (isDialogueActive || phase === 'arrival') return null;
    if (phase.startsWith('mirror') || phase === 'refusal' || phase === 'lastShot') return null;
    if (!visited.length) return 'Mimi is in the way. She usually is.';
    if (visited.length < MEMORIES.length) {
      return `${visited.length} of 3. The way home is down the street whenever you want it.`;
    }
    return 'The way home is down the street.';
  })();

  return (
    <div className="act-four">
      <div className="phaser-wrap">
        {/* width/height are the VIEWPORT — the street is four screens wide and
            StreetScene sets its own camera bounds. */}
        <PhaserGame
          scene={StreetScene}
          sceneKey="Street"
          width={VIEW_W}
          height={VIEW_H}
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

      {hint && <div className="a4-objective">{hint}</div>}

      <Inventory />

      <DialogueBox onDialogueEnd={handleDialogueEnd} onChoice={handleChoice} />
    </div>
  );
};

export default ActFour;
