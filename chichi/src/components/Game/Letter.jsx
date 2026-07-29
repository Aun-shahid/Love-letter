/**
 * Letter — the payoff, in two flavours.
 *
 * `real`    : earned by refusing him. Crooked, tired, apologetic, true.
 * `painted` : handed over instantly if she takes the deal. Warmer, smoother,
 *             says everything she'd most want to hear — and is subtly wrong.
 *             (It calls Delice "madame". She has always said monsieur.)
 *
 * The painted ending is never a punishment and never mocks her. It just feels
 * hollow, and offers her the door back.
 */

import React, { useEffect, useState } from 'react';
import { REAL_LETTER, PAINTED_LETTER, CONFIG } from '../../data/config';
import './Letter.css';

const Letter = ({ variant = 'real', onReplay, onClose }) => {
  const isPainted = variant === 'painted';
  const text = isPainted ? PAINTED_LETTER : REAL_LETTER;

  // Let the letter settle before offering buttons, so she reads it.
  const [showActions, setShowActions] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShowActions(true), 2200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={`letter-overlay ${isPainted ? 'painted' : 'real'}`}>
      <div className="letter-sheet">
        <div className="letter-header">
          {isPainted ? (
            <>
              <span className="letter-eyebrow">A letter, already written</span>
              <h1 className="letter-title">For you. Always.</h1>
            </>
          ) : (
            <>
              <span className="letter-eyebrow">{CONFIG.occasionSub}</span>
              <h1 className="letter-title">{CONFIG.occasion}</h1>
            </>
          )}
        </div>

        <div className="letter-body">
          {text.split('\n\n').map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {showActions && (
          <div className="letter-actions">
            {isPainted ? (
              <>
                <p className="letter-nudge">
                  It&apos;s the most beautiful letter anyone has ever written to you.
                  <br />
                  Something about it is wrong and you can&apos;t find what.
                </p>
                <button type="button" className="letter-btn primary" onClick={onReplay}>
                  Go back. Do it properly.
                </button>
                <button type="button" className="letter-btn ghost" onClick={onClose}>
                  Stay here
                </button>
              </>
            ) : (
              <>
                <p className="letter-nudge real">
                  You picked the real one. 💖
                </p>
                <button type="button" className="letter-btn primary" onClick={onReplay}>
                  Play again
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Letter;
