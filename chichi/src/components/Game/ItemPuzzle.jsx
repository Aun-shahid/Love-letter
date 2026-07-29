/**
 * ItemPuzzle — "Find the broken one."
 *
 * The Other One copies flawlessly, but he cannot paint a FLAW; he thinks
 * flaws are mistakes and corrects them. So every real object is the damaged
 * one, and every perfect one is his.
 *
 * Items are drawn as inline SVG (not emoji) so the flaw is precise and
 * genuinely findable: a chip out of the tooth, a missing leg, a crack.
 */

import React, { useMemo, useState, useCallback } from 'react';
import { ToothEarring, Spider, Macaron } from './ItemArt';
import './ItemPuzzle.css';

/* ------------------------------------------------------------------ */
/* Puzzle definitions                                                  */
/* ------------------------------------------------------------------ */

const PUZZLES = {
  earrings: {
    title: 'Four pairs of tooth earrings',
    prompt: 'Three of these are his. One of them is yours.',
    Art: ToothEarring,
    count: 4,
    flawHint: 'Yours was chipped. It has been chipped since the night you got them.',
  },
  spider: {
    title: 'Jonas, and Jonas, and Jonas',
    prompt: 'Only one of them has been your friend for two years.',
    Art: Spider,
    count: 5,
    flawHint: 'Jonas has seven legs. He has had seven legs for two years and he is fine about it.',
  },
  macaron: {
    title: 'A tower of macarons',
    prompt: 'Every one a perfect little moon. Except one.',
    Art: Macaron,
    count: 6,
    flawHint: 'Yours was cracked right down the middle.',
  },
};

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

/**
 * @param {string}   puzzleId  - 'earrings' | 'spider' | 'macaron'
 * @param {boolean}  knowsRule - has she met the ghosts? unlocks the hint button
 * @param {function} onSolved  - called when she picks the flawed original
 * @param {function} onWrong   - called on each wrong pick (raises dread)
 * @param {function} onClose   - back out without solving
 */
const ItemPuzzle = ({ puzzleId, knowsRule, onSolved, onWrong, onClose }) => {
  const puzzle = PUZZLES[puzzleId];

  // Randomise which slot holds the real one, once per mount, so the answer
  // isn't muscle-memory on a replay.
  const answerIndex = useMemo(
    () => Math.floor(Math.random() * (puzzle?.count ?? 1)),
    [puzzle],
  );

  const [dissolved, setDissolved] = useState(() => new Set());
  const [solved, setSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [shakeIndex, setShakeIndex] = useState(null);

  const handlePick = useCallback((index) => {
    if (solved || dissolved.has(index)) return;

    if (index === answerIndex) {
      setSolved(true);
      // Let the success animation land before handing control back.
      setTimeout(() => onSolved?.(), 900);
      return;
    }

    setShakeIndex(index);
    setTimeout(() => setShakeIndex(null), 400);
    setDissolved((prev) => new Set(prev).add(index));
    onWrong?.();
  }, [solved, dissolved, answerIndex, onSolved, onWrong]);

  if (!puzzle) return null;

  const { title, prompt, Art, count, flawHint } = puzzle;

  return (
    <div className="pz-overlay" role="dialog" aria-label={title}>
      <div className={`pz-panel ${solved ? 'solved' : ''}`}>
        <h2 className="pz-title">{title}</h2>
        <p className="pz-prompt">{solved ? 'That one. That one is yours.' : prompt}</p>

        <div className="pz-grid" data-count={count}>
          {Array.from({ length: count }).map((_, i) => {
            const isAnswer = i === answerIndex;
            const isGone = dissolved.has(i);
            return (
              <button
                key={i}
                type="button"
                className={[
                  'pz-item',
                  isGone ? 'gone' : '',
                  shakeIndex === i ? 'shake' : '',
                  solved && isAnswer ? 'chosen' : '',
                  solved && !isAnswer ? 'faded' : '',
                ].join(' ')}
                onClick={() => handlePick(i)}
                disabled={isGone || solved}
                aria-label={`Option ${i + 1}`}
              >
                <Art flawed={isAnswer} />
                {isGone && <span className="pz-petals" aria-hidden="true">🌸</span>}
              </button>
            );
          })}
        </div>

        {!solved && (
          <div className="pz-footer">
            {knowsRule ? (
              <button
                type="button"
                className="pz-hint-btn"
                onClick={() => setShowHint((s) => !s)}
              >
                {showHint ? 'Hide hint' : 'What am I looking for?'}
              </button>
            ) : (
              <span className="pz-nohint">
                Something about these is wrong. You don&apos;t know what yet.
              </span>
            )}
            <button type="button" className="pz-close-btn" onClick={onClose}>
              Step back
            </button>
          </div>
        )}

        {showHint && !solved && (
          <p className="pz-hint">
            <strong>He cannot paint a flaw.</strong> {flawHint}
          </p>
        )}
      </div>
    </div>
  );
};

export default ItemPuzzle;
