/**
 * 3 Years of Us — the knobs you'll actually want to change.
 * Everything she sees about the night comes from here.
 */
export const config = {
  her: { name: 'Chichi' },
  him: { name: 'Nienie' },

  /** The day it all started (YYYY-MM-DD). Drives the "days of us" counter. */
  startedOn: '2023-12-10',

  /** Shown on the invitation. */
  celebration: {
    title: 'Celebrating 3 years of Love and Pain together',
    /** Shown after the "N days of us." counter. */
    tagline: 'Miles apart, under the same skyy',
    when: 'When ur heart desires',
    where: 'In our rooms, cute n cozyyy',
    dressCode: 'Comfy PJs and a hoodie. Extra points for Spidey PJs',
  },

  /** The courier who "accidentally" drops her letter on the first screen. */
  intro: {
    line: 'Oops… I guess this was for you, mon ami.',
    /** What the courier says on the welcome-back screen (every visit after the first). */
    welcomeLine: 'Oh, it\'s you again, mon ami!',
  },

  /** Hearts she starts with, so the shop isn't scary on day one. */
  startingHearts: 10,

  /** Hearts for marking a mission as lost. Trying still counts. */
  consolationHearts: 5,

  /** PIN for the hidden Nienie panel (#/admin). */
  adminPin: '1210',

  /** Bump the version to wipe everyone's saved progress. */
  storageKey: 'chichi-3years-v2',
}
