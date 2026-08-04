/**
 * Chapter 3 — The Corridor of Days
 *
 * From acts.md ACT 3: "906 doors in a hallway that shouldn't fit. One per day
 * they've been counting." The backstage of the mirror world — the part behind
 * the wallpaper, unfinished, cut straight out of the rock.
 *
 * THE RULE IT TEACHES, WITHOUT A SPEECH
 *   Some doors open onto real memories. Some onto Mirror Chichi's copies, and
 *   the copies are always slightly better. That is the whole lesson of the
 *   game's back half and it is taught here by letting her get it wrong.
 *
 * 💍 THE EARRINGS
 *   One is chipped. On a real door the chip catches the light. With them she
 *   moves fast. Without, she has to open doors and find out — slower, and she
 *   walks through three or four lovely fakes, which is worse.
 *
 * NEVER A HARD LOCK (acts.md). Getting it wrong costs time and a little blood,
 * never progress. There is no failure state in this corridor.
 */

export const CHAPTER3 = {
  arrival: {
    narrator: [
      { speaker: "Narrator", text: "The door lets her out into rock.", isNarration: true },
      { speaker: "Narrator", text: "Not a room. A passage, cut rough and left that way, running further in both directions than the light goes.", isNarration: true },
      { speaker: "Narrator", text: "This is the back of it. The side nobody was meant to see.", isNarration: true },
    ],
    chichi: [
      { speaker: "Chichi", text: "...There are doors.", emotion: "worried" },
      { speaker: "Chichi", text: "There are so many doors.", emotion: "surprised" },
      { speaker: "Narrator", text: "Nine hundred and six of them, if she counted. She has been counting for nine hundred and six days, so she probably would.", isNarration: true },
      { speaker: "Chichi", text: "One each. Of course it's one each.", emotion: "sad" },
    ],
  },

  /** Read once, when she's carrying them. The tell, given without ceremony. */
  earringsTell: [
    { speaker: "Narrator", text: "Something catches. The chipped earring, throwing light where the light isn't.", isNarration: true },
    { speaker: "Chichi", text: "...Not all of them do that.", emotion: "surprised" },
    { speaker: "Chichi", text: "Only some. Only the ones that are — ", emotion: "worried" },
    { speaker: "Chichi", text: "Oh. The real ones catch. The rest are just very good.", emotion: "wise" },
  ],

  /** Without the earrings she has to open them and find out. */
  noEarrings: [
    { speaker: "Chichi", text: "They all look the same.", emotion: "frustrated" },
    { speaker: "Chichi", text: "They all look exactly the same, and I have to open them to know.", emotion: "sad" },
  ],

  /**
   * A copied day. Always slightly better than it was — that's the tell, and
   * it's why they hurt. She isn't being shown a lie. She's being shown an
   * improvement.
   */
  copies: [
    [
      { speaker: "Narrator", text: "A Tuesday. The call connects on the first try and neither of them says the word 'signal'.", isNarration: true },
      { speaker: "Chichi", text: "That's not how that went.", emotion: "worried" },
      { speaker: "Chichi", text: "It's better than how that went.", emotion: "sad" },
    ],
    [
      { speaker: "Narrator", text: "Her birthday. He is there, holding the flowers himself.", isNarration: true },
      { speaker: "Chichi", text: "No. They came through Amel. He couldn't — ", emotion: "emotional" },
      { speaker: "Chichi", text: "He couldn't be there. That's the whole point of that day.", emotion: "sad" },
    ],
    [
      { speaker: "Narrator", text: "An airport. Nobody is crying and the gate never closes.", isNarration: true },
      { speaker: "Chichi", text: "Close it.", emotion: "frustrated" },
      { speaker: "Chichi", text: "*Close it.* It's not that day if it doesn't close.", emotion: "emotional" },
    ],
  ],

  /** A real one. Unimproved, and better for it. */
  real: [
    { speaker: "Narrator", text: "A bad line. His voice arriving a half-second late and out of order.", isNarration: true },
    { speaker: "Narrator", text: "Both of them talking over each other, stopping, laughing, starting again.", isNarration: true },
    { speaker: "Chichi", text: "...That one. That one actually happened.", emotion: "emotional" },
    { speaker: "Chichi", text: "It's worse. It's so much worse and I want it.", emotion: "loving" },
  ],

  /** Something lives back here. It isn't personal. */
  hurt: [
    { speaker: "Chichi", text: "Ow — ", emotion: "frustrated" },
    { speaker: "Narrator", text: "Whatever it is, it doesn't seem to have noticed her particularly. It lives here. She doesn't.", isNarration: true },
  ],

  /** The way on. */
  theEnd: [
    { speaker: "Chichi", text: "There's a real one at the end. I can see it catching from here.", emotion: "determined" },
    { speaker: "Narrator", text: "Warm air comes off it. Somewhere behind it, it is the middle of the afternoon.", isNarration: true },
  ],
};

export default CHAPTER3;
