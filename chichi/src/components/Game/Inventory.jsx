/**
 * Inventory — hidden until you press Tab.
 *
 * Minecraft-style: a centred slot grid that opens over the game and pauses
 * nothing. Empty slots show a faint silhouette of what's still missing, which
 * doubles as a hint about what to hunt for.
 *
 * Uses the same SVG art as the Act 2 puzzle (see ItemArt.jsx) so the earring
 * she picks up here is visibly the same earring she has to identify later.
 */

import React, { useEffect, useState, useCallback } from 'react';
import useGameStore from '../../store/useGameStore';
import { KEEPSAKES } from './ItemArt';
import './Inventory.css';

/** Slots beyond the three keepsakes, so it reads as a real inventory. */
const TOTAL_SLOTS = 9;

const Inventory = () => {
  const collectibles = useGameStore((s) => s.collectibles);
  const [open, setOpen] = useState(false);

  const have = KEEPSAKES.filter((k) => collectibles[k.key]).length;

  const onKey = useCallback((e) => {
    if (e.key !== 'Tab') return;
    // Tab would otherwise move focus to the browser chrome and steal input
    // from the game canvas.
    e.preventDefault();
    setOpen((o) => !o);
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onKey]);

  // Escape also closes, which is what everyone tries first.
  useEffect(() => {
    if (!open) return;
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  if (!open) {
    return (
      <div className="inv-hint" aria-hidden="true">
        <kbd>Tab</kbd> bag {have > 0 && <span className="inv-hint-count">{have}/3</span>}
      </div>
    );
  }

  const slots = Array.from({ length: TOTAL_SLOTS }, (_, i) => KEEPSAKES[i] || null);

  return (
    <div className="inv-overlay" onClick={() => setOpen(false)}>
      <div className="inv-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Bag">
        <div className="inv-head">
          <span className="inv-title">Bag</span>
          <span className="inv-count">{have}/{KEEPSAKES.length} keepsakes</span>
        </div>

        <div className="inv-grid">
          {slots.map((item, i) => {
            if (!item) return <div key={i} className="inv-slot blank" />;
            const got = !!collectibles[item.key];
            const { name, note, Art } = item;
            return (
              <div key={i} className={`inv-slot ${got ? 'got' : 'empty'}`} title={got ? name : 'Not found yet'}>
                <Art flawed className="inv-svg" />
                {got && <span className="inv-tip">{name}<em>{note}</em></span>}
              </div>
            );
          })}
        </div>

        <p className="inv-foot">
          {have < KEEPSAKES.length
            ? 'The Bat won’t let you leave without all three.'
            : 'You have everything. Go and find him.'}
          <span className="inv-close"><kbd>Tab</kbd> to close</span>
        </p>
      </div>
    </div>
  );
};

export default Inventory;
