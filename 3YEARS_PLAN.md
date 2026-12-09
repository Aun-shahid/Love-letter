# 3 Years of Us: Anniversary Missions (LDR edition)

She gets a Canva invite, follows the QR code to **/3years**, and plays 20 missions with you **on a video call**. After each round she marks it **won or lost** herself (honor system) and earns hearts, then spends them in a prize shop on real coupons you have to honor.

- **Live (dev):** http://localhost:5173/3years/ (also `/3years<3` → redirects)
- **Code:** [chichi/src/threeyears/](chichi/src/threeyears/), separate from the Act game, which is untouched.
- **Nienie panel:** `/3years/#/admin`, PIN in [config.js](chichi/src/threeyears/config.js) (default `1210`).

---

## 1. The Night (flow)

1. **Canva invite**: the deck ends on a QR code to the site.
2. **The clumsy courier**: a little mail courier walks in with her letter, fumbles it, drops it, and says *"Oops… I guess this was for you, mon ami."* (edit the line in `config.js` → `intro.line`). She taps the letter to open it. To replay it later, go to `/3years/#/invite`.
3. **Invitation**: "Celebrating 3 years of Love and Pain together", a live *days of us* counter ("Miles apart, under the same skyy"), the details (when ur heart desires · in our rooms · comfy PJs, extra points for Spidey PJs), and a **Yes** button. The **No** button runs away.
4. **Rules card**: video call → play → mark won/lost → hearts → prizes → screenshot the coupon to you.
5. **Missions**: 20 cards, filters (Online / On call / Not played), progress bar.
6. **Mission page**: how to play, an **Open ↗** button for website games, then **I won** / **I lost**. A "pinky promise?" confirm stops stray taps.
7. **Prize Shop → My Coupons**: she screenshots a coupon and sends it to you. You mark coupons used in the admin panel.

## 2. The 20 Missions

**Scoring:** win = the hearts on the card, lose = **5** anyway. She can mark a mission again for another round, and every round pays. The quiz is different: she taps a heart for each right answer (5 hearts each).

| # | Mission | Where | Win (hearts) |
|---|---------|-------|-------|
| 1 | **Perceptle** | [perceptle.io](https://perceptle.io/): "Challenge a friend" → share link → compare codes | 30 |
| 2 | **Chess** | [chess.com](https://www.chess.com/): Play a Friend | 50 |
| 3 | **UNO** | [unomultiplayer.me](https://unomultiplayer.me/) | 35 |
| 4 | **Sudoku Race** | [usdoku.com](https://www.usdoku.com/) | 40 |
| 5 | **How Well Do You Know Me?** | On call: 10 questions × 5 | 50 |
| 6 | **Blink Off** | On call: staring contest | 20 |
| 7 | **Letter Bridge** | On call: she picks the first letter, you pick the last; race to a word. First to 5 words wins. | 30 |
| 8 | **Rock Paper Kisses** | On call, best of five | 15 |
| 9 | **Read My Lips** | On call, mic muted | 20 |
| 10 | **Charades** | On call: act out a movie, song or show, no talking | 25 |
| 11 | **Draw & Guess** | On call: you draw, she guesses (3 of 5 wins) | 20 |
| 12 | **Hum That Song** | On call: you hum, she guesses (3 of 5 wins) | 20 |
| 13 | **Two Truths & a Lie** | On call | 20 |
| 14 | **Mind Reader** | On call: predict each other's "would you rather" | 25 |
| 15 | **Don't Laugh** | On call: random stuff from your galleries, one by one. First to 3 laughs loses. | 20 |
| 16 | **Remember When** | On call: you describe a moment, she guesses when and where | 25 |
| 17 | **Extreme Close-Up** | On call: hold an object against the camera, pull it back slowly, guess it early | 20 |
| 18 | **Speed Categories** | On call | 20 |
| 19 | **Who Texted It?** | On call: you read an old message from your chats, she guesses who sent it (7 of 10 wins) | 25 |
| 20 | **Portrait Speedrun** | On call: draw each other in 2 min. Tie goes to her. | 15 |

**Adding links later:** in [missions.js](chichi/src/threeyears/data/missions.js), give any mission `url: 'https://…', site: 'name'` and it gets an **Open ↗** button. Changing `mode` to `'online'` also moves it under the Online filter. Titles, steps and hearts are all in that file. The lose amount is `consolationHearts` in config.js.

## 3. Things *You* Prepare (she can't see these)

**Quiz questions** (you ask them out loud; she taps how many she got right). Some ideas to pick from:
1. Where was our first date / first call?
2. What's my comfort food?
3. What's my biggest fear?
4. What song reminds me of you?
5. What did I want to be as a kid?
6. What's the first thing I noticed about you?
7. What's my dream trip?
8. What's my go-to order at ___?
9. What's my most-used emoji with you?
10. What's the one thing I'd save in a fire?

**Remember When:** pick 5 of your moments, each with a month and a place.
**Who Texted It?:** screenshot or bookmark 10 old messages before the call (a mix of hers and yours) so you're not scrolling live.
**Draw & Guess / Hum That Song:** 5 picks each (you're the one drawing and humming).
**Read My Lips / Charades:** a couple of picks each so you're not stalling.

## 4. Prize Shop (LDR edition)

**Right Now (on the call):** selfie on demand, good for 5 selfies (10), 10 kisses through the screen: a kiss every 10 seconds for 3 minutes (15), I sing you a song (20), bedtime voice note (20), a playlist made for you (25), win-any-argument card (30), dance off (20), lock screen takeover for a month (20), Instagram pfp takeover for a week (25), truth card (25), camera roll raid (30)

**Sent to Your Door:** ask for any gift (100, once)

**Virtual Dates:** movie night, you pick (20), sleep call (30), game night her rules (40), movie night, she picks (50), cook-along date (50), fancy dinner date on call (55)

**Legendary:** Yes Day (160)

**"??? A secret game: coming soon"** is a locked teaser for the Act game. It isn't linked to anything. Delete it from `redeems.js` if you'd rather not tease.

Edit everything in [redeems.js](chichi/src/threeyears/data/redeems.js) (price, limit, blurb, and `kicker` for the line at the top of a coupon).

## 5. Settings

| What | Where |
|------|-------|
| Names, invite title + tagline, when / where / dress code, courier line, PIN, lose hearts | [config.js](chichi/src/threeyears/config.js) |
| Missions: titles, steps, hearts, links | [missions.js](chichi/src/threeyears/data/missions.js) |
| Lines she sees after a round | [cheers.js](chichi/src/threeyears/data/cheers.js) |
| Prizes | [redeems.js](chichi/src/threeyears/data/redeems.js) |

**Icons, not emoji:** every icon comes from [Phosphor](https://phosphoricons.com) (`@phosphor-icons/react`). To change one, find an icon on that site, import it with the `Icon` suffix (e.g. `RocketIcon`) at the top of `missions.js` or `redeems.js`, and set `icon: RocketIcon`. Please keep emoji out of the copy; they make it look cheap.

## 6. Canva Invite: Slide Copy

1. **Cover:** "3 Years of Us" + a split-screen call screenshot (or your favorite photos of each other side by side)
2. **"Chichi, you're cordially invited…"** *Celebrating 3 years of Love and Pain together*
3. **The details:** When: whenever your heart desires · Where: in our rooms, cute n cozy · Dress code: comfy PJs and a hoodie, extra points for Spidey PJs
4. **"Miles apart, under the same sky."** 20 missions. Some online, all on our call. Win hearts.
5. **"Then you spend them."** Selfies on demand, movie nights, and any gift you want at your door. I have to honor every coupon.
6. **"Ready, player one?"** Big QR code to the site + "Scan me"

## 7. Deploying (Dokploy)

- `npm run build` outputs **two pages**: `dist/index.html` (the Act game) and `dist/3years/index.html` (the missions site). `/3years/` works on any static host; inside it, routing uses `#`, so no server rules are needed.
- `/3years<3` redirects automatically in `npm run dev` / `npm run preview`. On Dokploy, put `https://<your-domain>/3years/` in the QR code, or add a redirect rule (`^/3years.*` → `/3years/`).
- Progress is saved in **her** browser (localStorage), so she should use **one device**. You can't see her hearts from your side: ask her to screenshot, or fix things together in the admin panel on her phone.

## 8. Before Tomorrow (checklist)

- [x] Invite copy (title, tagline, when / where / dress code) is in `config.js`
- [ ] Change the admin PIN in `config.js` if you like
- [ ] Write your 10 quiz questions + 5 "Remember When" moments (section 3)
- [ ] Check the prizes: can you deliver everything in "Sent to Your Door"?
- [ ] Send me any other game links you want and I'll wire them in
- [ ] Play through once on your phone, then **reset** in the admin panel
- [ ] Deploy, open `https://<your-domain>/3years/`, make the QR code
- [ ] Build the Canva deck (copy above) with the QR on the last slide
