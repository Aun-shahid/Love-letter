# Room asset library

Every tilesheet available for building rooms, in one place, so pieces can be
mixed freely. The renderer addresses all of them the same way — by **pixel
rect** (`px: [x, y, w, h]`) plus a sheet name — so mixing sheets in one room
costs nothing.

Sheet names used in `src/data/roomLayouts.js` map to these files.

---

## What's in each

| file | size | tile | contains | style |
|---|---|---|---|---|
| `lpc-furniture.png` | 512x448 | 32 | beds, **wardrobes**, bookshelves, chests of drawers, tables, chairs, curtains, plants, doors, stoves, lamps | LPC, medieval-ish, warm wood |
| `lpc-floors.png` | 1024x2048 | 32 | 100+ floors: floorboards, parquet, brick, stone, tile — plus complete standalone rugs | LPC |
| `lpc-walls.png` | 2048x3072 | 32 | 300+ wall autotile sets, ceiling trims | LPC |
| `limezu-interiors.png` | 512x2848 | 32* | kitchen units, shop shelving, fireplaces, a few beds, a world-map poster, desks | Modern, soft/rounded |
| `limezu-rooms.png` | 544x736 | 32 | wall + floor material swatches (8 wall colours, 5 floor patterns) | Modern |
| `cc0-modern-houses.png` | 768x512 | **16** | mostly exterior building facades; small interior cluster (TV, bookshelf, sofa, plants, fridge, bath) | Modern, flat |
| `mem-midcentury.png` | 576x480 | **16** | **beds, desks, office chairs, dressers, bookshelves, sofas, rugs, posters, plants, lamps** | Midcentury modern — **currently in use** |
| `mem-midcentury-walls.png` | 576x384 | **16** | doors + window/trim pieces (no wall or floor fill) | Midcentury modern |
| `mem-stylish.png` | 464x448 | **16** | kitchen units, appliances, wardrobes w/ clothes, electronics, rugs | Modern, dark/sleek |
| `mem-stylish-modular.png` | 320x256 | **16** | modular sofas, shelving, windows | Modern |
| `mem-classic.png` | 352x352 | **16** | classic/traditional furniture | Traditional |
| `../cave/lpc-caves.png` | 352x192 | 32 | cave walls, ridges, mouth openings; rock-floor autotile | LPC — for the cave scene |

\* LimeZu objects are **not** tile-aligned — they sit at arbitrary pixel
offsets. Always measure a rect before using one (see below).

---

## Known-good picks

Verified by rendering, not guessed.

**LPC furniture** (`lpc-furniture.png`, tile coords x32):
- wardrobe `(9,1) 1x2` — the good one
- chest of drawers `(11,4) 1x2`
- bookshelf `(13,4) 1x2`
- study desk `(12,10) 1x2`
- chair `(7,3) 1x1`
- table + chair `(4,6) 2x2`
- bed `(14,6) 2x3` — needs h=3 or the headboard clips
- plant `(7,7) 1x2`
- lamp `(11,6) 1x1`
- door `(10,12) 1x2`

**LPC floors** (`lpc-floors.png`):
- floorboards `(1,42)` · parquet `(3,42)` · warm planks `(7,42)`
- wall material: cream stone `(12,53)` · sage `(12,56)` · grey `(12,60)`
- complete rug: pixel rect `[584, 72, 80, 80]` (ornate red/gold)

**Midcentury** (`mem-midcentury.png`, PIXEL rects) — the current room:
- bed `[165, 192, 54, 64]` · alt beds `[230,196,54,60]` `[288,197,64,59]`
- desk `[1, 217, 46, 38]` · plain desk `[65, 217, 46, 38]`
- office chair (mustard) `[70, 152, 36, 39]` · black `[6, 139, 36, 51]`
- tall dresser `[4, 380, 41, 67]`
- bookshelf w/ plant `[97, 373, 44, 74]`
- potted plant `[416, 299, 31, 53]`
- rugs: teal patterned `[451, 195, 58, 58]` · round grey `[449,1,62,62]` ·
  round orange `[449,65,62,62]` · round green `[449,129,62,62]`
- sofas `[192,370,48,38]` (grey) `[384,370,48,38]` (teal)
- doors (`mem-midcentury-walls.png`): 32x69 each, row at y=292,
  x = 0, 32, 64, 96, 128, 192, ...

**LimeZu** (`limezu-interiors.png`, PIXEL rects):
- world-map poster `[320, 2130, 64, 38]` — genuinely good modern wall art
- desk `[256, 1862, 64, 46]`
- cabinet w/ mirrors `[390, 1904, 54, 72]`

---

## Gotchas learned the hard way

1. **Sprites don't fill their tile box.** Measured bottom padding: LPC desk 16px,
   drawers/wardrobe 6px, door 0px. Position by where the ART ends, not the box,
   or furniture floats off the floor.
2. **LPC "windows" are wall-inserts.** `(0,12)`/`(1,12)` are half-tiles; every
   window piece only works flush inside a wall run. Standalone they read as
   bars or plus-signs.
3. **`lpc-floors.png` rugs are not autotiles.** Most are complete standalone
   images at pixel offsets. Compositing them from 3x3 "corner/edge/fill" pieces
   produces garbage.
4. **`limezu-rooms.png` cols 4-6 are EMPTY on even rows.** Picking a wall body
   tile there renders a black wall.
5. **LimeZu floor `(12,11)` and wall `(1,20)` are horizontally striped** — they
   read as corrugated metal, not floor/wall. Avoid.

## Measuring a new piece

Run this in the browser console on the dev server to get exact rects:

```js
// connected-component scan → bounding boxes of every object on a sheet
// see the helper used in src/game/BedroomScene.js (cropPixels)
```

---

## Licences

Attribution is **required** for the LPC sheets. See `../lpc/CREDITS.md`,
`CREDITS-floors.txt` and `CREDITS-walls.txt`.

| file | licence | author |
|---|---|---|
| `lpc-furniture.png` | CC-BY-SA 3.0, GPL 3.0 | Lanea Zimmerman (Sharm), Daniel Armstrong (HughSpectrum) |
| `lpc-floors.png` | CC-BY-SA 4.0 | bluecarrot16 + many (see CREDITS-floors.txt) |
| `lpc-walls.png` | CC-BY-SA 3.0 | bluecarrot16 + many (see CREDITS-walls.txt) |
| `limezu-*.png` | free sample of LimeZu Modern Interiors | LimeZu |
| `cc0-modern-houses.png` | **CC0** | Ritpop |
| `mem-*.png` | free for commercial + non-commercial use; **may not be resold or redistributed** | [0_mem0ry](https://0-mem0ry.itch.io/) |


---

## The cave (`../cave/lpc-caves.png`)

CC0, Lanea Zimmerman (Sharm). 11x6 tiles of 32px. Two halves:

| tiles | contains |
|---|---|
| cols 0-4 | cave mouth / opening, ridge edges and corners |
| cols 5-7 | wide cave entrance arch (3 tiles across) |
| col 8, rows 0-1 | loose boulders and pebbles — props, not tiles |
| cols 8-10, rows 2-5 | rock-floor autotile, light cobble with dark edging |
| cols 9-10, rows 0-1 | darker rocky floor variants |

Row 5 of cols 0-7 is **empty** — same trap as the LimeZu sheet. Measure a
rect before using it; see "Known-good picks" above for the method.

Pair it with the rock and stone walls already in `lpc-walls.png` if the cave
needs more than this sheet has.

---

## Enemies (`src/assets/enemies/`)

CC-BY-SA 3.0, Charles Sanchez / bagzie / bluecarrot16. Same 64x64 LPC format
as Chichi, so they share her scale and can use the same 4-row direction
convention (`ROW = {up:0, left:1, down:2, right:3}`).

| sheet | grid | notes |
|---|---|---|
| `bat.png` | 7x4 | purple cave bat. **Not** the story Bat — that's `src/assets/bat/` |
| `slime.png` | 8x4 | green; `slime-projectile.png` is its spit |
| `small_worm.png` | 11x4 | grub, burrows |
| `big_worm.png` | 6x4 | larger, has a mouth-open frame |
| `eyeball.png` | 7x4 | floating eye — fits the watched/watching theme |
| `ghost.png` | 6x4 | green spectre, grinning |
| `snake.png` | 7x4 | |
| `bee.png` | 3x2 | **different layout** — 2 rows, not 4 |
| `pumpking.png` | 6x4 | boss-scale |
| `man_eater_flower.png` | 12x8 | biggest sheet, stationary |

Frame counts vary per sheet, so read the grid from the table rather than
assuming 9 like the LPC walk cycle.


---

# Packs by act

What each act's world is built from. Downloaded and verified (magic bytes +
byte size against the source page) before use; credits in the sibling
`CREDITS-*.txt` next to each pack, because most of these require attribution.

| Act | Setting | Pack | Where | Licence |
|---|---|---|---|---|
| 1 Bedroom | Strasbourg, her room | `mem-midcentury*`, `lpc-floors/walls` | `room/` | CC-BY-SA |
| 2 Mirror Room | the same room, reversed | *reuses Act 1* | — | — |
| 3 Corridor of Days | rock passage, 906 doors | `lpc-caves.png` + `enemies/` | `cave/`, `src/assets/enemies/` | CC0 / CC-BY-SA 3.0 |
| 4 Indonesia | evening, just rained, motorbikes | `city_outside.png`, `beach-desert.png`, jungle set | `city/`, `outdoor/` | CC-BY-SA 3.0 / CC-BY 4.0 |
| 5 His City | vague, unfinished, streets that stop | `city_outside.png`, used **deliberately sparsely** | `city/` | CC-BY-SA 3.0 |
| 6 The Code | centre d'examen + the drive | reuses `mem-*`/`lpc` for the room; signs are inline SVG (`RoadSign.jsx`); the car is **Kenney Car Kit** (`src/assets/car3d/sedan.glb`, CC0) baked to sprites by `tools/render_car.py`; instructor is an LPC export (`src/assets/driving_instructor/`, CC-BY-SA — credits file inside) | `art/act6/` | CC0 / CC-BY-SA 3.0 |
| 7 Grandmother's Kitchen | childhood, warm | `furniture-dark-wood.png` + `limezu-interiors` (kitchen units) + `mem-classic` | `interior/`, `room/` | CC-BY-SA |
| 8 The Wedding | the nightmare, entered | `furniture-white-wood.png` (tables/chairs) + a crowd ⬜ | `interior/` | CC-BY-SA |
| 9 Mirror Room again | back where it started | *reuses Act 2* | — | — |
| 10 Morning | Strasbourg, 6:04am | *reuses Act 1, relit* | — | — |

## outdoor/ — jungle & beach

`giant-trees.png`, `giant-plants.png`, `giant-fungi.png`, `viney-trees.png`
(1024x1024 each, CC-BY 4.0, bluecarrot16) and `beach-desert.png` (1024x1024,
CC-BY-SA 3.0). Palms, foliage, sand, shells.

⚠️ The jungle set is **fantastical** — giant mushrooms, modular giant trees
meant for scenes where the character looks shrunken. For Act 4 use the palms
and foliage for framing only; Bandung is a city, not a rainforest.

## city/ — `city_outside.png`, 768x576 = 24x18 tiles

CC-BY-SA 3.0 / GPL. Reemax, with Sharm, daneeklu, Hyptosis, Johann C,
William.Thompsonj, wulax. Walls, roofs, market booths, wells, statues.
Medieval-leaning — check each piece before using it in a modern street.

## interior/ — LPC wooden furniture, 512x1024 = 16x32 tiles each

Three colourways: `furniture-dark-wood`, `furniture-blonde-wood`,
`furniture-white-wood`. CC-BY-SA 4.0/3.0, bluecarrot16 and others — see
`CREDITS-furniture.txt`. Tables, chairs, benches, couches, built so objects
can sit on top of them.
