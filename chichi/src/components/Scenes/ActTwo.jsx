/**
 * ActTwo — Chapter 2: The Dark Room.
 *
 * Her bedroom, unlit and broken. Exploring it draws a shadow out three times;
 * each time it gets a little further into its warning before something cuts it
 * off. On the third attempt he arrives, the lights come up, and he is kind to
 * her — and then he offers her a door.
 *
 * She follows willingly. The player has to press the button. That is the whole
 * design: the trap is not a cage, it's an invitation, and she accepts it.
 *
 * The world (movement, collision, darkness) is game/DarkRoomScene.js; this
 * component owns story state and UI only.
 *
 * The previous version of this file — the stalker, the dread meter, the ghosts
 * and the "find the broken one" puzzles — is kept at ActTwo.old.jsx.bak and
 * its script at dialogues.laterDraft, for chapters 3-5.
 */

import React, { useEffect, useCallback, useState, useRef } from 'react';
import useGameStore from '../../store/useGameStore';
import PhaserGame from '../Game/PhaserGame';
import DarkRoomScene from '../../game/DarkRoomScene';
import DialogueBox from '../Game/DialogueBox';
import Inventory from '../Game/Inventory';
import { ROOM_W, ROOM_H } from '../../data/roomLayouts';
import { ACT2_DIALOGUES } from '../../data/dialogues';
import './ActTwo.css';

/** Examining this many things coaxes the shadow back out. */
const SHADOW_TRIGGERS = [1, 2, 3];

const ActTwo = () => {
  const { startDialogue, isDialogueActive, nextAct } = useGameStore();

  const [phase, setPhase] = useState('arrival');
  const [examined, setExamined] = useState([]);
  const [shadowStage, setShadowStage] = useState(0);   // warnings delivered
  const [shadowVisible, setShadowVisible] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [nearSpot, setNearSpot] = useState(null);

  const phaseRef = useRef(phase);
  useEffect(() => { phaseRef.current = phase; });

  // See ActOne: DialogueBox defers onDialogueEnd, so the choice must survive
  // in a ref rather than state or it reads back as null.
  const pendingChoiceRef = useRef(null);

  /* ---------------------------------------------------------------- */
  /* Opening                                                           */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (phase !== 'arrival') return;
    const t = setTimeout(() => {
      startDialogue([
        ...ACT2_DIALOGUES.arrival.narrator,
        ...ACT2_DIALOGUES.arrival.chichi,
      ]);
    }, 800);
    return () => clearTimeout(t);
  }, [phase, startDialogue]);

  /* ---------------------------------------------------------------- */
  /* Bridge to the scene                                               */
  /* ---------------------------------------------------------------- */

  const isFrozen = useCallback(
    () => useGameStore.getState().isDialogueActive || phaseRef.current === 'arrival',
    [],
  );

  const getWorldState = useCallback(() => ({
    shadowVisible,
    exitOpen,
    canExamine: phaseRef.current === 'explore',
  }), [shadowVisible, exitOpen]);

  /** The live Phaser scene, so story beats can drive its visuals. */
  const scene = () => (typeof window !== 'undefined' ? window.__scene : null);

  /* ---------------------------------------------------------------- */
  /* Interaction                                                       */
  /* ---------------------------------------------------------------- */

  const handleInteract = useCallback((id) => {
    if (isDialogueActive) return;

    if (id === 'exit') {
      if (exitOpen) nextAct();
      return;
    }

    if (id === 'shadow') {
      const key = ['first', 'second', 'third'][Math.min(shadowStage, 2)];
      startDialogue(ACT2_DIALOGUES.shadow[key]);
      setPhase(`shadow:${shadowStage}`);
      return;
    }

    if (id.startsWith('ex_')) {
      const which = id.slice(3);
      if (examined.includes(which)) return;
      const next = [...examined, which];
      setExamined(next);
      startDialogue(ACT2_DIALOGUES.examine[which]);
      setPhase(`examined:${next.length}`);
    }
  }, [isDialogueActive, exitOpen, nextAct, shadowStage, examined, startDialogue]);

  /* ---------------------------------------------------------------- */
  /* Story routing                                                     */
  /* ---------------------------------------------------------------- */

  const handleChoice = useCallback((choiceId) => {
    pendingChoiceRef.current = choiceId;
  }, []);

  const handleDialogueEnd = useCallback(() => {
    const p = phaseRef.current;
    const sc = scene();

    if (pendingChoiceRef.current) {
      const choice = pendingChoiceRef.current;
      pendingChoiceRef.current = null;

      if (choice === 'follow') {
        startDialogue(ACT2_DIALOGUES.rescuer.follow);
        setPhase('following');
        return;
      }
      // She hesitates. He is frictionlessly patient — then asks again.
      startDialogue(ACT2_DIALOGUES.rescuer.hesitate);
      setPhase('hesitated');
      return;
    }

    if (p === 'arrival') { setPhase('explore'); return; }

    if (p.startsWith('examined:')) {
      const count = Number(p.split(':')[1]);
      if (SHADOW_TRIGGERS.includes(count) && shadowStage < 3) {
        sc?.showShadowAt(shadowStage);
        setShadowVisible(true);
      }
      setPhase('explore');
      return;
    }

    if (p.startsWith('shadow:')) {
      const stage = Number(p.split(':')[1]);
      sc?.hideShadow();
      setShadowVisible(false);
      const nextStage = stage + 1;
      setShadowStage(nextStage);

      if (nextStage >= 3) {
        // The third warning was interrupted — because he had arrived.
        sc?.revealRescuer();
        setPhase('rescuer');
        setTimeout(() => startDialogue(ACT2_DIALOGUES.rescuer.arrival), 900);
      } else {
        setPhase('explore');
      }
      return;
    }

    if (p === 'rescuer') {
      startDialogue(ACT2_DIALOGUES.rescuer.theWarning);
      setPhase('rescuerWarning');
      return;
    }
    if (p === 'rescuerWarning') {
      startDialogue(ACT2_DIALOGUES.rescuer.theQuestion);
      setPhase('rescuerQuestion');
      return;
    }
    if (p === 'rescuerQuestion' || p === 'hesitated') {
      startDialogue(ACT2_DIALOGUES.rescuer.theDoor);
      setPhase('rescuerOffer');
      return;
    }
    if (p === 'rescuerOffer') {
      // Offer closed with no answer recorded — ask again rather than stranding
      // her in a dark room with no dialogue and nowhere to go.
      startDialogue(ACT2_DIALOGUES.rescuer.theDoor);
      return;
    }

    if (p === 'following') {
      sc?.openExitDoor();
      setExitOpen(true);
      setPhase('explore');
      return;
    }

    setPhase('explore');
  }, [startDialogue, shadowStage]);

  /* ---------------------------------------------------------------- */

  const hint = (() => {
    if (isDialogueActive) return null;
    if (exitOpen) return 'He is holding the door open for you.';
    if (phase === 'explore' && shadowVisible) return 'Something is standing against the wall.';
    if (phase === 'explore') return 'Look around. Nothing in here is quite right.';
    return null;
  })();

  return (
    <div className="act-two">
      <div className="phaser-wrap">
        <PhaserGame
          scene={DarkRoomScene}
          sceneKey="DarkRoom"
          width={ROOM_W}
          height={ROOM_H}
          onInteract={handleInteract}
          onNearChange={setNearSpot}
          isFrozen={isFrozen}
          getWorldState={getWorldState}
        />
      </div>

      {nearSpot && !isDialogueActive && (
        <div className="interact-prompt-fixed">
          <kbd>E</kbd> {nearSpot.label}
        </div>
      )}

      {hint && <div className="a2-objective">{hint}</div>}

      <Inventory />

      <DialogueBox onDialogueEnd={handleDialogueEnd} onChoice={handleChoice} />
    </div>
  );
};

export default ActTwo;
