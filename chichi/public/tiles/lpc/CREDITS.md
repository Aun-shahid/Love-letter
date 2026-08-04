# Art credits — tilesets

All tilesets below are from the Liberated Pixel Cup (LPC) project and are
drawn to the same style guide as the player character spritesheets in
`src/assets/chichi/`.

**These licenses require attribution.** If this game is published anywhere
public, this file (or its contents) must ship with it.

---

## house_inside.png — 512x448

Interior furniture: beds, wardrobes, bookshelves, chests of drawers, tables,
chairs, curtains, plants, doors, stoves.

- **Source:** https://opengameart.org/content/lpc-house-insides
- **Authors:** Lanea Zimmerman (Sharm); castle light sources by Daniel
  Armstrong (HughSpectrum)
- **License:** CC-BY-SA 3.0 and GPL 3.0

---

## floors.png — 1024x2048

100+ interior floors and surface materials (floorboards, parquet, brick,
stone, tile) plus decorative rugs.

- **Source:** https://opengameart.org/content/lpc-floors
- **Authors:** bluecarrot16, Lanea Zimmerman (Sharm), William Thompson
  (William.Thompsonj), Hyptosis, SpiderDave, Cougarmint, Stephen Challener
  (Redshrike), Bonsaiheldin, Tyler Olsen (Roots), Jetrel, jestan, The Open
  Surge team, Gaurav Munjal, Reemax, Silveira Neto, bleutailfly, Casper
  Nilsson, NaRNeRZz, Buch, keith karnage, Arthur Carvalho, Guilherme Vieira
  (n2liquid), Chris Hamons (maintainer)
- **License:** CC-BY-SA 4.0
- Full per-tile attribution in `CREDITS-floors.txt`

---

## walls.png — 2048x3072

300+ wall sets and 32 ceiling trims.

- **Source:** https://opengameart.org/content/lpc-walls
- **Authors:** bluecarrot16, Lanea Zimmerman (Sharm), Daniel Armstrong
  (HughSpectrum), William Thompson (William.Thompsonj), Hyptosis, Zabin,
  Daniel Cook, Guido Bos, SpiderDave, Cougarmint, Stephen Challener
  (Redshrike), Matthew Nash, Wolthera van Hövell tot Westerflier
  (TheraHedwig), Reemax, bleutailfly, NaRNeRZz, Sir Spummington, Casper
  Nilsson, KnoblePersona
- **License:** CC-BY-SA 3.0
- Full per-tile attribution in `CREDITS-walls.txt`

---

## ../cave/lpc-caves.png — 352x192

Cave walls, ridges and mouth openings (cols 0-7) plus a rock-floor autotile
set (cols 8-10). Modified from the LPC base sprites for cave levels.

- **Source:** https://opengameart.org/content/lpc-caves
- **Author:** Lanea Zimmerman (Sharm)
- **License:** CC0 — public domain, no attribution required (credited anyway)

---

## ../../../src/assets/enemies/ — 11 monster spritesheets

bat, bee, big_worm, small_worm, slime (+ slime-projectile), snake, ghost,
eyeball, pumpking, man_eater_flower. 64x64 frames, four direction rows, in
the same LPC format and scale as Chichi.

- **Source:** https://opengameart.org/content/lpc-monsters
- **Authors:** Charles Sanchez (CharlesGabriel), bagzie (bat sprite),
  bluecarrot16
- **License:** CC-BY-SA 3.0 and GPL 3.0

---

## ../../art/window/strasbourg-night.png — 116x120

The view from her bedroom window: a Strasbourg street at night, half-timbered
houses and a lit boulangerie. Drawn twice — once as-is in Act 1, once mirrored
in Act 2.

- **Generated** with Google Gemini via `tools/gen-asset.mjs --preset window-strasbourg`
- Not third-party art; no external attribution required.

---

## Act 4-8 world packs

Each ships its own credits file next to it; these licences require attribution.

| Pack | Files | Licence | Authors |
|---|---|---|---|
| [LPC] Jungle | `../outdoor/giant-*.png`, `viney-trees.png` | CC-BY 4.0 | bluecarrot16, Sevarihk, pistachio, ansimuz — see `../outdoor/CREDITS-jungle.txt` |
| [LPC] Beach / Desert | `../outdoor/beach-desert.png` | CC-BY-SA 3.0 | bluecarrot16 and 17 others — see `../outdoor/CREDITS-beach-desert.txt` |
| [LPC] City outside | `../city/city_outside.png` | CC-BY-SA 3.0, GPL | Reemax, Sharm, daneeklu, Hyptosis, Johann C, William.Thompsonj, wulax — see `../city/credits.txt` |
| [LPC] Wooden Furniture | `../interior/furniture-*.png` | CC-BY-SA 4.0/3.0, GPL 3.0 | bluecarrot16, Baŝto, Sharm, William Thompson, Reemax, Janna/Lilius — see `../interior/CREDITS-furniture.txt` |

Sources: opengameart.org/content/lpc-jungle, /lpc-beach-desert,
/lpc-city-outside, /lpc-wooden-furniture

---

## Player & cat sprites

- Chichi: generated with the Universal LPC Spritesheet Generator.
  Full attribution in `src/assets/chichi/credits/credits.txt`.
  Licenses: OGA-BY 3.0 / CC-BY-SA 3.0 / GPL 3.0
- The driving instructor (Act 6): same generator, including the `tool_whip`
  animation. Full attribution in `src/assets/driving_instructor/credits/`.
  Licenses: OGA-BY 3.0 / CC-BY-SA 3.0 / GPL 3.0.
  Authors include bluecarrot16, JaidynReiman, Benjamin K. Smith (BenCreating),
  Evert, Eliza Wyatt (ElizaWy), TheraHedwig, MuffinElZangano, Durrani,
  Johannes Sjölund (wulax), Stephen Challener (Redshrike).
  The playable sheets in `public/art/act6/` are packed from that per-frame
  export by `tools/build_instructor.py`.
- Delice: `src/assets/CatPackFree/` and `src/assets/delice/`
