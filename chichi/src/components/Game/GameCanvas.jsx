/**
 * GameCanvas Component - Main Game Container
 *
 * Acts as the main wrapper for all game scenes.
 * Handles act transitions and provides the game viewport.
 */

import React from 'react';
import useGameStore from '../../store/useGameStore';
import ActOne from '../Scenes/ActOne';
import ActTwo from '../Scenes/ActTwo';
import ActThree from '../Scenes/ActThree';
import ActFour from '../Scenes/ActFour';
import ActSix from '../Scenes/ActSix';
import ActSeven from '../Scenes/ActSeven';
import DebugPanel from './DebugPanel';
import { CONFIG } from '../../data/config';
import './GameCanvas.css';

/** Honest placeholder for the acts that don't exist yet. */
const NotBuilt = ({ act }) => {
  const setAct = useGameStore((s) => s.debugSkipToAct);
  // 8 begins on the far side of the camper — see ActSeven. She wakes up in
  // a room; what room, and what is waiting in it, is still the user's call,
  // so the placeholder names the moment rather than guessing at the place.
  const titles = {
    5: 'His City', 8: 'She Wakes Up in a Room',
    9: 'The Mirror Room, again', 10: 'Morning',
  };
  return (
    <div className="act-not-built">
      <p className="anb-act">Act {act}</p>
      <h2 className="anb-title">{titles[act] || 'Unwritten'}</h2>
      <p className="anb-note">Not built yet.</p>
      <button className="anb-back" onClick={() => setAct(1)}>Back to Act 1</button>
    </div>
  );
};

const GameCanvas = () => {
  const { currentAct, gameStarted, startGame, runId } = useGameStore();

  // Keyed on runId so a reset or a debug jump remounts the act and rebuilds
  // its Phaser scene from the new state, instead of reusing a scene that was
  // built for the old one.
  const renderCurrentAct = () => {
    switch (currentAct) {
      case 1:
        return <ActOne key={runId} />;
      case 2:
        return <ActTwo key={runId} />;
      case 3:
        return <ActThree key={runId} />;
      case 4:
        return <ActFour key={runId} />;
      case 6:
        return <ActSix key={runId} />;
      case 7:
        return <ActSeven key={runId} />;
      default:
        // Acts 5 and 7-10 are not built. This used to fall through to ActOne,
        // which meant jumping to an unbuilt act silently dropped you in the
        // bedroom with no indication anything was wrong — and Act 1 then looked
        // broken, because its flags were set for somewhere else entirely.
        return <NotBuilt act={currentAct} key={runId} />;
    }
  };

  // Title screen. The key art is the inciting image of the game — her room at
  // night, and a door that pours warm light where no door should be — so the
  // screen gets out of its way rather than decorating over it.
  const titleScreen = (
    <div className="title-screen">
      <div className="title-art" />
      <div className="title-scrim" />

      {/* Dust drifting through the light from the doorway */}
      <div className="title-motes" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="mote"
            style={{
              '--x': `${8 + (i * 6.4) % 84}%`,
              '--delay': `${(i * 1.7) % 12}s`,
              '--dur': `${11 + (i % 5) * 3}s`,
              '--size': `${1 + (i % 3)}px`,
            }}
          />
        ))}
      </div>

      <div className="title-content">
        <p className="title-eyebrow">{CONFIG.occasionSub}</p>
        <h1 className="title-name">Protocol<span className="title-colon">:</span> Reunion</h1>
        <button className="title-start" onClick={startGame}>
          <span>Begin</span>
        </button>

        <p className="title-dedication">
          for {CONFIG.her}, with all my love — {CONFIG.him}
        </p>
      </div>
    </div>
  );

  // The debug panel is the FIRST child of this fragment in every state, on
  // purpose. Rendered inside the branches instead, React would see it at a
  // different tree position each time and remount it — losing whether it was
  // open the moment you jumped acts, which is exactly when you need it.
  // Dev-only; Vite strips the whole subtree from production builds.
  return (
    <>
      {import.meta.env.DEV && <DebugPanel />}
      {gameStarted
        ? <div className="game-canvas">{renderCurrentAct()}</div>
        : titleScreen}
    </>
  );
};

export default GameCanvas;
