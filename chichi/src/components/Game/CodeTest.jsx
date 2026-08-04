/**
 * CodeTest — the examination terminal in Act 6.
 *
 * Ten questions drawn from the thirty in data/codeQuestions.js. All ten right
 * or she sits it again with a fresh draw. That is not us being unkind, it is
 * what the code de la route is actually like, and the act is about someone who
 * kept coming back to it.
 *
 * TWO DELIBERATE DEPARTURES FROM THE REAL EXAM
 *
 *   1. It marks each question as she answers it, and says why. The real thing
 *      makes you wait until the end and tells you nothing. But she is going to
 *      retake this, possibly several times, and a loop that never explains
 *      itself is a loop you beat by memorising which button is green rather
 *      than by learning a single road sign. The `because` line is what makes
 *      the retake converge.
 *
 *   2. Ten questions, not forty. Five minutes, not thirty.
 *
 * KEYBOARD FIRST. The rest of the game is played on WASD and E, so a screen you
 * can only click at is a screen that breaks your hands' habit. 1-4 answer,
 * Enter/Space continue. The mouse works too.
 *
 * ⚠️ This component owns NO story state. It reports out through onPass/onFail
 * and lets ActSix decide what that means — otherwise the retake loop and the
 * dialogue queue end up owning each other and neither can be tested alone.
 */

import React, { useCallback, useEffect, useState } from 'react';
import RoadSign from './RoadSign';
import { CODE_QUESTIONS, PAPER_SIZE } from '../../data/codeQuestions';
import './CodeTest.css';

/** Fisher-Yates. Draw without replacement, so no paper repeats a question. */
const drawPaper = () => {
  const pool = [...CODE_QUESTIONS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, PAPER_SIZE);
};

/**
 * ⚠️ MOUNT THIS WITH key={attempt}.
 *
 * A retake is a REMOUNT, not a reset. Every piece of state in here — the paper,
 * the position in it, the answer she has picked, the marks so far — has to go
 * back to its initial value together, and doing that by hand is four setState
 * calls that will eventually become three when someone adds a fifth. Letting
 * React throw the component away and build a new one makes it impossible to
 * half-reset, and makes a fresh draw the only thing a new attempt can mean.
 */
const CodeTest = ({ onPass, onFail, onExit }) => {
  // Lazy initialiser: drawn once per mount, never on re-render.
  const [paper] = useState(drawPaper);

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [correct, setCorrect] = useState([]);

  const q = paper[index];
  const done = index >= paper.length;
  const score = correct.filter(Boolean).length;

  /* ---------------------------------------------------------------- */

  const answer = useCallback((choice) => {
    if (picked !== null || done) return;
    setPicked(choice);
    setCorrect((c) => [...c, choice === q.answer]);
  }, [picked, done, q]);

  const advance = useCallback(() => {
    if (picked === null) return;
    setPicked(null);
    setIndex((i) => i + 1);
  }, [picked]);

  // Results are reported once, on the frame the last question resolves.
  useEffect(() => {
    if (!done) return;
    if (score === paper.length) onPass();
    else onFail(score);
  }, [done, score, paper.length, onPass, onFail]);

  /* ---------------------------------------------------------------- */

  useEffect(() => {
    const onKey = (e) => {
      if (done) return;
      if (picked === null) {
        const n = Number(e.key);
        if (n >= 1 && n <= 4) { e.preventDefault(); answer(n - 1); }
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answer, advance, picked, done]);

  if (done) return null;

  const answered = picked !== null;
  const gotIt = answered && picked === q.answer;

  return (
    <div className="code-test">
      <div className="ct-frame">
        <header className="ct-head">
          <span className="ct-title">ÉPREUVE THÉORIQUE GÉNÉRALE</span>
          <span className="ct-count">{index + 1} / {paper.length}</span>
        </header>

        {/* One pip per question. Filled as she goes, so the cost of a wrong
            answer is visible immediately rather than sprung at the end. */}
        <div className="ct-pips" aria-hidden="true">
          {paper.map((_, i) => (
            <span
              key={i}
              className={
                i >= correct.length ? 'pip'
                  : correct[i] ? 'pip ok' : 'pip no'
              }
            />
          ))}
        </div>

        <div className="ct-body">
          {q.sign && (
            <div className="ct-sign">
              <RoadSign sign={q.sign} size={132} />
            </div>
          )}

          <div className="ct-question">
            <p className="ct-prompt">{q.prompt}</p>

            <ul className="ct-options">
              {q.options.map((opt, i) => {
                let state = '';
                if (answered) {
                  if (i === q.answer) state = 'right';
                  else if (i === picked) state = 'wrong';
                  else state = 'muted';
                }
                return (
                  <li key={i}>
                    <button
                      className={`ct-option ${state}`}
                      onClick={() => answer(i)}
                      disabled={answered}
                    >
                      <kbd>{i + 1}</kbd>
                      <span>{opt}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {answered && (
          <footer className="ct-mark">
            <p className={gotIt ? 'ct-verdict ok' : 'ct-verdict no'}>
              {gotIt ? 'Correct' : 'Faux'}
            </p>
            <p className="ct-because">{q.because}</p>
            <button className="ct-next" onClick={advance}>
              {index + 1 === paper.length ? 'Finish' : 'Next'}
              <kbd>↵</kbd>
            </button>
          </footer>
        )}

        {onExit && !answered && (
          <button className="ct-leave" onClick={onExit}>Step away</button>
        )}
      </div>
    </div>
  );
};

export default CodeTest;
