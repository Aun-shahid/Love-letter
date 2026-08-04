/**
 * Chapter 7 — The Town.
 *
 * She passed the code, she has the car, and the road does the one thing the
 * mirror world has been doing to her all night: it only goes forward, and
 * forward only goes here.
 *
 * INSPIRATION, NAMED PLAINLY: the TV series "From" — a town you drive out of
 * and arrive back into. We are not copying its buildings, we are stealing its
 * ENGINE: the horror is not in the town, it is in the odometer. The distance
 * keeps going up and the place refuses to change. That is also, precisely,
 * what 906 days of long distance feels like, which is why this act belongs in
 * this game and is not just a reference.
 *
 * THE STRUCTURE
 *   Pass 1 — a town. Odd, out here. She drives through.
 *   Pass 2 — hm.
 *   Pass 3 — the realisation, said out loud because she is alone. And on the
 *            way out of town, headlights: the act's only oncoming vehicle, a
 *            white camper, and it does not keep its side of the road.
 *   White. She wakes up in a room. That room is Act 8.
 *
 * NEVER SAY "LOOP". She works it out from the pumps and the awning, the same
 * way the player does. If a line explains the mechanic, cut it.
 */

export const CHAPTER7 = {
  /** In the seat, before the drive. Moved here from chapter6 and rewritten. */
  beforeDriving: [
    { speaker: 'Narrator', text: 'Mirrors. Seat. Belt. She does all three without thinking, which is the only exam she ever actually passed.', isNarration: true },
    { speaker: 'Chichi', text: 'Where am I going?', emotion: 'confused' },
    { speaker: 'Narrator', text: 'The road answers by existing. It goes one way and it goes a long way, and for the first time since the door in her bedroom she is the one deciding how fast.', isNarration: true },
  ],

  /** First sight of the town, lap 1. */
  town1: [
    { speaker: 'Chichi', text: 'A town. Out here.', emotion: 'surprised' },
    { speaker: 'Narrator', text: 'A diner, a chapel, a petrol station with its price sign blank. Nobody on the pavement. The lights are on.', isNarration: true },
    { speaker: 'Chichi', text: 'Pretty.', emotion: 'calm' },
  ],

  /** Second pass. The itch, not the answer. */
  town2: [
    { speaker: 'Chichi', text: '...Another one.', emotion: 'confused' },
    { speaker: 'Narrator', text: 'Another diner. Another chapel. Another petrol station, its price sign blank in exactly the way the last one was blank.', isNarration: true },
    { speaker: 'Chichi', text: 'They must all get built from the same kit.', emotion: 'calm' },
    { speaker: 'Narrator', text: 'She is an excellent liar when the only audience is her.', isNarration: true },
  ],

  /** Third pass. Out loud, because she is alone. */
  town3: [
    { speaker: 'Chichi', text: 'Wait.', emotion: 'worried' },
    { speaker: 'Chichi', text: 'I just — I passed this before. This exact one. That is the same dent in the same awning.', emotion: 'worried' },
    { speaker: 'Narrator', text: 'The odometer says forty kilometres. The town says none of them counted.', isNarration: true },
    { speaker: 'Chichi', text: 'The road went STRAIGHT. I never turned. Roads that go straight arrive somewhere new, that is the entire deal with roads —', emotion: 'frustrated' },
    { speaker: 'Narrator', text: 'Somewhere behind the hills, the horizon declines to comment.', isNarration: true },
    { speaker: 'Chichi', text: 'Fine. FINE. One more time, and I am watching everything.', emotion: 'determined' },
  ],

  /**
   * The crash. Third pass, on the way out of town: the only oncoming vehicle
   * of the whole act, and it does not keep its side of the road. Played over
   * the white — by the time these lines run there is nothing left to draw.
   */
  crash: [
    { speaker: 'Narrator', text: 'Headlights, where no headlights have been all night.', isNarration: true },
    { speaker: 'Narrator', text: 'A camper, white, coming the other way. Then just — white.', isNarration: true },
  ],

  /** ⬜ Kept for the diner-stop variant of the ending, currently unwired. */
  town4: [
    { speaker: 'Chichi', text: 'There it is.', emotion: 'calm' },
    { speaker: 'Narrator', text: 'She does not floor it. That is the strange part. Her foot comes off the pedal like the road asked politely.', isNarration: true },
    { speaker: 'Chichi', text: 'Every door tonight has been a door someone wanted me to open.', emotion: 'wise' },
    { speaker: 'Chichi', text: "All right. Let's see what the town wants.", emotion: 'determined' },
  ],

  /** ⬜ Kept for the diner-stop variant of the ending, currently unwired. */
  atTheDiner: [
    { speaker: 'Narrator', text: 'The engine ticks as it cools. The diner sign hums pink against the grey.', isNarration: true },
    { speaker: 'Narrator', text: 'Through the glass: booths, a counter, a jukebox glowing in the corner. One table is laid. One.', isNarration: true },
    { speaker: 'Chichi', text: 'Table for one. They knew I was coming.', emotion: 'amused' },
    { speaker: 'Chichi', text: '...They always know.', emotion: 'sad' },
  ],
};

export default CHAPTER7;
