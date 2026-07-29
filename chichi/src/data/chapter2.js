/**
 * Chapter 2 — The Dark Room
 *
 * Her bedroom, unlit and wrong. Everything is where she left it and everything
 * is broken. A shadow tries to warn her and keeps being cut off. Then something
 * wearing his face arrives, is kind to her, and leads her further in.
 *
 * She follows willingly. That is the point — the trap isn't a cage, it's an
 * invitation she accepts. The shadow's last unfinished line ("he can't make a
 * broken thing") plants the rule the later chapters turn on.
 */

export const CHAPTER2 = {
  arrival: {
    narrator: [
      { speaker: "Narrator", text: "The passage lets her out into her own bedroom.", isNarration: true },
      { speaker: "Narrator", text: "She knows it by the shape of the dark. The bed is where her bed is. The desk is where her desk is.", isNarration: true },
      { speaker: "Narrator", text: "Everything is where she left it, and everything is broken.", isNarration: true },
    ],
    chichi: [
      { speaker: "Chichi", text: "...Hello?", emotion: "worried" },
      { speaker: "Chichi", text: "This is my room. This is MY room, someone has —", emotion: "frustrated" },
      { speaker: "Chichi", text: "Why is it so dark? There's a streetlight outside my window. There's always a streetlight.", emotion: "worried" },
      { speaker: "Narrator", text: "Outside the window there is no streetlight. Outside the window there is nothing at all.", isNarration: true },
    ],
  },

  /** Broken furniture, examined. Each one is wrong in a specific, quiet way. */
  examine: {
    bed: [
      { speaker: "Chichi", text: "My bed. Someone's pulled it apart.", emotion: "sad" },
      { speaker: "Chichi", text: "No. Not pulled apart. Made wrong. Like someone was copying a photograph of it.", emotion: "worried" },
    ],
    dresser: [
      { speaker: "Chichi", text: "The drawers won't open.", emotion: "worried" },
      { speaker: "Chichi", text: "They're not drawers. They're painted on.", emotion: "sad" },
    ],
    desk: [
      { speaker: "Chichi", text: "My desk. My actual desk, down to the ring where I put my mug.", emotion: "surprised" },
      { speaker: "Chichi", text: "Except the ring is on the wrong side. I'm left-handed.", emotion: "worried" },
    ],
    window: [
      { speaker: "Chichi", text: "There's nothing out there. Not dark. Nothing.", emotion: "worried" },
      { speaker: "Chichi", text: "Like whoever built this only ever saw my room from the inside.", emotion: "sad" },
    ],
  },

  /** The shadow. It is trying to help. It has very little left to help with. */
  shadow: {
    first: [
      { speaker: "Narrator", text: "Something is standing against the wall. It has her shape and none of her light.", isNarration: true },
      { speaker: "Shadow", text: "don't—", emotion: "worried" },
      { speaker: "Chichi", text: "Who's there?!", emotion: "surprised" },
      { speaker: "Shadow", text: "quiet. be quiet. he hears warm things.", emotion: "worried" },
      { speaker: "Narrator", text: "It comes apart before she can reach it.", isNarration: true },
    ],
    second: [
      { speaker: "Shadow", text: "he'll be kind to you.", emotion: "sad" },
      { speaker: "Shadow", text: "that's how. that's the whole of how.", emotion: "sad" },
      { speaker: "Chichi", text: "Who will? WHO?", emotion: "frustrated" },
      { speaker: "Shadow", text: "count what's yours. count it twice.", emotion: "worried" },
      { speaker: "Narrator", text: "Gone again.", isNarration: true },
    ],
    third: [
      { speaker: "Shadow", text: "listen. listen to me, i don't get another one.", emotion: "worried" },
      { speaker: "Shadow", text: "he can copy anything. anything at all.", emotion: "sad" },
      { speaker: "Shadow", text: "but he cannot make a broken thing. he doesn't understand them.", emotion: "wise" },
      { speaker: "Shadow", text: "so when he shows you something perfect—", emotion: "worried" },
      { speaker: "Narrator", text: "A light comes on behind her. Warm, and yellow, and utterly familiar.", isNarration: true },
      { speaker: "Shadow", text: "—oh no. no no no, he's here, he's HERE—", emotion: "worried" },
      { speaker: "Narrator", text: "The shadow goes out like a match.", isNarration: true },
    ],
  },

  /** He arrives. He is lovely. That is the problem. */
  rescuer: {
    arrival: [
      { speaker: "???", text: "Chichi?", emotion: "hopeful" },
      { speaker: "Chichi", text: "...", emotion: "surprised" },
      { speaker: "Nienie", text: "Chichi. Oh my god. Oh my GOD.", emotion: "overjoyed" },
      { speaker: "Chichi", text: "Nienie—?", emotion: "emotional" },
      { speaker: "Nienie", text: "I've been looking everywhere for you. Hours. Hours down here.", emotion: "emotional" },
      { speaker: "Chichi", text: "*is crying, and did not decide to*", emotion: "emotional", isAction: true },
    ],
    theWarning: [
      { speaker: "Nienie", text: "Hey. Hey — don't look over there.", emotion: "concerned" },
      { speaker: "Chichi", text: "There was something. It was talking to me.", emotion: "worried" },
      { speaker: "Nienie", text: "I know, love. There are a few of them down here.", emotion: "sad" },
      { speaker: "Nienie", text: "They've been in the dark too long. They don't mean any harm — they'll just say anything to keep you with them.", emotion: "worried" },
      { speaker: "Nienie", text: "Don't listen to it. Please.", emotion: "concerned" },
    ],
    theQuestion: [
      { speaker: "Chichi", text: "How are you here?", emotion: "worried" },
      { speaker: "Nienie", text: "...Does it matter?", emotion: "calm" },
      { speaker: "Chichi", text: "Yes it matters! You're four thousand miles —", emotion: "frustrated" },
      { speaker: "Nienie", text: "I'm here. I'm right here. Isn't that the part you wanted?", emotion: "affectionate" },
      { speaker: "Narrator", text: "He does not answer her. She notices, and files it somewhere she will not look at yet.", isNarration: true },
    ],
    theDoor: [
      { speaker: "Nienie", text: "There's a door. Far end, past your desk.", emotion: "determined" },
      { speaker: "Nienie", text: "It's warm through there. There's food. There's a bed that's actually a bed.", emotion: "happy" },
      { speaker: "Nienie", text: "No more counting. Not one more night of it.", emotion: "loving" },
      { speaker: "Nienie", text: "Follow me?", emotion: "hopeful" },
      {
        speaker: "Chichi",
        text: "...",
        emotion: "emotional",
        choices: [
          { id: 'follow', text: 'Follow him 💛' },
          { id: 'hesitate', text: 'Wait.' },
        ],
      },
    ],
    hesitate: [
      { speaker: "Chichi", text: "Wait. Just — wait a second.", emotion: "worried" },
      { speaker: "Nienie", text: "Of course. Take as long as you need.", emotion: "calm" },
      { speaker: "Narrator", text: "He waits. He does not shift his weight, or sigh, or look away.", isNarration: true },
      { speaker: "Narrator", text: "He waits exactly as long as she needs, and not one second of it costs him anything.", isNarration: true },
      { speaker: "Nienie", text: "Ready?", emotion: "affectionate" },
    ],
    follow: [
      { speaker: "Chichi", text: "...Okay.", emotion: "emotional" },
      { speaker: "Nienie", text: "Good girl. Come on.", emotion: "happy" },
      { speaker: "Narrator", text: "He takes her hand. His hand is warm.", isNarration: true },
      { speaker: "Narrator", text: "She follows him, of her own free will, through a door she did not find herself.", isNarration: true },
    ],
  },
};

export default CHAPTER2;
