# Protocol: Reunion — Script

A birthday gift for Chichi, from Nienie.

This file is the source of truth for the *words* and the *beats*. Code follows
this, not the other way round.

**Status key** — ✅ built · 🟡 written, not wired · ⬜ needs writing · ❓ needs your call

**Action log convention** — every playable beat gets a line like this:

> `ACT` — what the player physically does
> `LOG` — what gets written to the in-game journal, if we have one *(see Open Question 5)*

---

## Premise

Chichi is French. She lives in Strasbourg. She has been having the same
nightmare for weeks, and tonight a bat in her bedroom offers to take it away
forever — all she has to do is gather three things that remind her of her love,
and walk through a door that isn't hers.

Behind the door is her room, reversed. And in it, something wearing her own face
that would very much like to swap places.

**The theme, stated once so we never say it out loud again:** you cannot give
away the part of your life that hurt you without giving away the part of you
that survived it.

---

## THE NIGHTMARE

The engine of the whole game. She's had it for weeks. It runs like this:

Their wedding day. The room is full of people. Nienie is *right there*, across
it, and he doesn't look at her once. He's with his family — laughing, easy,
belonging — and every time she moves toward him the room puts someone between
them. Her side of the room is empty. Nobody says anything cruel. Nobody has to.

She is the most alone she has ever been, on the best day of her life, in a white
dress, in a room full of people, five metres from her husband.

**Writing rules for the nightmare:**
- It is never scary. It is *lonely*. No monsters, no distortion, no blood.
- Nienie is never cruel in it. He is just **elsewhere**, cheerfully.
- The horror is entirely the distance across one room.
- It should rhyme with the real long distance — the game's real ache is that
  four thousand miles and five metres feel identical.
- ❓ **Open Question 1:** did this happen, or is it a fear of something that
  hasn't happened yet? Written below as *she is replaying something real*.
  Tell me if it's the other one and I'll re-cut it.

---

## Cast

| Who | What they are | Voice |
|---|---|---|
| **Chichi** | Her. French, Strasbourg. Curly hair, laughs too early. Left-handed *(this matters — see Act 2)*. | Present tense, funny under stress, notices small wrong details before big ones. Occasional French. |
| **Nienie** | Him. Real, far away, tired. Hurt her once without meaning to. | Apologetic, self-deprecating, falls asleep mid-sentence. Barely appears — that's the point. |
| **The Bat** | Cute in a way that is slightly wrong. Talks. Makes the offer. | Cheerful, brisk, oddly formal. Never once lies. Never once tells the whole truth either. Ends lines with 🦇. |
| **Delice** | Her cat. Here. Uncomplicated. | Actions only, in italics. Never explains. |
| **Mirror Chichi** | Her, reversed. Wants out. Wants *her life*. | Chichi's exact voice — warmer, slower, more patient. Says the kind thing every time. |
| **Mirror Nienie** | Him, reversed. Belongs to Mirror Chichi. Helps her anyway. | The real one's warmth without the tiredness. Sadder than he lets on. |
| **Mimi** | A tailless green cat, in Indonesia. | Actions only. Louder than Delice. Rude. |

> 🕯️ **Writer's note — Delice.** Delice is gone in real life. The game never says
> so, never hints, never gets solemn about her. She is simply *there*, being a
> cat, and Chichi is happy to see her. That's the whole gift. Do not put a single
> sad line on this cat. If you find yourself writing one, delete it.

---

## The three things

Chichi gathers three objects that remind her of her love. Each is loved
*because* something is wrong with it — a joke in Act 1, the win condition in
Act 2.

| Thing | The flaw | The memory |
|---|---|---|
| **Tooth earrings** | One is chipped — the **left** one | ⬜ needs the Nienie memory |
| **Jonas** — a spider | Seven legs, two years, fine about it | ⬜ needs the Nienie memory |
| **A macaron** | Cracked down the middle | ⬜ needs the Nienie memory |

⬜ **TO WRITE:** one line each on *why this reminds her of him*. The bat asked
for things that remind her of her love — right now they're just her things. Two
sentences each and the whole act gets ten times warmer.

> ❓ **Open Question 2:** keep these three, or swap for real objects from your
> actual life? These are already coded and drawn, so swapping costs art — but
> real ones would hit harder. Your call.

---

# ACT 1 — Strasbourg ✅ *(mostly built, needs a rewrite pass)*

*Her real bedroom. Night. The last honest room in the game.*

### 1.1 The nightmare, then waking ⬜ *needs writing*

Open **inside** the dream — we play thirty seconds of it before the title of the
act. She should have to walk toward him and not get there.

> `ACT` — Player walks toward Nienie across a crowded room. Guests slide into
> the gap. He never turns around. After ~20s of failing, the screen goes white.
> `LOG` — *"You dreamed about the wedding again."*

Then:

> **CHICHI:** ...
> **CHICHI:** Same one. Third time this week.
> **CHICHI:** He wasn't even *mean*. That's the stupid part. Nobody was mean to me.
> **CHICHI:** He was just over there. With his family. Laughing.
> **CHICHI:** And I stood in the middle of my own wedding and I couldn't get across the room.
> **CHICHI:** 906 days. I've started counting them in my sleep.

> 🔧 Existing shipped lines are more generic ("I had that nightmare again", "the
> one where he's right there and I can't reach"). They still work — the version
> above just names it. Pick one register and I'll make the file match.

### 1.2 The bat ✅

Cute. Wrong. Upside down and far too interested in her.

> *NARRATOR:* There is a bat in the room.
> *NARRATOR:* It is not flying. It is hanging perfectly still, and it is watching her.
> *NARRATOR:* It has been watching her for some time.

> `ACT` — Player walks to the bat and presses **E**.
> `LOG` — *"There's a bat in your room. It doesn't seem bothered."*

> **CHICHI:** ...You're upside down.
> **CHICHI:** You're upside down and you're looking right at me.
> **BAT:** Bonsoir. 🦇
> **CHICHI:** *(long pause)*
> **CHICHI:** ...Bonsoir?
> **BAT:** You've been sleeping badly.
> **CHICHI:** How do you —
> **BAT:** Everyone in this building sleeps badly, but you do it the loudest. 🦇

⬜ **TO WRITE:** the *"big surprise"* beat needs about four more lines of Chichi
refusing to accept a talking bat before she gives in. It's the only comedy
break in the game — take the space.

### 1.3 The offer ⬜ *needs rewriting — this is the hinge*

The bat's deal, and it must sound like a kindness:

> **BAT:** I can take them off you. The dreams. All of them, permanently.
> **CHICHI:** ...You can't.
> **BAT:** I said what I said. 🦇
> **CHICHI:** What's the catch?
> **BAT:** There's an errand.
> **BAT:** Bring me three things that remind you of him. Your love. Whatever that means to you.
> **CHICHI:** Which three?
> **BAT:** If I have to tell you what they are — they aren't yours.
> **BAT:** Go and look. You'll know them when you touch them. 🦇

> 🔎 **The bat is not lying.** Getting rid of the nightmare *is* on the table.
> The method is what he leaves out. Never let him say anything untrue — he's
> only ever guilty of not finishing sentences.

⬜ **TO WRITE:** one line where the bat gets briefly, genuinely serious and
Chichi doesn't notice. Something like *"— and Chichi. Whatever's on the other
side wearing a friendly face: count what's yours."* Plant it and move on.

### 1.4 Delice ✅

> `ACT` — Player finds Delice on the rug. **E** to pet.
> `LOG` — *"Delice is here. Of course she is."*

> **CHICHI:** Delice!
> **CHICHI:** Bonjour monsieur pussycat!
> **DELICE:** Meow ✨
> **DELICE:** *is staring at the wall. Has been for some time.*
>
> ▸ **Pet Delice?** → *Yes 💕* / *No*
>
> **DELICE:** Purrr... 💕
> **DELICE:** *headbutts your hand, then looks at the wall again*

### 1.5 Gathering the three ✅

> `ACT` — Player searches the wardrobe, the table, and under the bed. Each yields
> one object and a take/leave choice.
> `LOG` — *"Took the tooth earrings. One of them's chipped."* / *"Took Jonas."* /
> *"Took the macaron. Cracked down the middle."*

**Wardrobe — tooth earrings**
> **CHICHI:** My tooth earrings.
> **CHICHI:** One of them's chipped. It's been chipped since the night I got them.
> ⬜ *(+ the Nienie memory line)*
> ▸ *Take them 💍 / Leave them*

**Table — Jonas**
> **CHICHI:** Jonas. My little friend.
> **CHICHI:** He's only got seven legs. He's had seven legs for two years and he's fine about it.
> ⬜ *(+ the Nienie memory line)*
> ▸ *Take him 🕷️ / Leave him*

**Under the bed — the macaron**
> **CHICHI:** A macaron. Under the bed. Of course.
> **CHICHI:** Cracked right down the middle. Still good though.
> ⬜ *(+ the Nienie memory line)*
> ▸ *Take it 🧁 / Leave it*

Returning short:
> **BAT:** Not yet. 🦇
> **BAT:** You're still missing something you'd cry about.

All three:
> **BAT:** ...Oh. 🦇
> **BAT:** All three, and I never said a word.
> **BAT:** Good. That's how I know they'll hold.

### 1.6 The door ✅

> `ACT` — The bat crosses to the far wall. A door appears where there was no door.
> Player presses **E** to open it.
> `LOG` — *"There's a door in your wall now."*

> *NARRATOR:* The bat drops from the beam, crosses the room, and settles against the bare wall.
> *NARRATOR:* Where it touches, the wallpaper goes soft, and then it goes deep.
> *NARRATOR:* The wood is cold. The grain runs the wrong way. The paint is a colour she has never owned.
> **CHICHI:** That's not — there's no door there. There has never been a door there.
> *NARRATOR:* It is exactly where her door isn't. It fits the frame it made.
> *NARRATOR:* And the passage behind it is longer than the wall is thick.
> **BAT:** I can't come with you. I want to. I can't. 🦇
> **BAT:** If anything over there is *perfect* — it's lying.

> `ACT` — Player walks into the passage. Delice follows without being asked.
> `LOG` — *"You went through. Delice came too."*

**END OF ACT 1.**

---

# ACT 2 — The Mirror Room ⬜ *this is the new act — everything below is a draft for you to cut up*

*Her bedroom. Reversed. The bed is on the wrong side, and so is everything else.*

> 🎯 **Design spine:** the tell is not "perfect vs broken." The mirror world
> **keeps** every flaw and puts it on the wrong side. That's better than Coraline's
> buttons because it's quieter, and because it means *the flaws still matter* —
> which is the whole theme.

### 2.1 Arrival ⬜

> `ACT` — Player steps out into the mirrored bedroom. Movement is normal;
> everything else is flipped.
> `LOG` — *"Your room. Backwards."*

> *NARRATOR:* The passage lets her out into her own bedroom.
> *NARRATOR:* She knows it instantly, the way you know a word before you've read it.
> *NARRATOR:* And then she doesn't.
>
> **CHICHI:** The bed's on the wrong side.
> **CHICHI:** The bed is on the *wrong side.*
> **CHICHI:** No — no, the window's moved too. The wardrobe. The door I came in by.
> **CHICHI:** ...It's all here. It's all just — the other way round.

**The three tells, in order of subtlety:**

1. `ACT` **Examine the desk.** → *"The ring where I put my mug. It's on the right. I'm left-handed."* — she notices the small one first.
2. `ACT` **Examine the window.** → *"That's Strasbourg. That's my street. Read backwards."* — the signage is reversed.
3. `ACT` **Examine the mirror.** → *"...In the mirror, everything's the right way round."* — the only correct thing in the room is the reflection. Because she's inside one.

> `LOG` — *"The only thing in this room that isn't backwards is the mirror."*

⬜ **TO WRITE:** two more examine-beats for flavour. Cheap and high value —
players will click everything.

### 2.2 The other Chichi ⬜

She is standing where the light is best. She has been waiting a while and she's
not going to mention it.

> `ACT` — She turns around. Player has no control for this beat.
> `LOG` — *"There's someone in your room. She has your face."*

> **???:** You made it.
> **CHICHI:** ...
> **???:** Don't be scared. God, please don't be scared, I've been so worried about you.
> **CHICHI:** You're —
> **MIRROR CHICHI:** I know.
> **MIRROR CHICHI:** Take your time. I had a long time to get used to you. You've had four seconds.

She is *good* at this. She should be immediately, disarmingly likeable.

> **MIRROR CHICHI:** The wedding one, right? The one where he's across the room.
> **CHICHI:** How do you —
> **MIRROR CHICHI:** Because I have it too. Every night. I've had it longer.
> **MIRROR CHICHI:** I know exactly which part is the worst. It's not him. It's the dress.
> **MIRROR CHICHI:** It's standing there in the dress.
> **CHICHI:** *(quietly)* ...Yeah.
> **MIRROR CHICHI:** I know. 🙂

### 2.3 The offer ⬜

> **MIRROR CHICHI:** I can take them. That's what I'm *for*, that's what this whole place is.
> **MIRROR CHICHI:** Every bad night you've had, I've had the copy of it. I'm good at holding them now.
> **MIRROR CHICHI:** Give me the rest. All of them, permanently.
> **CHICHI:** ...What do I have to do?
> **MIRROR CHICHI:** Nothing. Genuinely nothing.
> **MIRROR CHICHI:** Lie down. That's it. Lie down on your own bed and close your eyes for a minute and let go, and when you get up it'll be gone.
> **MIRROR CHICHI:** No more counting. No more three-a-week. No more standing in that room in that dress.

> `ACT` — A prompt appears over the bed: **Lie down.** It stays there for the
> rest of the act. It is never disabled. The player can take it at any time.
> `LOG` — *"She says all you have to do is lie down."*

> ☠️ **This is the losing move and it must stay available forever.** No timer, no
> "are you sure", no red glow. Just a soft button that solves everything. If it
> ever feels *scary* to press, we've failed — it should feel like a rest.

### 2.4 Nienie arrives ⬜

Right at the moment she moves toward the bed. Not a second earlier.

> `ACT` — Player takes one step toward the bed → hard interrupt, control locked.
> `LOG` — *"Someone shouted."*

> **NIENIE:** CHICHI — DON'T —
> **CHICHI:** *Nienie?*
> **MIRROR CHICHI:** *(not turning around)* You're early.
> **NIENIE:** Get away from the bed. Chichi, listen to me, get away from the bed *right now.*
> **CHICHI:** What is — how are you here, you're four thousand —
> **NIENIE:** I'm not him. I'm sorry. I'm not him and I'll explain but you have to MOVE.
>
> **NIENIE:** She's not taking your nightmares. She's taking your *sleep*.
> **NIENIE:** You close your eyes in here and you don't open them. She does.
> **NIENIE:** She walks out of that door in your body and she goes home, and she is very good at being you.
> **MIRROR CHICHI:** *(still calm)* That's not fair. I'd be kind to him.
> **MIRROR CHICHI:** I'd be kinder to him than you've been in a year.
> **CHICHI:** ...
> **MIRROR CHICHI:** See, you don't even argue.

> 💡 **The gut-punch is that she's not wrong.** Mirror Chichi should land one true
> hit and let it sit. Never let her be a monster — she wants a life, and she has
> a decent case for deserving one.

> `ACT` — Chase. Player runs, Nienie leads, Mirror Chichi does not run — she
> walks, and she's always closer than she should be.
> `LOG` — *"You ran."*

### 2.5 Why he's helping her ⬜ — *the heart of the act*

Somewhere she can't be followed for a minute. He's out of breath and he
shouldn't be, because he isn't real, and he notices that and says nothing.

> **CHICHI:** You're — you're hers. Aren't you. You're the copy.
> **NIENIE:** Yeah.
> **CHICHI:** Then why?
> **NIENIE:** Why what?
> **CHICHI:** *Why are you helping me?* You can't come with me. You know that, right? You can't get out either.
> **NIENIE:** I know.
> **CHICHI:** So what do you get?
>
> **NIENIE:** *(takes a second)*
> **NIENIE:** Nothing. I get nothing.
> **NIENIE:** I get to have done it.
>
> **NIENIE:** Listen — I'm not him. I know I'm not. I'm a room's idea of him.
> **NIENIE:** But whatever he is, I got made out of it. And it turns out that goes all the way down.
> **NIENIE:** In every universe, I will love you.
> **NIENIE:** That's not a nice thing to say. That's just the shape I'm built in. It's the only thing about me that isn't backwards.

Then, because sentiment needs a floor under it, the selfish half:

> **CHICHI:** ...
> **NIENIE:** Also.
> **NIENIE:** If she goes, she's gone. She takes your life and I don't get mine.
> **NIENIE:** I'd like to keep her. Even like this. Even in here.
> **NIENIE:** So don't get precious about it. We both want the same thing tonight. 🙂

> ❤️ **"In every universe, I will love you"** is the line the whole game is built
> around. Nothing else in the script may be that direct. Everything else earns
> it by comparison.

### 2.6 The door ⬜

> `ACT` — He pulls a wardrobe / a rug / a poster aside. A second door.
> `LOG` — *"He found you another door."*

> **NIENIE:** There. Go.
> **CHICHI:** Where does it go?
> **NIENIE:** Somewhere she's never been.
> **NIENIE:** That's the trick, that's the whole trick — she can only copy places you *live* in. She's got your room down to the mug ring.
> **NIENIE:** But there's a year of you she never got. She can't build it. She can't follow you into it.
> **CHICHI:** ...Indonesia.
> **NIENIE:** Go and be the person who did that. She can't touch her.
>
> **CHICHI:** Come with me.
> **NIENIE:** *(smiles)* Chichi.
> **CHICHI:** Don't do that. Don't do the face he does.
> **NIENIE:** Then don't ask me things you know the answer to.
> **NIENIE:** Go. And when you get where you're going — call him. The real one. Say the wedding thing out loud.
> **CHICHI:** I don't know what the wedding thing is.
> **NIENIE:** You do. You've just never said it to someone who can answer back.

> `ACT` — Player goes through. Delice goes first, without being asked.
> `LOG` — *"You left him there. He wanted you to."*
>
> 🌹 **Before she goes — if she's carrying the rose, she can give it to him.**
> See **[THE ROSE](#the-rose--the-long-payoff)** below. It's the longest-running
> thread in the game and it starts here.

**END OF ACT 2.**

⬜ **TO WRITE:** the losing branch. If the player ever presses **Lie down** —
before Nienie arrives, or during the chase, or at the very end — Mirror Chichi
gets what she wants. See *Ending B* below.

---

# ACT 3 — Indonesia ⬜ *proposal — this is me guessing, tear it up*

*Evening. Hot. It has just rained. Motorbikes somewhere. The whole act smells
like wet pavement and frying oil.*

She lived here for a year, on her own, four thousand miles from Strasbourg, on
an internship at the French institute. She was twenty-something and alone in a
country where she couldn't read the signs, and she was **fine.** She was better
than fine.

> 🎯 **What this act is for:** Act 2 says *she can't follow you into a place she
> never lived.* Act 3 is Chichi walking around inside the proof that she has
> already survived being alone. She doesn't need rescuing from loneliness. She's
> done a whole year of it and enjoyed most of it.

### 3.1 Arrival ⬜

> `ACT` — Player steps out of the door into a warm street at dusk. Full colour
> after two acts of one bedroom. No threat on screen.
> `LOG` — *"Jakarta. Or somewhere like it. It's evening and it's just rained."*

> *NARRATOR:* The air hits her like a wet towel and she laughs out loud before she can stop it.
> **CHICHI:** Oh my god.
> **CHICHI:** Oh my *god*, it's the smell. It's the — it's the rain on the road smell.
> **CHICHI:** I lived here. I actually lived here.
> **CHICHI:** I was twenty-three and I could not read a single sign and I was so *happy*.

### 3.2 Mimi ⬜

> `ACT` — A tailless green cat is sitting on a warm scooter seat, in the way.
> `LOG` — *"There's a green cat. She has no tail. She has opinions."*

> **CHICHI:** ...Mimi?!
> **CHICHI:** Mimi! Mademoiselle! You are *green*, you are still completely green —
> **MIMI:** *does not get up. Does not intend to get up. This is her scooter.*
> **CHICHI:** Fine. Fine, I'll walk around.
> **MIMI:** *watches her go past, then follows at a distance, as if it were her idea*

> 🐈 Mimi is the anti-Delice. Delice is serene and follows you. Mimi is
> aggressively unbothered and makes you follow *her*. Never explain the green.

⬜ **TO WRITE / ❓ Open Question 3:** what's the green? A real thing about the
real Mimi, or memory colouring it wrong? Either works — the second gives us a
free line about how memory gets details wrong *and keeps them anyway*, which is
thematically perfect. Your call.

### 3.3 Three places, three memories ⬜ *(structural echo of Act 1)*

Mimi leads her to three spots. Each one is a thing she did alone and did well.
No puzzle, no threat — just walking and remembering. This is the **exhale** of
the whole game.

| Place | The memory | Beat |
|---|---|---|
| ⬜ The institute | Teaching / working in a language that wasn't hers | ⬜ |
| ⬜ A warung / food stall | The night she ordered right and the auntie laughed at her | ⬜ |
| ⬜ ⬜ *(your pick)* | ⬜ | ⬜ |

⬜ **I need real details from you here.** This act only works with true things —
a street, a dish, a colleague's name, the one word of Indonesian she still says
by accident. Give me five real memories and I'll write the act around them.

> `ACT` — Player visits all three. Each triggers a short memory beat.
> `LOG` — *"You remembered the thing with the ..."*

### 3.4 She catches up anyway ⬜

Mirror Chichi arrives — but wrong. She can't render this place. The street
behind her is unfinished; she is standing in a Strasbourg-shaped hole in the
middle of Indonesia and she knows it.

> **MIRROR CHICHI:** This isn't fair.
> **CHICHI:** No.
> **MIRROR CHICHI:** I don't have this. There's a whole year and I don't have *any* of it.
> **MIRROR CHICHI:** Why would you keep this from me.
> **CHICHI:** I didn't keep it from you. You just weren't there.
> **CHICHI:** I did it on my own. That's the entire thing that it is. That's why it's mine.

And the actual refusal — she gives back the offer:

> **MIRROR CHICHI:** I would have taken it all. The wedding. Every bad night. You'd never have had to feel it again.
> **CHICHI:** I know. I nearly let you.
> **CHICHI:** But that room, and that dress, and being five metres from him and not able to get across —
> **CHICHI:** — that's not a nightmare you *took* from me. That's just a bad day I had, that I'm still angry about, that I've never once said to him out loud.
> **CHICHI:** You can't take it. It isn't a monster. It's a conversation I've been avoiding.
> **MIRROR CHICHI:** ...
> **CHICHI:** Go home. I hope he's kind to you. He will be — he's built that way. All the way down.

⬜ **TO WRITE — her last line.** Mirror Chichi should get one final shot that is
**true**, that Chichi can't rebut, and that she walks away from anyway.
Candidates:

- *"He'll do it again. Not on purpose. He'll do it again in ten years at somebody's funeral and you'll be right back in that room."*
- *"You're going to call him and he's going to be asleep."*
- *"I was you with the hurt taken out. You should look at what was left."*

The third one is the best and also the meanest. Probably that one.

### 3.5 The way home ⬜

> `ACT` — Mimi leads her to the last door. Delice and Mimi look at each other.
> Nothing is made of it.
> `LOG` — *"Mimi walked you to the door. Then she left, obviously."*

---

# THE ROSE — the long payoff 🌹

*The single longest thread in the game. Set up in Act 2, punished in Act 8,
repaid in Act 9, and finished in the epilogue after the letter.*

> 🌹 **What it is.** Nienie sent Chichi flowers on her birthday — he couldn't get
> them to her himself, four thousand miles, so he put them **in her friends'
> hands** and they arrived anyway. That's the object. Love delivered by proxy,
> across a distance, because the direct route was closed.
>
> Which is exactly what Chichi does with it here.

### 🌹 A · The giving — *end of Act 2*

He's shown her the door. He's refused to come. She's about to leave.

> `ACT` — A prompt appears while she's standing at the door: **Give him the rose.**
> No explanation. Easy to walk past.
> `LOG` — *"You gave him the rose."*

> **CHICHI:** Wait.
> **CHICHI:** Here.
> **NIENIE:** ...What?
> **CHICHI:** Take it.
> **NIENIE:** Chichi — it's one of your three. You've got a long way to go and you've only got three.
> **CHICHI:** I know exactly what it is.
> **CHICHI:** He couldn't get it to me. Four thousand miles, he couldn't put it in my hand.
> **CHICHI:** So he put it in somebody else's hands and it got there anyway.
> **CHICHI:** *(holding it out)* So put it in somebody's hands.
> **NIENIE:** ...
> **NIENIE:** She doesn't deserve it.
> **CHICHI:** Nobody deserves anything. That isn't what it's for.

Then — and this matters — **we cut away.** She never sees what he does with it.

> *NARRATOR:* She goes through the door.
> *NARRATOR:* She does not look back, so she does not see him still standing there holding it, working out how on earth he's going to say it.

> 🎯 **Do not confirm anything here.** No music sting, no "he will remember
> this", no glow. The player gives away a third of their loadout for a warm
> feeling and gets **no feedback at all** for the next six acts. That silence is
> the entire trick.

### 🌹 B · The cost — *Act 8, the wedding*

She's in the room. The dress. The crowd. Him across it, cheerfully elsewhere.

**With the rose** she'd have seen her friends in that crowd — the ones who
carried the flowers to her, who were *always* in that room, who she has spent a
year remembering as absent.

**She gave it away. So the crowd is strangers.**

> *NARRATOR:* She looks for a face she knows.
> *NARRATOR:* There isn't one. There's a room of very nice people who are having a lovely time.
> **CHICHI:** ...Okay.
> **CHICHI:** Okay. On my own, then.
> *NARRATOR:* She starts walking.

> 💔 **This is where the player thinks they made a mistake, and they must be
> allowed to sit in that for a whole act.** It's the hardest crossing in the
> game. She does it anyway, with nobody, because she decided to. Don't soften
> it and don't hint that it pays off.

### 🌹 C · The repayment — *Act 9, the mirror room*

Mirror Chichi has had it for six acts. She's different, and Chichi has no idea why.

> `ACT` — She's waiting, as always. There's a glass of water on the dresser with
> something in it.
> `LOG` — *"She kept it."*

> **MIRROR CHICHI:** You gave him a flower.
> **CHICHI:** ...
> **MIRROR CHICHI:** He gave it to me. Took him four days to work out how to say it. He's not good at that.
> **MIRROR CHICHI:** Yours probably isn't either.
> **CHICHI:** ...No. He really isn't.
>
> **MIRROR CHICHI:** It's the only thing in here that came from somewhere else.
> **MIRROR CHICHI:** Everything else in this whole world, I made. Out of you. Every cup. Every chair. That entire street outside the window that stops after forty metres.
> **MIRROR CHICHI:** All of it is a copy of something of yours.
> **MIRROR CHICHI:** And then there's that.
>
> **MIRROR CHICHI:** One petal's gone brown.
> **MIRROR CHICHI:** Did you know that? It's going brown, and I can't stop it, and I don't want to.
> **MIRROR CHICHI:** It's the only thing in this entire world that has ever been allowed to change.

And then she doesn't make the ask. The whole game has been building to her ask
and she doesn't make it.

> **MIRROR CHICHI:** I'm not going to ask you for your life.
> **CHICHI:** ...
> **MIRROR CHICHI:** Oh, don't look so relieved. I nearly did. I had it completely worked out — I had it worked out before you even got here.
> **MIRROR CHICHI:** And then somebody gave me something.
> **MIRROR CHICHI:** Turns out that was most of it. That was most of what the whole plan was *for*.
>
> **MIRROR CHICHI:** Go home, Chichi.
> **MIRROR CHICHI:** Say the thing about the wedding. You know he'll listen. That's the stupid part — you've always known he'd listen.

> 🖤 **The antagonist is disarmed by a gift, not by an argument.** She spent ten
> acts wanting a life and it turns out what she actually wanted was for *one
> thing in the world to have been given to her instead of copied by her.*

### 🌹 D · The epilogue — *after the letter*

Plays after **Ending A**, after the letter, after the player thinks it's over.

> `ACT` — No input. Forty seconds. Then credits.

> *NARRATOR:* Somewhere behind a wall, in a room that is exactly the wrong way round, there is a rose in a glass of water.
> *NARRATOR:* One petal has gone brown. Nobody has moved it. Nobody is going to.
>
> **MIRROR NIENIE:** You've looked at that thing about nine hundred times.
> **MIRROR CHICHI:** Nine hundred and six.
> **MIRROR NIENIE:** *(laughs)*
> **MIRROR CHICHI:** Shut up.
>
> *NARRATOR:* Nobody got out. That was never on the table.
> *NARRATOR:* It is four in the afternoon in that room, and the light is gold, and it is going to be four in the afternoon there forever.
> *NARRATOR:* And for the first time since it was made — one small thing in it is getting older.

> ⬜ **If she never gave the rose:** the epilogue still plays, and the glass is
> empty. Same room, same gold light, same two people, nothing on the dresser.
> Nobody says anything about it. **Write this version too** — it's four lines and
> it's the thing that makes the other version mean something.

---

### 🌹 Why this is the best choice in the game

| | |
|---|---|
| **Both options are defensible** | Keeping it is *correct*. It's her rose, from her actual love, and it's the key to her worst memory. |
| **You choose in total ignorance** | Nothing tells you the rose matters in Act 8, or that Mirror Chichi can be reached at all. |
| **The cost lands before the reward** | Punished in Act 8, repaid in Act 9. The player believes they got it wrong for an entire act. **This is the Bloody Baron structure exactly.** |
| **It closes a door permanently** | No take-backs, no second rose. |
| **It's about who she is** | Not tactics. She gives away a third of her strength to two people who did not ask to exist and cannot ever get out. |
| **It rhymes with the true thing** | The rose was always a gift passed through someone else's hands. She does it again, in the other direction. |

> 🌹 **And it answers the open question about the rose's flaw:** **one petal has
> gone brown.** In a world where nothing decays because nothing is real, a dying
> petal is proof it came from somewhere true — and Mirror Chichi keeps it
> *because* it's dying. The game's whole thesis, landing on the antagonist:
> **the real one is always the one that's damaged.**

---

# ENDING A — Morning ⬜ *proposal*

> `ACT` — She wakes up in her own bed. The room is the right way round. Player
> checks the bed side, the window, the mug ring — all correct.
> `LOG` — *"Your room. The right way round."*

> *NARRATOR:* She wakes at four minutes past six with the light coming in on the correct side.
> *NARRATOR:* There is no door in the wall. There is a faint grey rectangle where a picture used to hang, and there has never been a picture there.
> **CHICHI:** *(checking)* Bed. Window. Mug ring — left. Left. Good.
> **DELICE:** *is asleep on her feet, and has been all night, obviously*

Then the actual ending: **she makes the call.**

> `ACT` — A phone on the bedside table. **E** to call him. This is the last
> input in the game.
> `LOG` — *"You called him."*

> **NIENIE:** *(thick with sleep)* ...mnh. Chichi? What time — oh no. Oh NO, I fell asleep, I wanted to be the first one to say it —
> **NIENIE:** I'm four minutes late. I had ONE job.
> **CHICHI:** *(crying, and did not decide to)*
> **NIENIE:** — hey. Hey. What? What happened?
> **CHICHI:** Can I tell you something about the wedding.
> **NIENIE:** ...Okay.
> **CHICHI:** I don't want you to fix it. I don't want you to be sorry for an hour. I just want you to know it and then still be there.
> **NIENIE:** Okay.
> **CHICHI:** Okay.
> *NARRATOR:* She tells him. It takes eleven minutes. He does not interrupt once, and he does not fall asleep, and afterwards he is quiet for a long time.
> **NIENIE:** ...I didn't know.
> **CHICHI:** I know you didn't.
> **NIENIE:** I'd have crossed the room.
> **CHICHI:** I know.
> **NIENIE:** Joyeux anniversaire, Chichi. 🎂
> **NIENIE:** I made you something. It's not perfect.
> **CHICHI:** Good.

**→ THE REAL LETTER** *(`config.js` → `REAL_LETTER` — late, crooked, written by
a tired person, admits there's a bug in the game)*

> 🔧 The existing letter is good but predates this story. It'll want a pass to
> reference the wedding day and Indonesia instead of the old "painted world"
> material.

---

# ENDING B — She lies down ⬜

*Available from the second Mirror Chichi makes the offer until the last door.
No warning, no confirmation.*

> `ACT` — Player presses **Lie down**.
> `LOG` — *"You lay down."*

> **MIRROR CHICHI:** There you go.
> **MIRROR CHICHI:** There you go, that's it, that's all it was.
> *NARRATOR:* She is so gentle about it. That is the worst part. She is so, so gentle.
> *NARRATOR:* It does not hurt.
> *NARRATOR:* It never hurts again.
>
> *NARRATOR:* Somewhere on the other side of a wall, a phone rings at four minutes past six, and someone who is very good at being you picks it up.
> **DELICE:** *is sitting by the door. Has not moved. Is waiting for you.*

**→ THE PAINTED LETTER** *(`config.js` → `PAINTED_LETTER`)* — reframe it: this is
the letter the **real** Nienie writes to the girl who replaced her. It is warmer
than the real one. It is better in every way. He will never know.

> The cat is the only mercy — Delice never took the deal and she'll wait forever.
> Replay is the way out.

---

# What changed from the old draft

| Retired | Why |
|---|---|
| The Other One with button eyes | Replaced by Mirror Chichi. Doppelgänger-of-*her* is scarier and more personal than a fake boyfriend. |
| The three ghosts behind the mirror | Their job (teaching "find the broken one") is gone — Mirror Chichi has no perfect copies to spot. Salvageable as a Mirror Room set-dressing beat if you want them. |
| "Find the broken one" puzzles | Superseded by the mirrored-flaw tell. Nothing is perfect here; it's on the wrong side. |
| The painted-house / golden-afternoon chapter | Cut. The mirror room does the job in half the time. |
| Chapter 5 confrontation speech | Mostly cut, but **"a mirror only ever agrees"** now works *literally*. Reassign it to Chichi in 3.4 if you want it. |

**Salvaged wholesale:** the Shadow's warnings (retune as the bat's plant), the
petals-when-wrong visual, both letters, the three objects, "he waits exactly as
long as she needs and not one second of it costs him anything" — that line is
too good to lose and now belongs to **Mirror Chichi**.

---

# Open questions

1. **The wedding — memory or fear?** Written as a real thing she's replaying.
2. **The three objects** — keep earrings/Jonas/macaron, or swap for real ones?
3. **Mimi's green** — real, or memory getting it wrong?
4. **Indonesia specifics** — I need five true details (a street, a dish, a
   colleague, a word, one bad day) or Act 3 will read generic.
5. **"Log actions"** — I've written an action log into every beat of this script.
   Did you also want it *in the game* — a little journal panel that fills in as
   she goes? It'd be about an hour of work and it would carry the memories in
   Act 3 nicely. Say the word.

---

# Rules for writing more of this

- **Nobody lies.** Not the bat, not Mirror Chichi. Everything either of them says
  is true. They win on facts and lose on the thing facts can't reach.
- **Mirror Chichi is never a monster.** She wants a life. She has a case. The
  horror is that she'd probably be good at it.
- **Nobody explains the theme.** Chichi gets one speech (3.4) and that's the
  budget. Everywhere else it's objects and rooms.
- **The nightmare is lonely, never scary.** No distortion, no monsters. Just a
  room she can't get across.
- **Flaws are affection.** Seven legs. Cracked down the middle. Four minutes
  late. Every real thing here is loved *because* something's wrong with it.
- **No deaths, no failures, no game overs.** She gets frightened and set back.
  She is never punished. It's a birthday present.
- **Delice never speaks and never gets a sad line.** Mimi never speaks and never
  gets a nice one.
