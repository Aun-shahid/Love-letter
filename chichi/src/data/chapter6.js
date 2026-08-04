/**
 * Chapter 6 — The Code.
 *
 * Replaces the planned airport act, which acts.md itself flagged: "Act 6 is the
 * weakest and the first thing I'd drop", and again in reference-material.md:
 * "Airports — real, or is it all screens? Act 6 depends on it." The answer was
 * to throw it out and use something that actually happened instead — the permis.
 *
 * WHY THIS ACT EARNS ITS PLACE
 *   Every other act in this game is a room the mirror world built, and the
 *   mirror world's whole trick is making a better copy of a thing that happened.
 *   It cannot do this one. The code de la route has RIGHT ANSWERS. You either
 *   know the sign or you don't, nobody can sit it for you, and no amount of
 *   making the memory nicer gets you the licence. It is the most ordinary hour
 *   in the game and it is the only hour Mirror Chichi has no move against.
 *
 * NEVER SAY THAT OUT LOUD. The act is dry, mundane and a bit funny. If a line
 * here starts explaining the theme, cut it.
 *
 * THE RETAKE IS THE POINT
 *   Ten out of ten or sit it again. That is not us being harsh, it is what the
 *   thing is actually like — and the act is about someone who kept coming back.
 *   So the failure lines must never be punishing. They get drier, not crueller.
 */

export const CHAPTER6 = {
  arrival: {
    narrator: [
      { speaker: 'Narrator', text: 'The door opens onto a corridor with a floor that squeaks.', isNarration: true },
      { speaker: 'Narrator', text: 'Strip lighting. A ticket machine. A laminated poster about seatbelts, curling at one corner.', isNarration: true },
      { speaker: 'Narrator', text: 'After nine hundred and six doors, this one led to a waiting room.', isNarration: true },
    ],
    chichi: [
      { speaker: 'Chichi', text: '...Oh, you have got to be kidding.', emotion: 'frustrated' },
      { speaker: 'Chichi', text: 'I know this building. I know the *smell* of this building.', emotion: 'surprised' },
      { speaker: 'Narrator', text: 'She does. She sat here four times. She could draw the chairs from memory and she has never once tried.', isNarration: true },
    ],
  },

  /**
   * The instructor.
   *
   * He is not warm and he is not cruel. He has watched several thousand people
   * fail this and it has made him extremely calm about it — which, to someone
   * who has been carrying a countdown for 906 days, is almost a kindness. He
   * gives her a number and a chair and does not once ask how she feels.
   */
  instructor: {
    welcome: [
      { speaker: 'Narrator', text: 'A man is standing in front of the board with the settled posture of someone who has watched several thousand people fail.', isNarration: true },
      { speaker: 'Instructeur', text: 'Bonjour. You are here for the code.' },
      { speaker: 'Chichi', text: '...Yes.', emotion: 'worried' },
      { speaker: 'Instructeur', text: 'Bien. Forty questions in the real one. Today, ten.' },
      { speaker: 'Instructeur', text: 'You will get all ten.' },
      { speaker: 'Chichi', text: 'All ten?', emotion: 'surprised' },
      { speaker: 'Instructeur', text: 'It is not a negotiation. It is a road.' },
      { speaker: 'Instructeur', text: 'When you are ready — that terminal, there.' },
    ],

    /**
     * The whip. Played straight and never explained, because explaining it
     * would be the joke apologising for itself.
     */
    whip: [
      { speaker: 'Narrator', text: 'He produces, from somewhere on his person, a bullwhip.', isNarration: true },
      { speaker: 'Narrator', text: 'He cracks it once, at nothing in particular, and puts it away.', isNarration: true },
      { speaker: 'Chichi', text: '...Was that necessary?', emotion: 'confused' },
      { speaker: 'Instructeur', text: 'No.' },
    ],

    /** If she comes back to him without having passed. */
    again: [
      { speaker: 'Instructeur', text: 'Again.' },
      { speaker: 'Chichi', text: '...', emotion: 'sad' },
      { speaker: 'Instructeur', text: 'It is not a punishment. It is the same road, and it will ask you the same things.' },
      { speaker: 'Instructeur', text: 'Sit down.' },
    ],

    /** Ten out of ten, reported to the one person in the building. */
    passed: [
      { speaker: 'Chichi', text: 'Ten out of ten.', emotion: 'emotional' },
      { speaker: 'Instructeur', text: 'I know. I was watching.' },
      { speaker: 'Narrator', text: 'He signs something without looking at it, which is somehow the most convincing thing that has happened to her all night.', isNarration: true },
      { speaker: 'Instructeur', text: 'Now the part where you actually drive. The car is outside.' },
      { speaker: 'Instructeur', text: 'The one with the dent.' },
      { speaker: 'Chichi', text: 'I know the one.', emotion: 'amused' },
    ],
  },

  /** At the terminal, before the first question. */
  sitDown: [
    { speaker: 'Chichi', text: 'Right.', emotion: 'determined' },
    { speaker: 'Narrator', text: 'Forty questions, in the real one. Five wrong and you go home. She is being let off lightly and she does not know it yet.', isNarration: true },
    { speaker: 'Chichi', text: "Nobody can do this bit for me. That's almost restful.", emotion: 'calm' },
  ],

  /**
   * Failure lines, indexed by how close she got. She will see these more than
   * once — that is the design — so they cannot wear out or scold.
   */
  failed: {
    // 7-9 correct. So close it stings.
    close: [
      { speaker: 'Narrator', text: 'The screen does not say "so close". The screen does not say anything.', isNarration: true },
      { speaker: 'Chichi', text: 'One. It was *one*.', emotion: 'frustrated' },
      { speaker: 'Chichi', text: 'Fine. Again.', emotion: 'determined' },
    ],
    // 4-6 correct.
    middling: [
      { speaker: 'Chichi', text: "That's not a pass.", emotion: 'sad' },
      { speaker: 'Narrator', text: 'It is not. It is also not a surprise, and she sits back down without being asked.', isNarration: true },
    ],
    // 0-3 correct. Played for the joke, gently.
    bad: [
      { speaker: 'Narrator', text: 'A number appears. It is not a good number.', isNarration: true },
      { speaker: 'Chichi', text: 'I have been driving in my head for six years.', emotion: 'amused' },
      { speaker: 'Chichi', text: 'Apparently the road has opinions about that.', emotion: 'amused' },
    ],
  },

  /** Ten out of ten. Understated on purpose — the real thing is anticlimactic. */
  passed: [
    { speaker: 'Narrator', text: 'The screen turns over to a single line of text and waits, the way it has waited for everyone.', isNarration: true },
    // NO emotion field. DialogueBox renders one as an emoji beside the name,
    // and a machine with a face on it is the exact opposite of this line's job.
    { speaker: 'The Screen', text: 'Favorable.' },
    { speaker: 'Chichi', text: '...', emotion: 'surprised' },
    { speaker: 'Narrator', text: "No sound plays. Nobody claps. It is nine in the morning on a Tuesday and she has passed the code de la route.", isNarration: true },
    { speaker: 'Chichi', text: "I'd like to tell someone.", emotion: 'emotional' },
    { speaker: 'Narrator', text: 'The thought arrives fully formed and with a name attached, and she puts it down carefully, the way you put down something hot.', isNarration: true },
  ],

  /** Out to the car park. */
  toTheCar: [
    { speaker: 'Narrator', text: 'Outside, the light has gone flat and grey and completely real.', isNarration: true },
    { speaker: 'Narrator', text: 'There is a car. Small, old, with a dent in the passenger door that nobody has ever explained.', isNarration: true },
    { speaker: 'Chichi', text: "That's the one. Of course that's the one.", emotion: 'amused' },
  ],

  // The in-the-seat and end-of-drive beats moved to chapter7.js when the
  // drive became its own act — the road grew a town and stopped being a
  // victory lap. This chapter now ends in the car park.
};

export default CHAPTER6;
