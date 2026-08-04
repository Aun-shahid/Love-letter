/**
 * Chapter 2 — The Mirror Room
 *
 * Adapted from script.md §2.1–2.6. That file is the source of truth; this one
 * is its playable form. Beats marked there as `ACT` become scene calls in
 * components/Scenes/ActTwo.jsx.
 *
 * THE SHAPE OF THE ACT
 *   Her bedroom, reversed. Not broken — reversed. The mirror world keeps every
 *   flaw and puts it on the wrong side, which is quieter than Coraline's
 *   buttons and means the flaws still matter.
 *
 *   Mirror Chichi is waiting. She is warm, she is funny, she knows the
 *   nightmare because she has it too, and she offers to take it. All Chichi
 *   has to do is lie down.
 *
 *   Mirror Nienie is the one who stops her. He is hers — he belongs to Mirror
 *   Chichi, he cannot leave, and he helps anyway.
 *
 * TWO RULES, FROM script.md
 *   - Nobody lies. Not Mirror Chichi, not Nienie. Everything either of them
 *     says is true; the danger is in what's left out.
 *   - Mirror Chichi is never a monster. She wants a life and she has a case.
 *     She lands one true hit and it is allowed to stay landed.
 */

export const CHAPTER2 = {
  arrival: {
    narrator: [
      { speaker: "Narrator", text: "The passage lets her out into her own bedroom.", isNarration: true },
      { speaker: "Narrator", text: "She knows it instantly, the way you know a word before you've read it.", isNarration: true },
      { speaker: "Narrator", text: "And then she doesn't.", isNarration: true },
    ],
    chichi: [
      { speaker: "Chichi", text: "The bed's on the wrong side.", emotion: "worried" },
      { speaker: "Chichi", text: "The bed is on the *wrong side.*", emotion: "surprised" },
      { speaker: "Chichi", text: "No — no, the window's moved too. The wardrobe. The door I came in by.", emotion: "worried" },
      { speaker: "Chichi", text: "...It's all here. It's all just — the other way round.", emotion: "sad" },
    ],
  },

  /**
   * The three tells, in order of subtlety. She notices the small one first.
   * The mirror is last because it's the one that explains the other two.
   */
  examine: {
    desk: [
      { speaker: "Chichi", text: "My desk. My actual desk, down to the ring where I put my mug.", emotion: "surprised" },
      { speaker: "Chichi", text: "Except the ring is on the right. I'm left-handed.", emotion: "worried" },
    ],
    window: [
      { speaker: "Chichi", text: "That's Strasbourg. That's my street, that's the boulangerie on the corner.", emotion: "surprised" },
      { speaker: "Chichi", text: "...The sign's backwards. All of them are backwards.", emotion: "worried" },
    ],
    mirror: [
      { speaker: "Chichi", text: "There's my mirror.", emotion: "calm" },
      { speaker: "Chichi", text: "...In the mirror, everything's the right way round.", emotion: "worried" },
      { speaker: "Narrator", text: "The only thing in this room that isn't backwards is the reflection.", isNarration: true },
      { speaker: "Narrator", text: "Because she is standing inside one.", isNarration: true },
    ],
    bed: [
      { speaker: "Chichi", text: "The dent in the mattress is on the left. I sleep on the right.", emotion: "worried" },
      { speaker: "Chichi", text: "Someone's been sleeping the wrong way round in my bed for a long time.", emotion: "sad" },
    ],
    wardrobe: [
      { speaker: "Chichi", text: "Same clothes. Same three I actually wear and the rest I don't.", emotion: "calm" },
      { speaker: "Chichi", text: "Even the one with the burn on the sleeve. She kept the burn.", emotion: "worried" },
    ],
  },

  /**
   * §2.2 — She is standing where the light is best. She has been waiting a
   * while and she is not going to mention it. She should be immediately,
   * disarmingly likeable.
   */
  mirrorChichi: {
    turning: [
      { speaker: "Narrator", text: "There is someone standing where the light is best.", isNarration: true },
      { speaker: "???", text: "You made it.", emotion: "hopeful" },
      { speaker: "Chichi", text: "...", emotion: "surprised" },
      { speaker: "???", text: "Don't be scared. God, please don't be scared, I've been so worried about you.", emotion: "concerned" },
      { speaker: "Chichi", text: "You're —", emotion: "surprised" },
      { speaker: "Mirror Chichi", text: "I know.", emotion: "calm" },
      { speaker: "Mirror Chichi", text: "Take your time. I had a long time to get used to you. You've had four seconds.", emotion: "affectionate" },
    ],
    theDream: [
      { speaker: "Mirror Chichi", text: "The wedding one, right? The one where he's across the room.", emotion: "gentle" },
      { speaker: "Chichi", text: "How do you —", emotion: "surprised" },
      { speaker: "Mirror Chichi", text: "Because I have it too. Every night. I've had it longer.", emotion: "sad" },
      { speaker: "Mirror Chichi", text: "I know exactly which part is the worst. It's not him. It's the dress.", emotion: "sad" },
      { speaker: "Mirror Chichi", text: "It's standing there in the dress.", emotion: "sad" },
      { speaker: "Chichi", text: "*(quietly)* ...Yeah.", emotion: "emotional" },
      { speaker: "Mirror Chichi", text: "I know. 🙂", emotion: "affectionate" },
    ],
  },

  /**
   * §2.3 — The losing move, and it stays available for the whole act. No
   * timer, no confirmation, no red glow. If pressing it ever feels scary,
   * this beat has failed: it is supposed to feel like a rest.
   */
  theOffer: [
    { speaker: "Mirror Chichi", text: "I can take them. That's what I'm *for*, that's what this whole place is.", emotion: "calm" },
    { speaker: "Mirror Chichi", text: "Every bad night you've had, I've had the copy of it. I'm good at holding them now.", emotion: "gentle" },
    { speaker: "Mirror Chichi", text: "Give me the rest. All of them, permanently.", emotion: "hopeful" },
    { speaker: "Chichi", text: "...What do I have to do?", emotion: "worried" },
    { speaker: "Mirror Chichi", text: "Nothing. Genuinely nothing.", emotion: "gentle" },
    { speaker: "Mirror Chichi", text: "Lie down. That's it. Lie down on your own bed and close your eyes for a minute and let go, and when you get up it'll be gone.", emotion: "affectionate" },
    { speaker: "Mirror Chichi", text: "No more counting. No more three-a-week. No more standing in that room in that dress.", emotion: "gentle" },
  ],

  /** §2.4 — Fires the moment she takes a step toward the bed. Not a second earlier. */
  nienieArrives: {
    interrupt: [
      { speaker: "Nienie", text: "CHICHI — DON'T —", emotion: "urgent" },
      { speaker: "Chichi", text: "*Nienie?*", emotion: "surprised" },
      { speaker: "Mirror Chichi", text: "*(not turning around)* You're early.", emotion: "calm" },
      { speaker: "Nienie", text: "Get away from the bed. Chichi, listen to me, get away from the bed *right now.*", emotion: "urgent" },
      { speaker: "Chichi", text: "What is — how are you here, you're four thousand —", emotion: "frustrated" },
      { speaker: "Nienie", text: "I'm not him. I'm sorry. I'm not him and I'll explain but you have to MOVE.", emotion: "urgent" },
    ],
    whatSheIsTaking: [
      { speaker: "Nienie", text: "She's not taking your nightmares. She's taking your *sleep*.", emotion: "urgent" },
      { speaker: "Nienie", text: "You close your eyes in here and you don't open them. She does.", emotion: "worried" },
      { speaker: "Nienie", text: "She walks out of that door in your body and she goes home, and she is very good at being you.", emotion: "worried" },
      // The one true hit. It is allowed to land and it is not answered.
      { speaker: "Mirror Chichi", text: "*(still calm)* That's not fair. I'd be kind to him.", emotion: "sad" },
      { speaker: "Mirror Chichi", text: "I'd be kinder to him than you've been in a year.", emotion: "sad" },
      { speaker: "Chichi", text: "...", emotion: "emotional" },
      { speaker: "Mirror Chichi", text: "See, you don't even argue.", emotion: "sad" },
      { speaker: "Narrator", text: "She doesn't run. She doesn't have to. She walks, and she is always closer than she should be.", isNarration: true },
    ],
  },

  /**
   * §2.5 — The heart of the act. He's out of breath and he shouldn't be,
   * because he isn't real. He notices, and says nothing about it.
   */
  whyHelping: {
    theQuestion: [
      { speaker: "Chichi", text: "You're — you're hers. Aren't you. You're the copy.", emotion: "worried" },
      { speaker: "Nienie", text: "Yeah.", emotion: "calm" },
      { speaker: "Chichi", text: "Then why?", emotion: "worried" },
      { speaker: "Nienie", text: "Why what?", emotion: "calm" },
      { speaker: "Chichi", text: "*Why are you helping me?* You can't come with me. You know that, right? You can't get out either.", emotion: "emotional" },
      { speaker: "Nienie", text: "I know.", emotion: "sad" },
      { speaker: "Chichi", text: "So what do you get?", emotion: "worried" },
    ],
    theAnswer: [
      { speaker: "Nienie", text: "*(takes a second)*", emotion: "sad", isAction: true },
      { speaker: "Nienie", text: "Nothing. I get nothing.", emotion: "calm" },
      { speaker: "Nienie", text: "I get to have done it.", emotion: "calm" },
      { speaker: "Nienie", text: "Listen — I'm not him. I know I'm not. I'm a room's idea of him.", emotion: "sad" },
      { speaker: "Nienie", text: "But whatever he is, I got made out of it. And it turns out that goes all the way down.", emotion: "loving" },
      // The line the whole game is built around. Nothing else may be this direct.
      { speaker: "Nienie", text: "In every universe, I will love you.", emotion: "loving" },
      { speaker: "Nienie", text: "That's not a nice thing to say. That's just the shape I'm built in. It's the only thing about me that isn't backwards.", emotion: "loving" },
    ],
    // Sentiment needs a floor under it, so he immediately undercuts himself.
    theSelfishHalf: [
      { speaker: "Chichi", text: "...", emotion: "emotional" },
      { speaker: "Nienie", text: "Also.", emotion: "calm" },
      { speaker: "Nienie", text: "If she goes, she's gone. She takes your life and I don't get mine.", emotion: "sad" },
      { speaker: "Nienie", text: "I'd like to keep her. Even like this. Even in here.", emotion: "sad" },
      { speaker: "Nienie", text: "So don't get precious about it. We both want the same thing tonight. 🙂", emotion: "affectionate" },
    ],
  },

  /** §2.6 — He pulls the wardrobe aside. A second door. */
  theDoor: {
    reveal: [
      { speaker: "Nienie", text: "There. Go.", emotion: "determined" },
      { speaker: "Chichi", text: "Where does it go?", emotion: "worried" },
      { speaker: "Nienie", text: "Somewhere she's never been.", emotion: "calm" },
      { speaker: "Nienie", text: "That's the trick, that's the whole trick — she can only copy places you *live* in. She's got your room down to the mug ring.", emotion: "determined" },
      { speaker: "Nienie", text: "But there's a year of you she never got. She can't build it. She can't follow you into it.", emotion: "hopeful" },
      { speaker: "Chichi", text: "...Indonesia.", emotion: "surprised" },
      { speaker: "Nienie", text: "Go and be the person who did that. She can't touch her.", emotion: "loving" },
    ],
    goodbye: [
      { speaker: "Chichi", text: "Come with me.", emotion: "emotional" },
      { speaker: "Nienie", text: "*(smiles)* Chichi.", emotion: "loving", isAction: true },
      { speaker: "Chichi", text: "Don't do that. Don't do the face he does.", emotion: "emotional" },
      { speaker: "Nienie", text: "Then don't ask me things you know the answer to.", emotion: "sad" },
      { speaker: "Nienie", text: "Go. And when you get where you're going — call him. The real one.", emotion: "loving" },
      { speaker: "Nienie", text: "Say the wedding thing out loud.", emotion: "loving" },
    ],
  },

  /**
   * §2.3 — What happens if she takes the offer. Reachable at any time from
   * the moment it's made. Deliberately not a failure screen: she gets exactly
   * what she was promised, and the cost is offscreen.
   */
  lieDown: [
    { speaker: "Narrator", text: "She lies down on her own bed, on the wrong side of it, and closes her eyes.", isNarration: true },
    { speaker: "Mirror Chichi", text: "There. That's all it was.", emotion: "gentle" },
    { speaker: "Narrator", text: "It is the first time in a year that she has not been counting.", isNarration: true },
    { speaker: "Narrator", text: "Somewhere behind her, someone says her name, and is too late.", isNarration: true },
  ],
};

export default CHAPTER2;
