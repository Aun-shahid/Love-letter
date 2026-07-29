/**
 * Dialogue Data for "Protocol: Reunion"
 *
 * Structure: ACT -> SCENE -> CHARACTER -> INTERACTION_ID -> Lines[]
 *
 * Story: a fairy tale in three acts. Act 1 is warm. Act 2 is not.
 * See STORY.md for the prose version.
 */

import { CONFIG } from './config';
import { CHAPTER2 } from './chapter2';

const DAYS = CONFIG.daysTogether;

export const dialogues = {
  // ============================================
  // ACT 1: THE LAND OF LOVE (Chichi's bedroom, Strasbourg)
  // ============================================
  act1: {
    opening: {
      chichi: {
        wakeUp: [
          { speaker: "Chichi", text: "...", emotion: "sleepy" },
          { speaker: "Chichi", text: "I had that nightmare again.", emotion: "sad" },
          { speaker: "Chichi", text: "The one where he's right there, and I can see him, and I just... can't reach.", emotion: "longing" },
          { speaker: "Chichi", text: `${DAYS} days. I've started counting them in my sleep.`, emotion: "longing" },
          { speaker: "Chichi", text: "I miss him.", emotion: "sad" },
        ],
      },
      narrator: {
        theBat: [
          { speaker: "Narrator", text: "There is a bat in the room.", isNarration: true },
          { speaker: "Narrator", text: "It is not flying. It is hanging perfectly still, and it is watching her.", isNarration: true },
          { speaker: "Narrator", text: "It has been watching her for some time.", isNarration: true },
        ],
      },
    },

    // The painted door — the way out, and the way in.
    paintedDoor: {
      chichi: {
        firstLook: [
          { speaker: "Chichi", text: "That's... not mine. I didn't paint that.", emotion: "surprised" },
          { speaker: "Chichi", text: "It's flat. It's just paint on the wall — look, you can see the brushstrokes.", emotion: "confused" },
          { speaker: "Chichi", text: "So why is the handle warm?", emotion: "worried" },
        ],
        locked: [
          { speaker: "Chichi", text: "It won't open. Not yet.", emotion: "frustrated" },
          { speaker: "Bat", text: "GOOD. 🦇", emotion: "worried" },
        ],
        ownDoor: [
          { speaker: "Chichi", text: "My door. Stairs, hallway, the street, Strasbourg.", emotion: "calm" },
          { speaker: "Chichi", text: "All of it exactly where I left it. All of it four thousand miles from him.", emotion: "longing" },
          { speaker: "Chichi", text: "...The bat is still watching me.", emotion: "worried" },
        ],
      },
    },

    batEncounter: {
      bat: {
        blockDoor: [
          { speaker: "Chichi", text: "...You're awake. You're looking right at me.", emotion: "worried" },
          { speaker: "Bat", text: "You're not ready. 🦇", emotion: "concerned" },
          { speaker: "Chichi", text: "Ready for WHAT?", emotion: "confused" },
          { speaker: "Bat", text: "Don't ask me that. Ask the room.", emotion: "worried" },
          { speaker: "Bat", text: "Take your essentials. Three of them.", emotion: "determined" },
          { speaker: "Chichi", text: "That's not an answer. Which three?", emotion: "frustrated" },
          { speaker: "Bat", text: "If I have to tell you what they are — they aren't yours.", emotion: "worried" },
          { speaker: "Bat", text: "Go and look. You'll know them when you touch them.", emotion: "determined" },
        ],
        stillMissing: [
          { speaker: "Bat", text: "Not yet. 🦇", emotion: "concerned" },
          { speaker: "Bat", text: "You're still missing something you'd cry about.", emotion: "worried" },
        ],
        allowExit: [
          { speaker: "Bat", text: "...Oh. 🦇", emotion: "surprised" },
          { speaker: "Bat", text: "You found them. All three, and I never said a word.", emotion: "happy" },
          { speaker: "Bat", text: "Good. That's how I know they'll hold.", emotion: "determined" },
          { speaker: "Bat", text: "I can't come with you. I want to. I can't.", emotion: "sad" },
          { speaker: "Bat", text: "One last thing, and then I'll shut up forever:", emotion: "determined" },
          { speaker: "Bat", text: "If anything over there is PERFECT — it's lying.", emotion: "worried" },
        ],
        afterCatAppears: [
          { speaker: "Bat", text: "Oh — oh thank god. 🦇", emotion: "happy" },
          { speaker: "Bat", text: "Delice. You're going with her.", emotion: "concerned" },
          { speaker: "Delice", text: "*does not blink*", emotion: "mystical", isAction: true },
          { speaker: "Bat", text: "Then she has a chance. Go on. Both of you.", emotion: "happy" },
        ],
      },
    },

    catEncounter: {
      chichi: {
        noticeCat: [
          { speaker: "Chichi", text: "!", emotion: "surprised" },
          { speaker: "Chichi", text: "Oh you! I didn't notice you!", emotion: "surprised" },
          { speaker: "Chichi", text: "Bonjour monsieur pussycat.", emotion: "affectionate" },
        ],
        meetDelice: [
          { speaker: "Chichi", text: "Delice!", emotion: "surprised" },
          { speaker: "Chichi", text: "Bonjour monsieur pussycat!", emotion: "affectionate" },
        ],
      },
      delice: {
        introduction: [
          { speaker: "Delice", text: "Meow ✨", emotion: "calm" },
          { speaker: "Delice", text: "*is staring at the door. Has been for some time.*", emotion: "mystical", isAction: true },
          {
            speaker: "Chichi",
            text: "Pet Delice?",
            emotion: "affectionate",
            choices: [
              { id: 'petYes', text: 'Yes 💕' },
              { id: 'petNo', text: 'No' },
            ],
          },
        ],
        // NOTE: ActOne reads catEncounter.delice.interaction.pet — keep it nested here.
        interaction: {
          pet: [
            { speaker: "Delice", text: "Purrr... 💕", emotion: "happy" },
            { speaker: "Delice", text: "*headbutts your hand, then looks at the door again*", emotion: "calm", isAction: true },
          ],
        },
      },
    },

    furnitureInteraction: {
      wardrobe: {
        takeEarrings: [
          { speaker: "Chichi", text: "My tooth earrings.", emotion: "nostalgic" },
          { speaker: "Chichi", text: "One of them's chipped. It's been chipped since the night I got them.", emotion: "affectionate" },
          {
            speaker: "Chichi",
            text: "Take them with me?",
            emotion: "thoughtful",
            choices: [
              { id: 'takeYes', text: 'Take them 💍' },
              { id: 'takeNo', text: 'Leave them' },
            ],
          },
        ],
      },
      table: {
        takeSpider: [
          { speaker: "Chichi", text: "Jonas. My little friend.", emotion: "affectionate" },
          { speaker: "Chichi", text: "He's only got seven legs. He's had seven legs for two years and he's fine about it.", emotion: "amused" },
          {
            speaker: "Chichi",
            text: "Should I bring him along?",
            emotion: "thoughtful",
            choices: [
              { id: 'takeYes', text: 'Take him 🕷️' },
              { id: 'takeNo', text: 'Leave him' },
            ],
          },
        ],
      },
      bed: {
        takeMacaron: [
          { speaker: "Chichi", text: "A macaron. Under the bed. Of course.", emotion: "surprised" },
          { speaker: "Chichi", text: "Cracked right down the middle. Still good though.", emotion: "amused" },
          {
            speaker: "Chichi",
            text: "This could be useful for the journey.",
            emotion: "thoughtful",
            choices: [
              { id: 'takeYes', text: 'Take it 🧁' },
              { id: 'takeNo', text: 'Leave it' },
            ],
          },
        ],
      },
    },

    doorUnlocked: {
      narrator: {
        description: [
          { speaker: "Narrator", text: "The bat drops from the beam, crosses the room, and settles on her door handle.", isNarration: true },
          { speaker: "Narrator", text: "It does not say anything else.", isNarration: true },
          { speaker: "Narrator", text: "The wood goes cold. The grain runs the wrong way. The paint is a colour she has never owned.", isNarration: true },
          { speaker: "Chichi", text: "That's... that's not my door.", emotion: "worried" },
          { speaker: "Narrator", text: "It is exactly where her door was. It is the same size. It fits the same frame.", isNarration: true },
          { speaker: "Narrator", text: "And the passage behind it is longer than the wall is thick.", isNarration: true },
          { speaker: "Narrator", text: "Something down there smells like her grandmother's kitchen.", isNarration: true },
        ],
      },
    },
  },

  // Chapter 2 lives in its own module — see data/chapter2.js
  act2: CHAPTER2,

  // ============================================
  // LATER CHAPTERS — drafted, not yet wired.
  // The ghosts, the "find the broken one" puzzles, the confrontation and both
  // endings. Kept here so the writing survives; chapters 3-5 will draw on it.
  // ============================================
  laterDraft: {
    entering: {
      narrator: {
        description: [
          { speaker: "Narrator", text: "She comes out into her own bedroom.", isNarration: true },
          { speaker: "Narrator", text: "Except better.", isNarration: true },
          { speaker: "Narrator", text: "The light is the exact gold of four in the afternoon. Someone has been cooking for hours.", isNarration: true },
        ],
      },
      chichi: {
        reaction: [
          { speaker: "Chichi", text: "This is my room.", emotion: "confused" },
          { speaker: "Chichi", text: "This is my room and everything in it is... right. Nothing's out of place.", emotion: "worried" },
          { speaker: "Chichi", text: "Nothing is EVER all in place.", emotion: "worried" },
        ],
      },
    },

    // First meeting with the Other One
    theOther: {
      meeting: [
        { speaker: "???", text: "Chichi. You're just in time.", emotion: "happy" },
        { speaker: "Chichi", text: "Nienie —!", emotion: "overjoyed" },
        { speaker: "Chichi", text: "...", emotion: "confused" },
        { speaker: "Chichi", text: "Your eyes.", emotion: "worried" },
        { speaker: "The Other One", text: "What about them?", emotion: "calm" },
        { speaker: "Narrator", text: "They are buttons. Black, sewn on with neat little crosses of thread.", isNarration: true },
        { speaker: "The Other One", text: "You're staring. Sit! Eat. It's your birthday.", emotion: "happy" },
        { speaker: "The Other One", text: "There's a Zinger. Hot wings. Large fries. All of it, exactly how you like it.", emotion: "happy" },
        { speaker: "Chichi", text: "...How do you know that.", emotion: "worried" },
        { speaker: "The Other One", text: "I've been watching for a very long time. 🙂", emotion: "calm" },
      ],
      offerEarly: [
        { speaker: "The Other One", text: "Stay.", emotion: "calm" },
        { speaker: "The Other One", text: "There's nothing over there but counting. I checked.", emotion: "calm" },
        { speaker: "The Other One", text: `${DAYS} days. I know the number too. I know all your numbers.`, emotion: "calm" },
        { speaker: "The Other One", text: "Here, you'd never wait. Not one night. Not one hour.", emotion: "happy" },
        { speaker: "The Other One", text: "I don't sleep, Chichi. I would never make you wait.", emotion: "calm" },
      ],
      theNeedle: [
        { speaker: "The Other One", text: "There's just one small thing first.", emotion: "calm" },
        { speaker: "Narrator", text: "He puts a needle on the table. Then a spool of black thread. Then two black buttons, shining like wet stones.", isNarration: true },
        { speaker: "The Other One", text: "It's only so you can see properly.", emotion: "calm" },
        { speaker: "The Other One", text: "It doesn't hurt. It's only so you can see me the way I see you.", emotion: "calm" },
      ],
      // The fork. This is the cheat path.
      theChoice: [
        {
          speaker: "The Other One",
          text: "So. What will it be?",
          emotion: "calm",
          choices: [
            { id: 'refuse', text: '✋ No. Give me back my things.' },
            { id: 'accept', text: '🖤 ...Okay. I\'ll stay.' },
          ],
        },
      ],
      caught: [
        { speaker: "The Other One", text: "There you are.", emotion: "calm" },
        { speaker: "The Other One", text: "Don't run from me. I'm not chasing you. I'm just always where you're going.", emotion: "calm" },
        { speaker: "Delice", text: "*HISSES*", emotion: "mystical", isAction: true },
        { speaker: "Narrator", text: "The cat puts itself between them. The Other One takes one step back, and smiles about it.", isNarration: true },
      ],
      angry: [
        { speaker: "The Other One", text: "You're taking my things.", emotion: "worried" },
        { speaker: "The Other One", text: "I made all of this for you. Every single piece of it. For YOU.", emotion: "frustrated" },
        { speaker: "The Other One", text: "And you're pulling it apart looking for something BROKEN.", emotion: "frustrated" },
      ],
    },

    // The three ghosts behind the mirror — they teach you the rule
    ghosts: {
      firstMeeting: [
        { speaker: "Narrator", text: "There are three girls behind the mirror. They are thin as tracing paper.", isNarration: true },
        { speaker: "Narrator", text: "Where their eyes should be, there are buttons. Behind the buttons, there is nothing at all.", isNarration: true },
        { speaker: "First Ghost", text: "He found me at a wedding. I was the only one not dancing.", emotion: "sad" },
        { speaker: "Second Ghost", text: "He found me in a hospital corridor. I was the one nobody had called.", emotion: "sad" },
        { speaker: "Third Ghost", text: "He found me on a night bus. He already knew my name.", emotion: "sad" },
        { speaker: "Chichi", text: "What happened to you?", emotion: "worried" },
        { speaker: "First Ghost", text: "He loved us.", emotion: "calm" },
        { speaker: "Second Ghost", text: "Perfectly.", emotion: "calm" },
        { speaker: "Third Ghost", text: "Until there was nothing left of us to love.", emotion: "sad" },
      ],
      theRule: [
        { speaker: "Chichi", text: "Then how do I beat him?", emotion: "determined" },
        { speaker: "First Ghost", text: "He cheats. And a cheat can always be beaten. Listen.", emotion: "wise" },
        { speaker: "First Ghost", text: "He made all of this — but he has never once made a thing that was NEW.", emotion: "wise" },
        { speaker: "Second Ghost", text: "He cannot invent. He can only copy.", emotion: "wise" },
        { speaker: "Third Ghost", text: "And here is the thing about copies —", emotion: "wise" },
        { speaker: "Third Ghost", text: "He cannot paint a FLAW. He doesn't understand them. He thinks they're mistakes.", emotion: "wise" },
        { speaker: "First Ghost", text: "He took three things from you. He made copies. Perfect ones.", emotion: "wise" },
        { speaker: "Second Ghost", text: "Find the broken one. Every time. The chipped one. The cracked one. The one missing a leg.", emotion: "wise" },
        { speaker: "Chichi", text: "...The real one is the one that's damaged.", emotion: "emotional" },
        { speaker: "Third Ghost", text: "The real one is ALWAYS the one that's damaged.", emotion: "wise" },
        { speaker: "First Ghost", text: "Take back all three and there'll be nothing left holding the paint to the wall.", emotion: "encouraging" },
      ],
      hint: [
        { speaker: "First Ghost", text: "Look closer. The perfect ones are his.", emotion: "wise" },
        { speaker: "Second Ghost", text: "Find the flaw. The chip, the crack, the missing leg.", emotion: "wise" },
      ],
      afterAll: [
        { speaker: "First Ghost", text: "You have them. All three.", emotion: "joyful" },
        { speaker: "Second Ghost", text: "Go. The door is where you came in. RUN.", emotion: "encouraging" },
        { speaker: "Third Ghost", text: "And Chichi — don't listen to the last thing he says.", emotion: "worried" },
        { speaker: "Third Ghost", text: "It will be true. That's what makes it dangerous.", emotion: "sad" },
      ],
    },

    // Puzzle flavour — one entry per item
    puzzles: {
      earrings: {
        intro: [
          { speaker: "Narrator", text: "Four pairs of tooth earrings, laid out on velvet. Identical.", isNarration: true },
          { speaker: "Chichi", text: "Three of these are his. One of them is mine.", emotion: "determined" },
        ],
        wrong: [
          { speaker: "Narrator", text: "The earrings come apart into petals in her hand.", isNarration: true },
          { speaker: "The Other One", text: "Careful. 🙂", emotion: "calm" },
        ],
        right: [
          { speaker: "Chichi", text: "There. Chipped, right on the edge.", emotion: "joyful" },
          { speaker: "Chichi", text: "You couldn't do it, could you? You couldn't bring yourself to break one.", emotion: "determined" },
          { speaker: "Narrator", text: "Somewhere above them, a crack opens in the ceiling. Grey light comes through.", isNarration: true },
        ],
      },
      spider: {
        intro: [
          { speaker: "Narrator", text: "Jonas sits on the table. And beside him, Jonas. And beside him, Jonas.", isNarration: true },
          { speaker: "Chichi", text: "Okay. That's deeply upsetting.", emotion: "worried" },
        ],
        wrong: [
          { speaker: "Narrator", text: "It goes to petals. All eight legs of it.", isNarration: true },
          { speaker: "Chichi", text: "Eight. That's how I know. That's how I know every time.", emotion: "determined" },
        ],
        right: [
          { speaker: "Chichi", text: "Seven legs. Hi, Jonas.", emotion: "affectionate" },
          { speaker: "Chichi", text: "He gave you eight. He thought he was doing you a favour.", emotion: "sad" },
          { speaker: "Narrator", text: "The wallpaper peels back from the corner of the room, and underneath it is canvas.", isNarration: true },
        ],
      },
      macaron: {
        intro: [
          { speaker: "Narrator", text: "A tower of macarons. Flawless. Every one a perfect little moon.", isNarration: true },
          { speaker: "Chichi", text: "Mine was cracked down the middle.", emotion: "determined" },
        ],
        wrong: [
          { speaker: "Narrator", text: "Petals. Pink ones, this time.", isNarration: true },
          { speaker: "The Other One", text: "Please stop.", emotion: "sad" },
        ],
        right: [
          { speaker: "Chichi", text: "Cracked. Right down the middle.", emotion: "joyful" },
          { speaker: "Narrator", text: "The house makes a sound like a held breath being let go.", isNarration: true },
        ],
      },
    },

    // The confrontation — after all three are recovered
    confrontation: {
      lines: [
        { speaker: "Narrator", text: "He does not turn into a monster. He gets smaller. That is all.", isNarration: true },
        { speaker: "The Other One", text: "I would never have made you wait.", emotion: "sad" },
        { speaker: "Chichi", text: "...I know.", emotion: "emotional" },
        { speaker: "The Other One", text: "Then STAY. Why won't you stay? I am the same. I am the same in every way that you can SEE.", emotion: "frustrated" },
        { speaker: "Chichi", text: "Because he says no to me.", emotion: "emotional" },
        { speaker: "The Other One", text: "...What?", emotion: "confused" },
        { speaker: "Chichi", text: "He argues. He gets things wrong. He's tired sometimes and it isn't about me and I have to just — let him be tired.", emotion: "emotional" },
        { speaker: "Chichi", text: "He falls asleep in the middle of sentences. He makes me wait. He makes me COUNT.", emotion: "sad" },
        { speaker: "Chichi", text: "You'd never make me count. But that's not because you love me more.", emotion: "determined" },
        { speaker: "Chichi", text: "It's because there's nobody on the other side of it. Loving you would be like loving a mirror.", emotion: "determined" },
        { speaker: "Chichi", text: "A mirror only ever agrees.", emotion: "determined" },
        { speaker: "Chichi", text: "You painted a life. He's LIVING one. With me in it.", emotion: "emotional" },
        { speaker: "Chichi", text: "That's the only difference there is. And I'll take the one that hurts.", emotion: "determined" },
      ],
      escape: [
        { speaker: "Narrator", text: "The house begins to come apart into petals.", isNarration: true },
        { speaker: "Narrator", text: "RUN. Get to the door.", isNarration: true },
      ],
    },

    // If she takes the deal — the painted ending
    painted: {
      accept: [
        { speaker: "The Other One", text: "...Oh, Chichi.", emotion: "overjoyed" },
        { speaker: "The Other One", text: "Thank you. Thank you thank you thank you.", emotion: "overjoyed" },
        { speaker: "Narrator", text: "He is so gentle about it. That is the worst part. He is so, so gentle.", isNarration: true },
        { speaker: "Narrator", text: "It does not hurt.", isNarration: true },
        { speaker: "Narrator", text: "It never hurts again.", isNarration: true },
      ],
      afterLetter: [
        { speaker: "Narrator", text: "It's a beautiful letter.", isNarration: true },
        { speaker: "Narrator", text: "It's the most beautiful letter anyone has ever written to you.", isNarration: true },
        { speaker: "Narrator", text: "And somewhere underneath it, very quietly, something is wrong with it — and you can't find what.", isNarration: true },
        { speaker: "Delice", text: "*is sitting by the door. Has not moved. Is waiting for you.*", emotion: "mystical", isAction: true },
      ],
    },
  },

  // ============================================
  // ACT 3: THE REUNION
  // ============================================
  act3: {
    arrival: {
      narrator: {
        description: [
          { speaker: "Narrator", text: "She comes out through her own bedroom wall at four minutes past midnight.", isNarration: true },
          { speaker: "Narrator", text: "Which means she was gone no time at all. Which is how these things go.", isNarration: true },
          { speaker: "Narrator", text: "The wall behind her is blank plaster. No door. Only a faint grey rectangle, like a picture was taken down.", isNarration: true },
          { speaker: "Narrator", text: "And somewhere far away, the sound of waves.", isNarration: true },
        ],
      },
      chichi: {
        reaction: [
          { speaker: "Chichi", text: "...Delice? We made it. We actually made it.", emotion: "emotional" },
          { speaker: "Delice", text: "*yawns. Utterly unbothered. Was never worried.*", emotion: "calm", isAction: true },
        ],
      },
    },

    approach: {
      chichi: {
        reaction: [
          { speaker: "Chichi", text: "There he is.", emotion: "emotional" },
          { speaker: "Chichi", text: "He's asleep. On a beach. In JEANS.", emotion: "amused" },
          { speaker: "Chichi", text: "Of course he is. Of course he is.", emotion: "affectionate" },
          { speaker: "Narrator", text: "His eyes are shut. You cannot see them.", isNarration: true },
          { speaker: "Narrator", text: "Go and wake him up.", isNarration: true },
        ],
      },
    },

    reunion: {
      nienie: {
        wakeUp: [
          { speaker: "Nienie", text: "...mnh.", emotion: "sleepy" },
          { speaker: "Nienie", text: "Chichi? Wha— what time is it. Oh no. Oh NO, I fell asleep, I wanted to be the first —", emotion: "confused" },
          { speaker: "Nienie", text: "I'm four minutes late. I'm so sorry. I had ONE job.", emotion: "sad" },
          { speaker: "Narrator", text: "His eyes are brown. Tired. Ordinary. Entirely his.", isNarration: true },
          { speaker: "Chichi", text: "*bursts into tears*", emotion: "emotional", isAction: true },
          { speaker: "Nienie", text: "— hey. Hey. What? What happened, are you okay?", emotion: "worried" },
        ],
      },
      chichi: {
        response: [
          { speaker: "Chichi", text: "Say something wrong.", emotion: "emotional" },
          { speaker: "Nienie", text: "...What?", emotion: "confused" },
          { speaker: "Chichi", text: "Disagree with me. About anything. Right now. Please.", emotion: "emotional" },
          { speaker: "Nienie", text: "...Okay, you're being extremely weird.", emotion: "confused" },
          { speaker: "Nienie", text: "And also I still think you're wrong about that film.", emotion: "amused" },
          { speaker: "Chichi", text: "*laughs so hard she has to sit down*", emotion: "joyful", isAction: true },
        ],
      },
      together: {
        ending: [
          { speaker: "Nienie", text: "Joyeux anniversaire, Chichi. 🎂", emotion: "loving" },
          { speaker: "Nienie", text: "I made you something. It's not perfect.", emotion: "affectionate" },
          { speaker: "Chichi", text: "Good.", emotion: "loving" },
        ],
      },
    },
  },
};

// Helper to fetch a dialogue sequence safely
export const getDialogue = (act, scene, character, interactionId) => {
  try {
    const found = dialogues[act][scene][character][interactionId];
    if (!found) throw new Error('missing');
    return found;
  } catch {
    console.warn(`Dialogue not found: ${act}.${scene}.${character}.${interactionId}`);
    return [];
  }
};

export const ACT1_DIALOGUES = dialogues.act1;
export const ACT2_DIALOGUES = dialogues.act2;
export const ACT3_DIALOGUES = dialogues.act3;

export default dialogues;
