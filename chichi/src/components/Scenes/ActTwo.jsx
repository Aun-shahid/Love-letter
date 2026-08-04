/**
 * ActTwo — Chapter 2: The Mirror Room.
 *
 * Plays script.md §2.1–2.6. That file is the source of truth; the lines live
 * in data/chapter2.js and the world lives in game/DarkRoomScene.js. This
 * component is only the state machine between them.
 *
 * THE SHAPE
 *   Her room, reversed. Three tells give it away — the mug ring on the wrong
 *   side, the street outside read backwards, and a mirror in which everything
 *   is finally the right way round, because she is standing inside one.
 *
 *   Then Mirror Chichi, who is warm and funny and has the same nightmare, and
 *   who offers to take it. All Chichi has to do is lie down.
 *
 *   Then Mirror Nienie, who belongs to Mirror Chichi, who cannot leave, and
 *   who helps her anyway.
 *
 * THE LOSING MOVE STAYS OPEN. Once the offer is made, "Lie down" is available
 * for the rest of the act with no timer and no confirmation. It has to keep
 * feeling like a rest.
 *
 * The earlier draft — the stalker, the dread meter, the ghosts — is kept at
 * ActTwo.old.jsx.bak and dialogues.laterDraft, for chapters 3-5.
 */

import React, { useEffect, useCallback, useState, useRef } from 'react';
import useGameStore from '../../store/useGameStore';
import PhaserGame from '../Game/PhaserGame';
import DarkRoomScene from '../../game/DarkRoomScene';
import DialogueBox from '../Game/DialogueBox';
import Inventory from '../Game/Inventory';
import HealthBar from '../Game/HealthBar';
import UIButton from '../Game/UIButton';
import { ROOM_W, ROOM_H } from '../../data/roomLayouts';
import { ACT2_DIALOGUES } from '../../data/dialogues';
import './ActTwo.css';

/**
 * The three that matter. Examining all of them brings her out — the flavour
 * beats (the bed) don't count toward it.
 */
const TELLS = ['desk', 'window', 'mirror'];

const ActTwo = () => {
  const {
    startDialogue, isDialogueActive, nextAct,
    // Phase lives in the store, not local state, so the debug panel can jump
    // straight to any beat without replaying the act.
    act2Phase: phase, setAct2Phase: setPhase,
  } = useGameStore();

  const [examined, setExamined] = useState([]);
  const [nearSpot, setNearSpot] = useState(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(true);
  const audioRef = useRef(null);

  const phaseRef = useRef(phase);
  useEffect(() => { phaseRef.current = phase; });

  // See ActOne: DialogueBox defers onDialogueEnd, so a choice must survive in
  // a ref rather than state or it reads back as null.
  const pendingChoiceRef = useRef(null);

  /** The live Phaser scene, so story beats can drive its visuals. */
  const scene = () => (typeof window !== 'undefined' ? window.__scene : null);

  /* ---------------------------------------------------------------- */
  /* Atmosphere                                                        */
  /* ---------------------------------------------------------------- */

  /**
   * The mirror room's drone. Quieter than Act 1's music (0.22 vs 0.30) —
   * it's meant to sit under the scene rather than be listened to.
   *
   * Served from /public rather than imported: it's 14MB, and bundling it
   * would push it through the build for no benefit.
   */
  useEffect(() => {
    if (audioRef.current) return;

    const audio = new Audio('/audio/mirror-atmosphere.ogg');
    audio.loop = true;
    audio.volume = 0.22;
    audioRef.current = audio;

    let cleanupClick = null;
    audio.play().catch(() => {
      // Autoplay blocked until the user interacts — retry on first click.
      const enable = () => {
        audio.play().catch(() => {});
        document.removeEventListener('click', enable);
      };
      document.addEventListener('click', enable);
      cleanupClick = () => document.removeEventListener('click', enable);
    });

    return () => {
      audio.pause();
      audio.currentTime = 0;
      if (cleanupClick) cleanupClick();
    };
  }, []);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isMusicPlaying) audio.pause();
    else audio.play().catch(() => {});
    setIsMusicPlaying((p) => !p);
  }, [isMusicPlaying]);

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

  /** Beats where the script says control is locked. */
  const LOCKED = ['arrival', 'mirrorTurning', 'mirrorDream', 'nienieInterrupt'];

  const isFrozen = useCallback(
    () => useGameStore.getState().isDialogueActive || LOCKED.includes(phaseRef.current),
    [],
  );

  /** Phases in which Mirror Chichi is standing in the room. */
  const SHE_IS_HERE = [
    'mirrorTurning', 'mirrorDream', 'offered',
    'nienieInterrupt', 'nienieTaking',
  ];

  const getWorldState = useCallback(() => {
    const p = phaseRef.current;
    return {
      mirrorChichiVisible: SHE_IS_HERE.includes(p),
      // Once the offer is made it is never withdrawn. See script.md §2.3.
      offerOpen: p !== 'arrival' && p !== 'explore'
        && !['mirrorTurning', 'mirrorDream'].includes(p)
        && p !== 'ended',
      canExamine: p === 'explore',
      exitOpen: p === 'doorOpen',
    };
  }, []);

  /* ---------------------------------------------------------------- */
  /* Interaction                                                       */
  /* ---------------------------------------------------------------- */

  const handleInteract = useCallback((id) => {
    if (isDialogueActive) return;
    const p = phaseRef.current;

    if (id === 'exit') { nextAct(); return; }

    // The losing move. Available from the offer onward, forever.
    if (id === 'lieDown') {
      // Not while he's mid-sentence about it — that beat interrupts itself.
      if (p === 'offered') {
        scene()?.nienieArrives();
        setPhase('nienieInterrupt');
        startDialogue(ACT2_DIALOGUES.nienieArrives.interrupt);
        return;
      }
      startDialogue(ACT2_DIALOGUES.lieDown);
      setPhase('takenTheOffer');
      return;
    }

    if (id === 'mirrorChichi') {
      if (p === 'offered') { startDialogue(ACT2_DIALOGUES.theOffer); return; }
      return;
    }

    if (id.startsWith('ex_')) {
      const which = id.slice(3);
      if (examined.includes(which)) return;
      const next = [...examined, which];
      setExamined(next);
      startDialogue(ACT2_DIALOGUES.examine[which]);
      setPhase(`examined:${next.filter((e) => TELLS.includes(e)).length}`);
    }
  }, [isDialogueActive, nextAct, examined, startDialogue, setPhase]);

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
      pendingChoiceRef.current = null;
      // No branching choices in this act — she acts, she doesn't pick.
    }

    if (p === 'arrival') { setPhase('explore'); return; }

    if (p.startsWith('examined:')) {
      const tells = Number(p.split(':')[1]);
      if (tells >= TELLS.length) {
        // All three. She turns around.
        sc?.revealMirrorChichi();
        setPhase('mirrorTurning');
        setTimeout(() => startDialogue(ACT2_DIALOGUES.mirrorChichi.turning), 900);
      } else {
        setPhase('explore');
      }
      return;
    }

    if (p === 'mirrorTurning') {
      sc?.nameMirrorChichi();
      startDialogue(ACT2_DIALOGUES.mirrorChichi.theDream);
      setPhase('mirrorDream');
      return;
    }
    if (p === 'mirrorDream') {
      startDialogue(ACT2_DIALOGUES.theOffer);
      setPhase('offering');
      return;
    }
    // Offer delivered. Control returns, and "Lie down" is now on the bed.
    if (p === 'offering') { setPhase('offered'); return; }

    if (p === 'nienieInterrupt') {
      sc?.mirrorChichiAdvances();
      startDialogue(ACT2_DIALOGUES.nienieArrives.whatSheIsTaking);
      setPhase('nienieTaking');
      return;
    }
    if (p === 'nienieTaking') {
      startDialogue(ACT2_DIALOGUES.whyHelping.theQuestion);
      setPhase('whyQuestion');
      return;
    }
    if (p === 'whyQuestion') {
      startDialogue(ACT2_DIALOGUES.whyHelping.theAnswer);
      setPhase('whyAnswer');
      return;
    }
    if (p === 'whyAnswer') {
      startDialogue(ACT2_DIALOGUES.whyHelping.theSelfishHalf);
      setPhase('whySelfish');
      return;
    }
    if (p === 'whySelfish') {
      sc?.openExitDoor();
      startDialogue(ACT2_DIALOGUES.theDoor.reveal);
      setPhase('doorReveal');
      return;
    }
    if (p === 'doorReveal') {
      startDialogue(ACT2_DIALOGUES.theDoor.goodbye);
      setPhase('doorGoodbye');
      return;
    }
    if (p === 'doorGoodbye') { setPhase('doorOpen'); return; }

    // She took the offer. The act ends here rather than continuing.
    if (p === 'takenTheOffer') { setPhase('ended'); return; }

    if (p !== 'ended') setPhase('explore');
  }, [startDialogue, setPhase]);

  /* ---------------------------------------------------------------- */
  /* Debug jumps                                                       */
  /* ---------------------------------------------------------------- */

  /**
   * Land on a beat with the world already set up for it.
   *
   * The debug panel can't do this itself: setting `act2Phase` alone flips a
   * string and leaves her unrevealed and the lights off. Each beat needs its
   * scene calls and its dialogue, and that knowledge lives here.
   */
  useEffect(() => {
    if (!import.meta.env.DEV) return;

    window.__act2 = (target) => {
      const sc = scene();
      useGameStore.getState().endDialogue();
      pendingChoiceRef.current = null;

      const withHer = () => { sc?.revealMirrorChichi(); sc?.nameMirrorChichi(); };
      const withBoth = () => { withHer(); sc?.nienieArrives(); };

      switch (target) {
        case 'arrival':
          setExamined([]);
          setPhase('arrival');            // the opening effect picks it up
          break;
        case 'explore':
          setPhase('explore');
          break;
        case 'mirrorTurning':
          setExamined([...TELLS]);
          sc?.revealMirrorChichi();
          setPhase('mirrorTurning');
          startDialogue(ACT2_DIALOGUES.mirrorChichi.turning);
          break;
        case 'offer':
          setExamined([...TELLS]); withHer();
          setPhase('offering');
          startDialogue(ACT2_DIALOGUES.theOffer);
          break;
        case 'offered':
          setExamined([...TELLS]); withHer();
          setPhase('offered');
          break;
        case 'nienie':
          setExamined([...TELLS]); withBoth();
          setPhase('nienieInterrupt');
          startDialogue(ACT2_DIALOGUES.nienieArrives.interrupt);
          break;
        case 'why':
          setExamined([...TELLS]); withBoth();
          setPhase('whyAnswer');
          startDialogue(ACT2_DIALOGUES.whyHelping.theAnswer);
          break;
        case 'door':
          setExamined([...TELLS]); withBoth();
          sc?.openExitDoor();
          setPhase('doorReveal');
          startDialogue(ACT2_DIALOGUES.theDoor.reveal);
          break;
        case 'doorOpen':
          setExamined([...TELLS]); withBoth();
          sc?.openExitDoor();
          setPhase('doorOpen');
          break;
        case 'lieDown':
          setExamined([...TELLS]); withHer();
          setPhase('takenTheOffer');
          startDialogue(ACT2_DIALOGUES.lieDown);
          break;
        default:
          setPhase(target);
      }
    };

    return () => { delete window.__act2; };
  }, [startDialogue, setPhase]);

  /* ---------------------------------------------------------------- */

  const hint = (() => {
    if (isDialogueActive) return null;
    if (phase === 'doorOpen') return 'He is holding the door open for you.';
    if (phase === 'ended') return null;
    if (phase === 'explore') {
      const found = examined.filter((e) => TELLS.includes(e)).length;
      return found === 0
        ? 'Look around. Everything is here, and everything is the wrong way round.'
        : `Something is off about this room. (${found}/${TELLS.length})`;
    }
    if (phase === 'offered') return 'She says all you have to do is lie down.';
    return null;
  })();

  return (
    <div className="act-two">
      <UIButton
        type="classical"
        icon={isMusicPlaying ? '🔊' : '🔇'}
        onClick={toggleMusic}
        className="music-toggle-btn"
        title={isMusicPlaying ? 'Mute' : 'Unmute'}
      />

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
        <HealthBar />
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
