/**
 * Chapter 4 — Indonesia.
 *
 * acts.md: "Evening. It has just rained. Motorbikes. The smell of wet pavement
 * and frying oil." The exhale, after two acts of one bedroom.
 *
 * ⬜ THE THREE MEMORIES ARE BLOCKED, deliberately.
 *
 * script.md §3.3 says it three separate times: "I need real details from you
 * here. This act only works with true things — a street, a dish, a colleague's
 * name." The docs name the institute and the warung and leave the third marked
 * "(your pick)". The dish, the colleague and the street are all blank.
 *
 * Inventing them would be worse than leaving them blank. The act exists to
 * prove she did a year alone and was fine, and that only lands if the details
 * are hers. The placeholders below are marked so they cannot ship by accident.
 *
 * THE RULE FOR ALL THREE (acts.md): "Each one is a thing she did alone and did
 * well." Competence memories, not romance ones. Nienie is not in them.
 */

const TODO = (what) => ({
  speaker: 'Narrator',
  text: `⬜ PLACEHOLDER — ${what}. script.md §3.3 needs the real detail here.`,
  isNarration: true,
});

export const CHAPTER4 = {
  arrival: {
    narrator: [
      { speaker: 'Narrator', text: 'The door lets her out into warm air, and the warm air smells like rain on hot pavement and somebody frying something two doors down.', isNarration: true },
      { speaker: 'Narrator', text: 'It is evening. It has just stopped raining. Everything is lit and wet and going about its business.', isNarration: true },
    ],
    chichi: [
      { speaker: 'Chichi', text: '...Oh.', emotion: 'surprised' },
      { speaker: 'Chichi', text: 'Oh, I know this. I know exactly this.', emotion: 'emotional' },
      { speaker: 'Chichi', text: 'It rained at six every day and everyone just — waited it out. Under an awning. Nobody ran.', emotion: 'happy' },
    ],
  },

  /** §3.2 — Mimi. Actions only, and she never gets a nice line (design.md). */
  mimi: {
    first: [
      { speaker: 'Narrator', text: 'There is a green cat sitting in the middle of the pavement, in the way.', isNarration: true },
      { speaker: 'Chichi', text: '...Mimi?!', emotion: 'overjoyed' },
      { speaker: 'Narrator', text: '*Mimi does not get up.*', isNarration: true, isAction: true },
      { speaker: 'Chichi', text: 'Mimi, you have no tail. You still have no tail.', emotion: 'amused' },
      { speaker: 'Narrator', text: '*Mimi looks at her with the particular contempt of a cat who was not asked.*', isNarration: true, isAction: true },
    ],

    /**
     * design.md's CANDOUR counter: "Act 4 — Mimi. Nobody is listening. Does
     * she tell the truth anyway?" The tally is invisible and never named, and
     * there is no signposting that this matters.
     */
    theTruth: [
      { speaker: 'Narrator', text: 'Nobody is listening. The cat is not listening. That is rather the point of a cat.', isNarration: true },
      {
        speaker: 'Chichi',
        text: '...',
        emotion: 'emotional',
        choices: [
          { id: 'candour', text: 'Say it out loud 🗡️' },
          { id: 'nothing', text: 'Say nothing …' },
        ],
      },
    ],
    said: [
      { speaker: 'Chichi', text: 'I was happy here. On my own. I was really happy here.', emotion: 'emotional' },
      { speaker: 'Chichi', text: 'And I have spent nine hundred days being sad in a nicer flat, and I do not know what to do with both of those being true.', emotion: 'sad' },
      { speaker: 'Narrator', text: '*Mimi begins washing one shoulder.*', isNarration: true, isAction: true },
    ],
    // Per the Disco Elysium rule in design.md, the quiet branch has to be
    // written as well as the loud one, not worse.
    unsaid: [
      { speaker: 'Narrator', text: 'She does not say it. She stands in the wet light a little longer than she needs to, and then she does not say it.', isNarration: true },
      { speaker: 'Narrator', text: 'It stays true either way. That is the thing about it.', isNarration: true },
      { speaker: 'Narrator', text: '*Mimi begins washing one shoulder.*', isNarration: true, isAction: true },
    ],
  },

  /** §3.3 — three things she did alone and did well. See the header. */
  memories: {
    institute: [
      { speaker: 'Chichi', text: 'The institute. I taught here. In a language that was not mine, to people it also was not.', emotion: 'calm' },
      TODO('the institute — the real place name, and the colleague'),
      { speaker: 'Chichi', text: 'I was good at it. I was actually good at it.', emotion: 'happy' },
    ],
    warung: [
      { speaker: 'Chichi', text: 'This is where I finally ordered right.', emotion: 'amused' },
      TODO('the warung — which dish, and what the auntie said'),
      { speaker: 'Chichi', text: 'And she laughed at me. Not unkindly. She laughed at me and then she got it right anyway.', emotion: 'happy' },
    ],
    third: [
      TODO('the third memory — acts.md marks this "(your pick)": place, memory and beat all blank'),
    ],
  },

  /** §3.4 — she arrives, and arrives wrong. */
  mirror: {
    arrival: [
      { speaker: 'Narrator', text: 'The street stops. Not ends — stops, the way a sentence does when someone forgets it.', isNarration: true },
      { speaker: 'Mirror Chichi', text: 'I cannot do this one.', emotion: 'sad' },
      { speaker: 'Mirror Chichi', text: 'I have been trying since you walked in. I can get the light. I cannot get the rest.', emotion: 'sad' },
      { speaker: 'Chichi', text: 'Because you were not here.', emotion: 'calm' },
      { speaker: 'Mirror Chichi', text: 'Because I was not here.', emotion: 'sad' },
    ],

    /**
     * §3.4b — the refusal. design.md: this is the game's ONE permitted theme
     * speech and the entire budget for it. Nothing else in the game explains
     * itself, so this has to carry it alone.
     */
    refusal: [
      { speaker: 'Mirror Chichi', text: 'I would have taken it all. The wedding. Every bad night. You would never have had to stand in that room again.', emotion: 'sad' },
      { speaker: 'Chichi', text: 'I know.', emotion: 'calm' },
      { speaker: 'Chichi', text: 'But you would have taken this too. You would have had to. You cannot hold the bad year without the good one — they are the same year.', emotion: 'emotional' },
      { speaker: 'Chichi', text: 'I was happy here and I was lonely there and I did both of them myself.', emotion: 'loving' },
      { speaker: 'Chichi', text: 'You cannot have it. Not because you would be bad at it. Because it is mine.', emotion: 'determined' },
    ],

    /** ⬜ §3.4c — her last shot. script.md marks it UNWRITTEN. */
    lastShot: [
      TODO('Mirror Chichi’s final line — script.md §3.4c wants "one final shot that is TRUE, that Chichi cannot rebut, and that she walks away from anyway"'),
    ],
  },

  /** §3.5 — the way home. */
  leaving: [
    { speaker: 'Narrator', text: 'Mimi walks her to the last door and stops a little short of it, because she is not going through.', isNarration: true },
    { speaker: 'Narrator', text: '*Delice and Mimi look at each other. Nothing is made of it.*', isNarration: true, isAction: true },
    { speaker: 'Chichi', text: 'Okay.', emotion: 'calm' },
    { speaker: 'Narrator', text: '*Mimi leaves, obviously.*', isNarration: true, isAction: true },
  ],
};

export default CHAPTER4;
