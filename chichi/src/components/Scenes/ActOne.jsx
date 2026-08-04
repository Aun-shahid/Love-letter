/**
 * ActOne — "The Land of Love" (Chichi's bedroom, Strasbourg)
 *
 * Cosy, fall, spooky-cute. The calm before the painted world.
 *
 * Flow:
 *  1. Chichi wakes up. A door she did not paint is on her wall.
 *  2. Free exploration. Three keepsakes to find: tooth earrings (wardrobe),
 *     Jonas the spider (bedside table), a macaron (under the bed).
 *  3. The Bat won't let her leave without all three, and warns her:
 *     if anything over there is perfect, it's lying.
 *  4. Delice joins her. The door opens. Act 2.
 *
 * The world (movement, collision, depth, animation) is a Phaser scene —
 * see game/BedroomScene.js. This component owns story state and UI only.
 * Everything is interacted with by pressing E; nothing auto-triggers on
 * proximity, which is what previously trapped the player in a dialogue loop
 * whenever she stood next to the Bat.
 */

import React, { useEffect, useCallback, useState, useRef } from 'react';
import useGameStore from '../../store/useGameStore';
import PhaserGame from '../Game/PhaserGame';
import BedroomScene from '../../game/BedroomScene';
import UIButton from '../Game/UIButton';
import DialogueBox from '../Game/DialogueBox';
import Inventory from '../Game/Inventory';
import HealthBar from '../Game/HealthBar';
import { ROOM_W, ROOM_H } from '../../data/roomLayouts';
import { ACT1_DIALOGUES } from '../../data/dialogues';
import bedroomMusic from '../../assets/music/bedroom.mp3';
import './ActOne.css';

const ActOne = () => {
  const audioRef = useRef(null);

  const {
    flags,
    setFlag,
    collectibles,
    collectItem,
    hasAllCollectibles,
    startDialogue,
    isDialogueActive,
    nextAct,
  } = useGameStore();

  // Seeded from the store rather than always starting at 'opening'.
  // Interactions are gated on storyPhase !== 'opening', and 'opening' only
  // advances when the wake-up dialogue completes — so if that never runs
  // (already awake, or a restored session) the whole room goes dead.
  const [storyPhase, setStoryPhase] = useState(
    () => (useGameStore.getState().flags.hasWokenUp ? 'exploration' : 'opening'),
  );
  const [isMusicPlaying, setIsMusicPlaying] = useState(true);
  const [nearSpot, setNearSpot] = useState(null);

  const phaseRef = useRef(storyPhase);
  useEffect(() => { phaseRef.current = storyPhase; });

  /**
   * The choice she just made, in a ref rather than state.
   *
   * DialogueBox fires onDialogueEnd from a setTimeout that captured the
   * callback as it was WHEN THE CHOICE WAS CLICKED — i.e. before any state
   * update landed. Reading pendingChoice from state there always saw `null`,
   * so "Take it" fell through to the default branch and the keepsake was
   * silently never collected.
   */
  const pendingChoiceRef = useRef(null);

  /* ---------------------------------------------------------------- */
  /* Music                                                             */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (audioRef.current) return;

    const audio = new Audio(bedroomMusic);
    audio.loop = true;
    audio.volume = 0.3;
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
    if (flags.hasWokenUp || storyPhase !== 'opening') return;
    const t = setTimeout(() => {
      startDialogue([
        ...ACT1_DIALOGUES.opening.chichi.wakeUp,
        ...ACT1_DIALOGUES.opening.narrator.theBat,
      ]);
    }, 900);
    return () => clearTimeout(t);
  }, [flags.hasWokenUp, storyPhase, startDialogue]);

  /* ---------------------------------------------------------------- */
  /* Interactions (all via E)                                          */
  /* ---------------------------------------------------------------- */

  const busy = isDialogueActive || storyPhase === 'opening';

  const handleInteract = useCallback((id) => {
    if (busy) return;

    switch (id) {
      case 'bed':
        if (collectibles.macaron) return;
        startDialogue(ACT1_DIALOGUES.furnitureInteraction.bed.takeMacaron);
        setStoryPhase('takingMacaron');
        break;

      case 'wardrobe':
        if (collectibles.toothEarrings) return;
        startDialogue(ACT1_DIALOGUES.furnitureInteraction.wardrobe.takeEarrings);
        setStoryPhase('takingEarrings');
        break;

      case 'table':
        if (collectibles.jonaSpider) return;
        startDialogue(ACT1_DIALOGUES.furnitureInteraction.table.takeSpider);
        setStoryPhase('takingSpider');
        break;

      case 'delice':
        if (flags.hasTalkedToDelice) return;
        startDialogue([
          ...ACT1_DIALOGUES.catEncounter.chichi.meetDelice,
          ...ACT1_DIALOGUES.catEncounter.delice.introduction,
        ]);
        setStoryPhase('delicePetChoice');
        break;

      case 'bat':
        if (flags.isDoorUnlocked) return;
        if (hasAllCollectibles()) {
          startDialogue(ACT1_DIALOGUES.batEncounter.bat.allowExit);
          setStoryPhase('batAllowingExit');
        } else if (!flags.hasTalkedToBat) {
          startDialogue(ACT1_DIALOGUES.batEncounter.bat.blockDoor);
          setFlag('hasTalkedToBat', true);
          setStoryPhase('batBriefing');
        } else {
          startDialogue(ACT1_DIALOGUES.batEncounter.bat.stillMissing);
          setStoryPhase('exploration');
        }
        break;

      // One door. Before the Bat changes it, it's just hers.
      case 'door':
        if (flags.isDoorUnlocked) { nextAct(); return; }
        startDialogue(ACT1_DIALOGUES.paintedDoor.chichi.ownDoor);
        setStoryPhase('exploration');
        break;

      default:
        break;
    }
  }, [
    busy, collectibles, flags.hasTalkedToDelice, flags.isDoorUnlocked,
    flags.hasTalkedToBat, hasAllCollectibles, startDialogue, setFlag, nextAct,
  ]);

  /* ---------------------------------------------------------------- */
  /* Bridge to the Phaser scene                                        */
  /* ---------------------------------------------------------------- */

  const isFrozen = useCallback(
    () => useGameStore.getState().isDialogueActive || phaseRef.current === 'opening',
    [],
  );

  const getWorldState = useCallback(() => {
    const s = useGameStore.getState();
    return {
      taken: {
        bed: s.collectibles.macaron,
        wardrobe: s.collectibles.toothEarrings,
        table: s.collectibles.jonaSpider,
        delice: s.flags.hasTalkedToDelice,
        bat: s.flags.isDoorUnlocked,
      },
      batVisible: !s.flags.isDoorUnlocked,
      doorUnlocked: s.flags.isDoorUnlocked,
      // Read once, when the scene builds: stage the opening on the bed only
      // if she hasn't already woken up in this session.
      asleep: !s.flags.hasWokenUp,
    };
  }, []);

  /* ---------------------------------------------------------------- */
  /* Dialogue routing                                                  */
  /* ---------------------------------------------------------------- */

  const handleChoice = useCallback((choiceId) => { pendingChoiceRef.current = choiceId; }, []);

  const handleDialogueEnd = useCallback(() => {
    const phase = phaseRef.current;

    if (pendingChoiceRef.current) {
      const choice = pendingChoiceRef.current;
      pendingChoiceRef.current = null;

      if (choice === 'takeYes') {
        if (phase === 'takingEarrings') collectItem('toothEarrings');
        else if (phase === 'takingSpider') collectItem('jonaSpider');
        else if (phase === 'takingMacaron') collectItem('macaron');
        setStoryPhase('exploration');
        return;
      }
      if (choice === 'takeNo') { setStoryPhase('exploration'); return; }
      if (choice === 'petYes') {
        setFlag('hasTalkedToDelice', true);
        startDialogue(ACT1_DIALOGUES.catEncounter.delice.interaction.pet);
        setStoryPhase('delicePurring');
        return;
      }
      if (choice === 'petNo') {
        setFlag('hasTalkedToDelice', true);
        setStoryPhase('exploration');
        return;
      }
    }

    switch (phase) {
      case 'opening':
        // She stirs, sits up on the edge of the bed and stands. The scene
        // owns the choreography; we only say when.
        window.__scene?.wakeUp?.();
        setFlag('hasWokenUp', true);
        setStoryPhase('exploration');
        break;

      case 'batAllowingExit':
        startDialogue(ACT1_DIALOGUES.doorUnlocked.narrator.description);
        setStoryPhase('doorUnlocking');
        break;

      case 'doorUnlocking':
        setFlag('isDoorUnlocked', true);
        setStoryPhase('canProceed');
        break;

      default:
        setStoryPhase('exploration');
        break;
    }
  }, [collectItem, setFlag, startDialogue]);

  return (
    <div className="act-one">
      <UIButton
        type="classical"
        icon={isMusicPlaying ? '🔊' : '🔇'}
        onClick={toggleMusic}
        className="music-toggle-btn"
        title={isMusicPlaying ? 'Mute music' : 'Unmute music'}
      />

      <div className="phaser-wrap">
        <PhaserGame
          scene={BedroomScene}
          sceneKey="Bedroom"
          width={ROOM_W}
          height={ROOM_H}
          onInteract={handleInteract}
          onNearChange={setNearSpot}
          isFrozen={isFrozen}
          getWorldState={getWorldState}
        />
        <HealthBar />
      </div>

      {/* Prompt for whatever is in reach */}
      {nearSpot && !isDialogueActive && (
        <div className="interact-prompt-fixed">
          <kbd>E</kbd> {nearSpot.label}
        </div>
      )}

      {!isDialogueActive && flags.hasWokenUp && !flags.isDoorUnlocked && (
        <div className="game-hint">
          <kbd>WASD</kbd> move · <kbd>E</kbd> interact
        </div>
      )}

      {flags.isDoorUnlocked && !isDialogueActive && (
        <div className="game-hint proceed-hint">
          The door is open. Walk to it and press <kbd>E</kbd> →
        </div>
      )}

      <Inventory />

      <DialogueBox onDialogueEnd={handleDialogueEnd} onChoice={handleChoice} />
    </div>
  );
};

export default ActOne;
