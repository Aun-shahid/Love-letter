import { config } from '../config.js'

/**
 * Turn what she marked into one round for the store.
 *   won/lost mission: scoreRound(m, { won })
 *   scored mission:   scoreRound(m, { correct })
 * Returns { kind: 'win' | 'loss' | 'score', won, hearts, reason, correct?, of? }
 */
export function scoreRound(mission, { won = false, correct = 0 }) {
  const consolation = config.consolationHearts

  if (mission.scoring) {
    const { of, each, winAt } = mission.scoring
    return {
      kind: 'score',
      won: correct >= winAt,
      hearts: Math.max(consolation, correct * each),
      reason: `${mission.title}: ${correct}/${of}`,
      correct,
      of,
    }
  }

  return won
    ? { kind: 'win', won, hearts: mission.reward, reason: `Won ${mission.title}` }
    : { kind: 'loss', won, hearts: consolation, reason: `Good try at ${mission.title}` }
}
