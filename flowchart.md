# Protocol: Reunion — Decision Flowchart

Big-picture branching. Companion to [script.md](script.md), which holds the
actual words.

**Design rule for this whole document:** a choice only counts if it changes
something the player can *see later*. Everything on this page either changes an
ending, changes what a character says to you, or removes an option you would
otherwise have had. If a choice does none of those, it isn't on this page — it's
flavour, and flavour lives in the script.

---

## How to view this

- **This page** — the diagram below is plain text. It draws itself anywhere,
  no extensions, no setup. Edit it by typing.
- **[flowchart.html](flowchart.html)** — the pretty auto-laid-out version. Right-click
  it in VS Code → *Open with Live Server*, or just double-click it into a browser.
  Editing the diagram there means editing a block of text at the bottom of the
  file; the layout redraws itself.
- **Want the mermaid block in this file to render too?** Install the VS Code
  extension **Markdown Preview Mermaid Support** *(`bierner.markdown-mermaid`)*,
  then `Ctrl+Shift+V`. One click, then every mermaid block in the repo renders.

---

## The whole game at a glance

```text
 ╔═══════════════════════════════════════════════════════════════════════════╗
 ║                        ACT 1  ·  STRASBOURG                               ║
 ╚═══════════════════════════════════════════════════════════════════════════╝

                     ┌────────────────────────────────┐
                     │   NIGHTMARE — the wedding      │
                     │   the room, the dress, 5 metres│
                     └────────────────┬───────────────┘
                                      │
                                      ▼
       ┌──────────────────────────────────────────────────────────────┐
   ┌──▶│  D1   THE BAT'S OFFER                                        │
   │   │  "Bring me three things — I'll take the dreams away"         │
   │   └──────────┬────────────────────────────────────────┬──────────┘
   │       refuse │                                        │ accept
   └──────────────┘                                        │
     loops 3×, he gets quieter each time                   │
                                                           ▼
       ┌──────────────────────────────────────────────────────────────┐
       │  D2   WHICH THREE DOES SHE ACTUALLY TAKE?                    │
       │       earrings 💍    Jonas 🕷    macaron 🧁                     │
       │       ▶ sets  ANCHORS = 0…3   — follows her to the last line │
       └──────────────────────────┬───────────────────────────────────┘
                                  ▼
       ┌──────────────────────────────────────────────────────────────┐
       │  D3   Pet Delice?              ▶ changes nothing, on purpose │
       └──────────────────────────┬───────────────────────────────────┘
                                  │
                        ═════ THE DOOR IN THE WALL ═════
                                  │
 ╔═══════════════════════════════════════════════════════════════════════════╗
 ║                      ACT 2  ·  THE MIRROR ROOM                            ║
 ╚═══════════════════════════════════════════════════════════════════════════╝
                                  ▼
       ┌──────────────────────────────────────────────────────────────┐
       │  D4   READING THE ROOM      (optional · never prompted)      │
       │       the mug ring  ·  the window  ·  the mirror             │
       │       ▶ sets  TELLS = 0…3                                    │
       └────────────┬──────────────────────────────────┬──────────────┘
             0–1    │                                  │    2–3
                    ▼                                  ▼
          meets her COLD                      meets her SUSPICIOUS
       warmer scene, worse position         unlocks 3rd option at D5
                    └─────────────────┬────────────────┘
                                      ▼
  ╔════════════════════════════════════════════════════════════════════════╗
  ║   D5   ★ THE BIG ONE ★                                                 ║
  ║   "Lie down. That's it. Close your eyes for a minute and let go."      ║
  ╠══════════════════╤══════════════════════╤══════════════════════════════╣
  ║   lie down       │   take his hand      │   refuse on her own          ║
  ║                  │   (once he arrives)  │   (needs TELLS ≥ 2)          ║
  ╚═════════╤════════╧═══════════╤══════════╧═════════════╤════════════════╝
            │                    │                        │
            │                    │  ◄─────────────────────┘
            ▼                    ▼
   ╭─────────────────╮      ┌─────────┐
   │   ENDING  B     │      │  CHASE  │
   │   REPLACED      │      └────┬────┘
   ╰─────────────────╯           ▼
            ▲          ┌──────────────────────────────────────────────────┐
            ┊          │  D6   "WHY ARE YOU HELPING ME?"      (optional)  │
            ┊          └────────┬──────────────────────────────┬──────────┘
            ┊              ask  │                              │  don't ask
            ┊                   ▼                              ▼
            ┊     ╭───────────────────────────────╮   he never says it.
            ┊     │ "In every universe,           │   you never find out
            ┊     │  I will love you."            │   it was there.
            ┊     │  ▶ sets HEARD_IT              │
            ┊     ╰───────────────┬───────────────╯            │
            ┊                     └───────────────┬────────────┘
            ┊                                     ▼
            ┊          ┌──────────────────────────────────────────────────┐
            ┊          │  D7   "COME WITH ME"        needs HEARD_IT       │
            ┊          └────────┬──────────────────────────────┬──────────┘
            ┊             just  │                              │  ask twice,
            ┊              go   │                              │  then stay
            ┊                   │                              ▼
            ┊                   │                    ╭───────────────────╮
            ┊                   │                    │    ENDING  D      │
            ┊                   │                    │    BACKWARDS      │
            ┊                   │                    │     · secret ·    │
            ┊                   │                    ╰───────────────────╯
            ┊                   │
 ╔══════════┊═══════════════════════════════════════════════════════════════╗
 ║          ┊             ACT 3  ·  INDONESIA                               ║
 ╚══════════┊═══════════════════════════════════════════════════════════════╝
            ┊                   ▼
            ┊       ┌──────────────────────────────────────────────────────┐
            ┊       │  D8   THE MEMORIES      the door home is visible     │
            ┊       │       the institute · the warung · ⬜ your pick       │
            ┊       │       ▶ sets  MEMORIES = 0…3                         │
            ┊       └───────────────────────────┬──────────────────────────┘
            ┊                                   ▼
            ┊       ┌──────────────────────────────────────────────────────┐
            ┊       │  D9   WHAT SHE SAYS   when Mirror Chichi catches up  │
            ┊       │       menu gated by ANCHORS + MEMORIES               │
            ┊       │       ▶ all four options lead to the same door —     │
            ┊       │         they decide who she was when she left        │
            ┊       └───────────────────────────┬──────────────────────────┘
            ┊                                   │
            ┊                         ═════ THE WAY HOME ═════
            ┊                                   │
            ┊                                   ▼
            ┊       ┌──────────────────────────────────────────────────────┐
            ┊       │  D10   THE CALL          the last input in the game  │
            ┊       └────────┬──────────────────────────────────┬──────────┘
            ┊     call, and  │                                  │  call and talk
            ┊    say the     │                                  │  about anything
            ┊    wedding     │                                  │  else — or don't
            ┊    thing       ▼                                  ▼  call at all
            ┊     ╭───────────────────╮              ╭───────────────────────╮
            ┊     │    ENDING  A      │              │      ENDING  C        │
            ┊     │    MORNING        │              │   THE GREY RECTANGLE  │
            ┊     │   · the letter ·  │              │  safe, and unchanged  │
            ┊     ╰───────────────────╯              ╰───────────────────────╯
            ┊
            ┊
  ┈┈┈┈┈┈┈┈┈┈┴┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
  ┊  THE BED IS ALWAYS THERE.                                              ┊
  ┊  From the moment she makes the offer until the last door — through     ┊
  ┊  the chase, through Indonesia — the "Lie down" prompt never goes away. ┊
  ┊  Press it at any point on this page and you get ENDING B, instantly,   ┊
  ┊  with no confirmation.                                                 ┊
  ┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
```

<details>
<summary><b>Same diagram as mermaid</b> — renders on GitHub, and in VS Code with the mermaid extension</summary>

```mermaid
flowchart TD
    START([Nightmare: the wedding]) --> D1{"D1 — The bat's offer<br/>Accept or refuse?"}

    D1 -->|Refuse| LOOP["She goes back to sleep.<br/>The nightmare restarts.<br/>Bat asks again."]
    LOOP --> D1
    D1 -->|Accept| GATHER

    subgraph ACT1["ACT 1 — Strasbourg"]
        GATHER{"D2 — Which of the three<br/>does she actually take?"}
        GATHER --> ANCHORS["ANCHORS = 0 to 3<br/>this number follows her<br/>all the way to the end"]
        ANCHORS --> D3{"D3 — Pet Delice?"}
        D3 --> DOOR["The door in the wall"]
    end

    DOOR --> MIRROR

    subgraph ACT2["ACT 2 — The Mirror Room"]
        MIRROR{"D4 — Find the tells<br/>before she turns around?"}
        MIRROR -->|"0-1 tells"| MEET_BLIND["Meets Mirror Chichi cold"]
        MIRROR -->|"2-3 tells"| MEET_WISE["Meets her already suspicious"]

        MEET_BLIND --> OFFER
        MEET_WISE --> OFFER

        OFFER{"D5 — THE BIG ONE<br/>Lie down, or take his hand?"}
    end

    OFFER -->|"Lie down"| END_B(["ENDING B — Replaced"])
    OFFER -->|"Run with him"| CHASE

    subgraph ACT2B["ACT 2 — The Chase"]
        CHASE --> D6{"D6 — Ask him why<br/>he's helping you?"}
        D6 -->|"Ask"| KNOWS["Unlocks: 'In every universe,<br/>I will love you'"]
        D6 -->|"Don't"| SILENT["He never says it.<br/>You never find out."]
        KNOWS --> D7
        SILENT --> D7
        D7{"D7 — Ask him to<br/>come with you?"}
    end

    D7 -->|"Ask, then stay"| END_D(["ENDING D — Backwards<br/>secret"])
    D7 -->|"Just go"| INDO

    subgraph ACT3["ACT 3 — Indonesia"]
        INDO{"D8 — Visit the memories,<br/>or head straight for the door?"}
        D8_OUT["MEMORIES = 0 to 3"]
        INDO --> D8_OUT
        D8_OUT --> CONFRONT{"D9 — What she says<br/>when Mirror Chichi catches up"}
        CONFRONT --> LASTDOOR["The way home"]
    end

    LASTDOOR --> D10{"D10 — Call him?"}
    D10 -->|"Call, and say the wedding thing"| END_A(["ENDING A — Morning"])
    D10 -->|"Call, say nothing"| END_C(["ENDING C — The Grey Rectangle"])
    D10 -->|"Don't call"| END_C

    OFFER -.->|"the bed is always there"| END_B
    CHASE -.-> END_B
    INDO -.-> END_B

    style END_A fill:#2d5016,color:#fff
    style END_B fill:#4a1220,color:#fff
    style END_C fill:#3d3520,color:#fff
    style END_D fill:#1a2f4a,color:#fff
    style OFFER fill:#5c1f2e,color:#fff
```

</details>

---

## 🌹 The rose thread — *a choice that spans eight acts*

The template for how every big decision in this game should behave: **chosen in
ignorance, punished before it's repaid, resolved after the player thinks the
game is over.** Full text in [script.md](script.md#the-rose--the-long-payoff).

```text
  ACT 1 ─────────── ACT 2 ──────────────── ACT 8 ─────── ACT 9 ─────── EPILOGUE
                                                                          
  ┌──────────┐    ╭──────────────────╮
  │ take the │───▶│ "Give him        │
  │ rose 🌹  │    │  the rose"       │
  └──────────┘    ╰────┬────────┬────╯
       │               │        │
       │           keep │        │ give
       │               │        │
       │               ▼        ▼
       │        ┌───────────┐  ┌────────────────┐
       │        │ she still │  │  he gives it   │
       │        │ has it    │  │  to HER        │
       │        └─────┬─────┘  └────────┬───────┘
       │              │                 │
       │              │            ╌╌╌╌╌┴╌╌╌╌╌╌╌╌╌╌╌╌╌
       │              │            no feedback. none.
       │              │            for six whole acts.
       │              │            ╌╌╌╌╌┬╌╌╌╌╌╌╌╌╌╌╌╌╌
       │              ▼                 ▼
       │      ╔═══════════════╗  ╔═══════════════════╗
       │      ║ ACT 8 · she   ║  ║ ACT 8 · the crowd ║
       │      ║ sees her      ║  ║ is strangers.     ║
       │      ║ FRIENDS in    ║  ║ she crosses       ║
       │      ║ the crowd     ║  ║ alone.            ║
       │      ╚═══════╤═══════╝  ╚═════════╤═════════╝
       │              │           💔 the player is now
       │              │           certain they got it wrong
       │              ▼                    ▼
       │      ┌───────────────┐  ╔═══════════════════════╗
       │      │ ACT 9 · she   │  ║ ACT 9 · she's had it  ║
       │      │ makes the ask │  ║ six acts. she doesn't ║
       │      └───────┬───────┘  ║ make the ask at all.  ║
       │              │          ╚═══════════╤═══════════╝
       │              ▼                      ▼
       │      ╭───────────────╮  ╭───────────────────────╮
       └─────▶│ EPILOGUE      │  │ EPILOGUE              │
   (never     │ empty glass.  │  │ a rose in a glass.    │
    took it)  │ nobody        │  │ one petal brown — the │
              │ mentions it.  │  │ only thing in that    │
              ╰───────────────╯  │ world getting older.  │
                                 ╰───────────────────────╯
```

> ⭐ **Note where the cost and the reward sit.** Act 8 punishes the kind choice.
> Act 9 repays it. The player spends an entire act believing they made a
> mistake — and that belief is what makes Act 9 land. This is the Bloody Baron
> structure, and every other big choice should be built to this shape.

---

## The decisions

### D1 — The bat's offer ▸ *Act 1.3*

> *"Bring me three things that remind you of him, and I'll take the dreams away."*

| Option | Immediately | Later |
|---|---|---|
| **Accept** | The errand begins | — |
| **Refuse** | She goes back to bed. The nightmare plays again, slightly worse. The bat asks again. | Nothing — this is a soft loop, not an ending |

> 🔧 **Why a loop and not an ending:** refusing the inciting incident isn't a
> choice, it's a decline. But playing the nightmare *a second time* before he
> re-asks makes the acceptance feel like hers. Let her refuse twice. On the
> third the bat gets briefly, uncomfortably sincere: *"Then I'll ask again
> tomorrow. And the night after. I'm very patient and you're very tired."* 🦇

---

### D2 — Which of the three she takes ▸ *Act 1.5* — **the sleeper choice**

Each object is a take/leave. The player will assume it's flavour. It isn't.

**ANCHORS = however many she took (0–3).** This number is the single most
load-bearing variable in the game.

| Anchors | Act 2 — resisting the bed | Act 3 — the confrontation | Ending A quality |
|---|---|---|---|
| **3** | She gets all three refusals | Full speech. She wins outright. | Full letter |
| **2** | Two | She wins, but Mirror Chichi gets the last word | Full letter, one line missing |
| **1** | One | She's barely holding. Mirror Chichi nearly turns her. | Shorter letter |
| **0** | None — the prompt to lie down has **no counter-text at all** | She has nothing to say. She just leaves. | ⬜ needs a bleaker variant |

> 💡 **How this reads in play:** when Mirror Chichi makes an argument, the
> objects in Chichi's pocket are what she answers with. *"One of them's chipped
> and he still —"* etc. With nothing in her pockets she has no evidence that her
> life is worth keeping, and the script should feel exactly that thin.

⬜ **TO WRITE:** the three anchor-rebuttals, one per object.

---

### D3 — Pet Delice ▸ *Act 1.4*

| Option | Later |
|---|---|
| **Pet her** | Delice follows her through every door, including the last one |
| **Don't** | Delice still follows. She's a cat. She does what she likes. |

> 🐈 **Deliberately inconsequential.** Every game needs one choice that doesn't
> matter, so the ones that do can hide among them. Also she's a cat.

---

### D4 — Reading the room ▸ *Act 2.1*

Three tells to find before Mirror Chichi turns around: **the mug ring**, **the
window**, **the mirror**. Optional, missable, no prompt.

| Tells found | Effect |
|---|---|
| **2–3** | Chichi meets her *already knowing* something's wrong. Her dialogue is guarded, and she gets an extra suspicious option at D5. |
| **0–1** | She meets her cold. Warmer scene, worse position. Mirror Chichi's offer is much harder to refuse. |

> This is the "attentive players get a better hand" choice. It should never be
> signposted. Reward looking.

---

### D5 — **THE BIG ONE** ▸ *Act 2.3–2.4*

> *"Lie down. That's it. Lie down and close your eyes for a minute and let go."*

The bed prompt appears the moment she makes the offer and **is never removed** —
not during the chase, not in Indonesia, not at the last door. It follows the
player through the entire rest of the game.

| Option | Result |
|---|---|
| **Lie down** — at any point, ever | → **ENDING B — Replaced.** Immediate. No confirmation dialog, no "are you sure", no red glow. |
| **Take his hand** *(only available once Nienie arrives)* | → the chase, and the rest of the game |
| **Refuse, before he arrives** *(needs 2+ tells at D4)* | She backs off on her own. Mirror Chichi doesn't argue — she just waits. Nienie still arrives. Chichi gets a small dignity that pays off at D9. |

> ☠️ **Rules for this prompt.** It must never feel dangerous. It's a soft button
> that solves her whole problem. It says **Lie down**, not **Give up**. If a
> playtester says *"I nearly pressed it by accident"* — perfect, that's the
> design. If they say *"obviously I wasn't going to press that"* — we've failed
> and it needs to be gentler.

> ⏱️ **The timing gag:** Nienie interrupts on her *first step toward the bed*,
> not on a timer. So the player who commits fastest gets rescued, and the player
> who hesitated gets rescued too — but only the first one ever finds out how
> close it was.

---

### D6 — Why are you helping me? ▸ *Act 2.5*

Optional. Easy to skip. Contains the best line in the game.

| Option | Result |
|---|---|
| **Ask** | Unlocks *"In every universe, I will love you"* — and the selfish half underneath it. Sets `HEARD_IT`. |
| **Don't ask** | He never says it. The player never knows it was there. |

`HEARD_IT` changes:
- D7 becomes available *(you can't ask him to come if you never asked why he stayed)*
- One line in **Ending A**: she repeats it to the real Nienie, who has no idea
  what she's talking about, and says it back anyway
- The whole of **Ending D**

> ❤️ **This is the game's real reward for curiosity.** Hiding your best line
> behind an optional question is a risk — the payoff is that the players who
> find it feel like they earned it. If you'd rather not gamble, promote it to
> mandatory and put something else here.

---

### D7 — Come with me ▸ *Act 2.6* — **secret branch**

Requires `HEARD_IT`.

| Option | Result |
|---|---|
| **Just go** | The intended path. He tells her to call the real one. → Act 3 |
| **Ask him to come** | He refuses. *"Then don't ask me things you know the answer to."* One extra beat, then Act 3. |
| **Ask, refuse to leave, and go back to him** *(requires asking twice)* | → **ENDING D — Backwards** |

> 🔒 **Ending D should be hard to reach by accident and impossible to miss on a
> replay.** It's the "I'd rather have the copy who says it than the real one who
> forgets to" ending. It is not a good ending. It is not punished either. It's
> just a thing some people would genuinely choose, and the game should let them.

---

### D8 — The memories ▸ *Act 3.3*

Three memory spots in Indonesia. The door home is visible from the start.

| Visited | Effect |
|---|---|
| **All 3** | Mirror Chichi arrives to a Chichi who has just spent ten minutes remembering that she's already survived this. Strongest version of D9. |
| **1–2** | Middle |
| **0** — straight to the door | Mirror Chichi catches her at the door. Chichi has nothing prepared. Ending A still reachable, but thin. |

> Pairs with **ANCHORS**. A player who took all three objects *and* visited all
> three memories gets the complete ending. That's six optional actions across an
> hour, none of them signposted — which is a lot to ask, so:

⬜ **DECIDE:** should the *letter itself* visibly change with ANCHORS + memories,
or should it always be complete and only the dialogue thin out? Full letter every
time is kinder for a birthday present. Leaning kinder. ❓

---

### D9 — What she says ▸ *Act 3.4*

Mirror Chichi's last stand. Chichi's reply is a menu, gated by ANCHORS.

| Option | Requires | Tone |
|---|---|---|
| *"You can't take it. It isn't a monster. It's a conversation I've been avoiding."* | ANCHORS ≥ 2 | The true answer |
| *"I did it on my own. That's why it's mine."* | Visited ≥ 1 memory | Defiant |
| *"I hope he's kind to you."* | Always | Merciful — Mirror Chichi doesn't know what to do with it |
| *"..."* — say nothing and walk | Always | Cold. Changes Ending A's opening line. |

> **All four lead to the same place.** The choice sets the *emotional register* of
> the ending, not the ending itself. Not every branch needs to fork the plot —
> some just need to decide who she was when she left.

---

### D10 — The call ▸ *Ending*

The last input in the game. A phone on the bedside table.

| Option | Ending |
|---|---|
| **Call, and tell him about the wedding** | → **ENDING A — Morning** |
| **Call, talk about anything else** | → **ENDING C — The Grey Rectangle** |
| **Don't call. Go back to sleep.** | → **ENDING C — The Grey Rectangle** |

> 🎯 **This is the thesis restated as a button.** The mirror world offered to
> remove the nightmare for free. The real fix is eleven awkward minutes on the
> phone at six in the morning. She escaped the easy version in Act 2 — D10 asks
> whether she'll actually do the hard one.

---

## The endings

| | Ending | How | Feels like |
|---|---|---|---|
| 🟩 | **A — Morning** | Refuse the bed → get home → make the call → say the wedding thing | Earned. The letter. |
| 🟥 | **B — Replaced** | Lie down. Any time. | Gentle horror. Doesn't hurt. Never hurts again. |
| 🟨 | **C — The Grey Rectangle** | Get home safely, say nothing | Safe and unchanged. She'll have the dream again on Thursday. |
| 🟦 | **D — Backwards** | Ask him why, ask him to come, then stay | Not good. Not punished. Somebody will pick it and mean it. |

⬜ **TO WRITE:** Endings C and D. Only A and B have text so far *(see
[script.md](script.md))*.

> **Ending C is the one that'll sting**, and it's the one most first-time players
> will get if we're not careful. Watch the difficulty on D10 — if "say the
> wedding thing" reads as obviously-correct, C never happens and we've wasted an
> ending. If it reads as *scary*, C happens too often. Aim for the player to
> hesitate with the cursor over it.

---

## Flag ledger

Everything the game needs to remember. Maps onto `useGameStore`.

| Flag | Set by | Read by |
|---|---|---|
| `anchors` (0–3) | D2 | D5 counter-text, D9 menu, Ending A letter |
| `tellsFound` (0–3) | D4 | D5 third option, Mirror Chichi's opening tone |
| `heardIt` | D6 | D7 availability, Ending A callback, Ending D |
| `memoriesVisited` (0–3) | D8 | D9 menu, Ending A letter |
| `refusedAlone` | D5 third option | D9 — she gets a line about having already said no once |
| `finalWords` | D9 | Ending A opening line |
| `petDelice` | D3 | Nothing. On purpose. |

> 🔧 **Implementation note:** the existing store already has `collectibles` and a
> `flags` object — `anchors` is just `hasAllCollectibles()` generalised to a
> count. Most of this is a rename away from working.

---

## Choices that are deliberately NOT in this game

- **No timers on anything.** Nothing is lost by thinking about it.
- **No fail states.** She gets caught, frightened, set back. She is never
  punished, and there is no death. It's a birthday present.
- **No obviously-evil option.** Every choice on this page is defensible. Lying
  down is *restful*. Staying with Mirror Nienie is *loving*. Not calling is
  *reasonable at six in the morning*. If a choice reads as the wrong one, it
  isn't a choice.
- **No stat checks or hidden dice.** Everything is legible in hindsight. A player
  who gets Ending C should be able to point at the moment.
- **No "are you sure?"** anywhere. Especially not on the bed.
