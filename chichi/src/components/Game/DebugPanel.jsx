/**
 * DebugPanel — jump anywhere in the game without replaying it.
 *
 * Toggle with the backtick key (`). Dev builds only; Vite strips it from
 * production because the whole component is behind `import.meta.env.DEV`.
 *
 * Everything here writes straight to the zustand store, which is why Act 2's
 * phase was hoisted out of local component state — a panel outside the scene
 * tree can't reach a `useState` inside it.
 *
 * Add new acts to ACTS and new beats to PHASES as they're built.
 */

import React, { useEffect, useState } from 'react';
import useGameStore from '../../store/useGameStore';

// Dynamic so the stylesheet is dead-code-eliminated too. A static import gets
// merged into the main CSS bundle even when the component itself is stripped.
if (import.meta.env.DEV) import('./DebugPanel.css');

const ACTS = [
  { n: 1, label: 'Bedroom' },
  { n: 2, label: 'Mirror Room' },
  { n: 3, label: 'Corridor of Days' },
  { n: 4, label: 'Indonesia' },
  { n: 6, label: 'The Code' },
  { n: 7, label: 'The Town' },
];

/** Named beats within an act, so you can land on the bit you're working on. */
const PHASES = {
  2: [
    ['arrival', 'arrival'],
    ['explore', 'explore'],
    ['mirrorTurning', 'she turns'],
    ['offer', 'the offer'],
    ['offered', 'lie-down open'],
    ['nienie', 'he bursts in'],
    ['why', 'every universe'],
    ['door', 'the door'],
    ['doorOpen', 'door open'],
    ['lieDown', 'she lies down'],
  ],
  4: [
    ['arrival', 'arrival'],
    ['mimi', 'meet Mimi'],
    ['memory', 'a memory'],
    ['truth', 'the candour beat'],
    ['mirror', 'she arrives wrong'],
    ['refusal', 'the refusal'],
  ],
  3: [
    ['arrival', 'arrival'],
    ['tell', 'the tell'],
    ['exploring', 'explore'],
    ['copy', 'a copied day'],
    ['real', 'a real day'],
    ['exit', 'the way out'],
  ],
  6: [
    ['arrival', 'arrival'],
    ['greeting', 'the instructor'],
    ['whip', 'the whip'],
    ['test', 'sit the code'],
    ['passed', 'favorable'],
    ['debrief', 'tell him'],
    ['car', 'out to the car'],
  ],
  7: [
    ['start', 'the car'],
    ['town1', 'a town'],
    ['town2', 'another one'],
    ['town3', 'wait.'],
    ['crash', 'the camper'],
  ],
};

const DebugPanel = () => {
  const [open, setOpen] = useState(false);
  const s = useGameStore();

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '`' || e.key === '~') {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!open) {
    return <button className="dbg-tab" onClick={() => setOpen(true)} title="Debug (`)">⌘</button>;
  }

  const store = () => useGameStore.getState();

  const goToAct = (n) => {
    const st = store();
    st.endDialogue();
    st.debugSkipToAct(n);
    st.startGame();
  };

  /**
   * Beat jumps go through the act, not the store. Setting `act2Phase` alone
   * leaves the scene behind — no shadow placed, no lights raised. The act
   * publishes a handler that does the whole beat.
   */
  const setPhase = (p) => {
    const jump = {
      2: window.__act2, 3: window.__act3, 4: window.__act4,
      6: window.__act6, 7: window.__act7,
    }[s.currentAct];
    if (typeof jump === 'function') jump(p);
    else { store().endDialogue(); store().setAct2Phase(p); }
  };

  const giveAll = () => {
    const st = store();
    st.collectItem('toothEarrings');
    st.collectItem('jonaSpider');
    st.collectItem('macaron');
  };

  const clearItems = () => {
    useGameStore.setState({
      collectibles: { toothEarrings: false, jonaSpider: false, macaron: false },
    });
  };

  const kept = Object.entries(s.collectibles).filter(([, v]) => v).map(([k]) => k);

  return (
    // preventDefault on mousedown keeps focus on the document, so WASD and
    // Space still reach the game instead of re-triggering the last button.
    <div className="dbg" onMouseDown={(e) => e.preventDefault()}>
      <div className="dbg-head">
        <span>DEBUG</span>
        <button onClick={() => setOpen(false)} title="Close (`)">×</button>
      </div>

      <div className="dbg-group">
        <label>Act</label>
        <div className="dbg-row">
          {ACTS.map((a) => (
            <button
              key={a.n}
              className={s.currentAct === a.n ? 'on' : ''}
              onClick={() => goToAct(a.n)}
              title={a.label}
            >
              {a.n}
            </button>
          ))}
        </div>
        <span className="dbg-note">{ACTS.find((a) => a.n === s.currentAct)?.label}</span>
      </div>

      {PHASES[s.currentAct] && (
        <div className="dbg-group">
          <label>Beat</label>
          <div className="dbg-row wrap">
            {PHASES[s.currentAct].map(([id, label]) => (
              <button
                key={id}
                className={s.act2Phase === id ? 'on' : ''}
                onClick={() => setPhase(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="dbg-note">now: {s.act2Phase}</span>
        </div>
      )}

      <div className="dbg-group">
        <label>Keepsakes</label>
        <div className="dbg-row">
          <button onClick={giveAll}>give all</button>
          <button onClick={clearItems}>clear</button>
        </div>
        <span className="dbg-note">{kept.length ? kept.join(', ') : 'none'}</span>
      </div>

      <div className="dbg-group">
        <label>Health</label>
        <div className="dbg-row wrap">
          {/* 0 i-frames, or rapid clicks get swallowed by the hit cooldown. */}
          <button onClick={() => store().damage(1, 0)}>-½</button>
          <button onClick={() => store().damage(2, 0)}>-1</button>
          <button onClick={() => store().heal(1)}>+½</button>
          <button onClick={() => store().restoreHealth()}>full</button>
          <button onClick={() => store().damage(99, 0)}>kill</button>
        </div>
        <div className="dbg-row">
          <button onClick={() => store().setMaxHearts(Math.ceil(s.maxHealth / 2) - 1)}>− heart</button>
          <button onClick={() => store().setMaxHearts(Math.ceil(s.maxHealth / 2) + 1)}>+ heart</button>
        </div>
        <span className="dbg-note">
          {s.health / 2} / {s.maxHealth / 2} hearts{s.isDown ? ' — down' : ''}
        </span>
      </div>

      <div className="dbg-group">
        <label>Act 1 flags</label>
        <div className="dbg-row wrap">
          <button
            className={s.flags.hasWokenUp ? 'on' : ''}
            onClick={() => s.setFlag('hasWokenUp', !s.flags.hasWokenUp)}
          >
            awake
          </button>
          <button
            className={s.flags.hasTalkedToBat ? 'on' : ''}
            onClick={() => s.setFlag('hasTalkedToBat', !s.flags.hasTalkedToBat)}
          >
            met bat
          </button>
          <button
            className={s.flags.isDoorUnlocked ? 'on' : ''}
            onClick={() => s.setFlag('isDoorUnlocked', !s.flags.isDoorUnlocked)}
          >
            door
          </button>
          <button
            className={s.flags.hasTalkedToDelice ? 'on' : ''}
            onClick={() => s.setFlag('hasTalkedToDelice', !s.flags.hasTalkedToDelice)}
          >
            delice
          </button>
        </div>
      </div>

      <div className="dbg-group">
        <label>Utility</label>
        <div className="dbg-row wrap">
          <button onClick={() => store().endDialogue()}>skip dialogue</button>
          <button onClick={() => { store().resetGame(); store().startGame(); }}>restart</button>
          <button onClick={() => useGameStore.setState({ gameStarted: false })}>title</button>
        </div>
      </div>

      <div className="dbg-state">
        dialogue {s.isDialogueActive ? `${s.currentDialogueIndex + 1}/${s.dialogueQueue.length}` : 'off'}
      </div>
    </div>
  );
};

export default DebugPanel;
