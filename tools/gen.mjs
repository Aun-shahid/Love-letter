/**
 * gen.mjs — generate game art with Gemini, optionally guided by reference images.
 *
 * The point of this file over gen-asset.mjs: you can hand the model existing
 * art and say "match this". Describing the LPC look in words never gets you
 * LPC; showing it three LPC tiles usually does.
 *
 *   node tools/gen.mjs --out art/warung.png --prompt "a street food cart"
 *   node tools/gen.mjs --out art/warung.png --prompt "..." \
 *        --ref chichi/public/tiles/room/lpc-furniture.png,chichi/public/tiles/city/city_outside.png
 *   node tools/gen.mjs --preset window-strasbourg           # presets still work
 *   node tools/gen.mjs --list                               # what presets exist
 *
 * Flags
 *   --prompt "..."      what to draw
 *   --out <path>        where to write it (extension corrected to the real format)
 *   --ref <a,b,c>       reference images, comma-separated. Repeatable.
 *   --ref-mode <mode>   style | content | palette | none   (default: style)
 *   --style <name>      pixel | pixelScene | painterly | none  (default: pixel)
 *   --model <id>        default gemini-3-pro-image
 *   --preset <name>     a named preset from tools/presets.mjs
 *   --list              print available presets and exit
 *   --dry               print the assembled prompt and exit, calling nothing
 *
 * Reads GEMINI_API_KEY from ../.env (gitignored). The key is never printed,
 * not even on error.
 *
 * WHAT THIS IS GOOD FOR — tested, not guessed. See tools/README.md.
 *   ✅ single images: portraits, backgrounds, props, mood art, UI frames
 *   ⚠️ tilesets: possible, rarely grid-aligned, expect hand cleanup
 *   ❌ animation spritesheets: frame-to-frame consistency isn't there.
 *      Chichi's walk cycle stays LPC.
 */

import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns';
import { fileURLToPath } from 'node:url';
import { PRESETS, STYLE } from './presets.mjs';

// Node resolves AAAA first and the v6 route to Google's API times out here.
dns.setDefaultResultOrder('ipv4first');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

/** Gemini rejects oversized payloads; refs are the easiest way to blow it. */
const MAX_REF_BYTES = 6 * 1024 * 1024;
const MAX_REFS = 4;

function loadKey() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) throw new Error('.env not found at repo root');
  const line = fs.readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .find((l) => l.startsWith('GEMINI_API_KEY='));
  if (!line) throw new Error('GEMINI_API_KEY missing from .env');
  return line.slice('GEMINI_API_KEY='.length).trim();
}

const MIME = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif',
};

/**
 * How to talk about the attached images.
 *
 * Without an explicit instruction the model tends to treat a reference as
 * something to REPRODUCE — you ask for a food cart, attach an LPC furniture
 * sheet for style, and get back a furniture sheet. Naming the job fixes it.
 */
const REF_MODE = {
  // Emphatic on purpose. A gentler version of this still produced a copy of
  // the reference sheet with the requested object pasted on top — the model
  // reads "here is a sheet of furniture" as "produce a sheet of furniture".
  // Pair this with a SMALL reference (a handful of objects), never a whole
  // tilesheet; loadRefs() warns about that too.
  style:
    'CRITICAL — HOW TO USE THE ATTACHED IMAGE(S): they are a STYLE SAMPLE, not '
    + 'content. Your output must NOT contain any object that appears in them. '
    + 'Do not reproduce, redraw, extend or arrange their contents. Do not '
    + 'produce a sheet, grid, catalogue or collection of items. '
    + 'Copy ONLY these qualities from them: pixel size and density, outline '
    + 'weight and colour, how many shading bands a surface gets, palette '
    + 'temperature, and the overhead 3/4 viewing angle objects are drawn at. '
    + 'Draw EXACTLY ONE object — the one described above — alone on the '
    + 'background, as if that one object had been drawn by the same artist for '
    + 'the same tileset. Same level of detail: simplified and readable, not '
    + 'rendered or photographic.',
  content:
    'The attached image(s) show the SUBJECT to draw. Keep the subject '
    + 'recognisably the same; the description says what to change about it.',
  palette:
    'The attached image(s) define the PALETTE. Use only colours that already '
    + 'appear in them. Ignore their subject matter and composition entirely.',
  none: '',
};

function parseArgs(argv) {
  const a = { ref: [] };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (!k.startsWith('--')) continue;
    const name = k.replace(/^--/, '');
    // Flags with no value
    if (name === 'list' || name === 'dry') { a[name] = true; continue; }
    const v = argv[++i];
    if (name === 'ref') a.ref.push(...String(v).split(',').map((s) => s.trim()).filter(Boolean));
    else a[name] = v;
  }
  return a;
}

/** Load reference images as Gemini inlineData parts. */
function loadRefs(paths) {
  if (paths.length > MAX_REFS) {
    throw new Error(`too many refs (${paths.length}); ${MAX_REFS} is the useful limit`);
  }
  let total = 0;
  return paths.map((p) => {
    const full = path.isAbsolute(p) ? p : path.join(ROOT, p);
    if (!fs.existsSync(full)) throw new Error(`reference not found: ${p}`);
    const ext = path.extname(full).toLowerCase();
    const mimeType = MIME[ext];
    if (!mimeType) throw new Error(`unsupported reference type: ${ext} (${p})`);

    const buf = fs.readFileSync(full);
    total += buf.length;
    if (total > MAX_REF_BYTES) {
      throw new Error(
        `references total ${(total / 1e6).toFixed(1)}MB, over the ${MAX_REF_BYTES / 1e6}MB budget. `
        + 'Crop them to the relevant tiles first — a whole 2048x3072 wall sheet '
        + 'is a worse style reference than eight tiles of it anyway.',
      );
    }
    console.error(`  ref: ${p} (${(buf.length / 1024).toFixed(0)}KB)`);
    return { inlineData: { mimeType, data: buf.toString('base64') } };
  });
}

function buildPrompt({ prompt, styleName, refMode, refCount }) {
  const parts = [prompt];
  if (refCount && REF_MODE[refMode]) parts.push(REF_MODE[refMode]);
  const style = STYLE[styleName];
  if (styleName !== 'none') {
    if (!style) throw new Error(`unknown style "${styleName}". have: ${Object.keys(STYLE).join(', ')}`);
    parts.push(style);
  }
  return parts.join('\n\n');
}

async function generate({ prompt, refs, model, key, tries = 3 }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
  // References first: the model weights earlier parts more heavily as context
  // for what follows, and we want the text read in light of the images.
  const body = JSON.stringify({ contents: [{ parts: [...refs, { text: prompt }] }] });

  let res;
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(240000),
      });
      break;
    } catch (err) {
      if (attempt === tries) throw err;
      console.error(`  attempt ${attempt} failed (${err.cause?.code || err.name}), retrying...`);
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }

  const json = await res.json();
  // Never let the key reach stdout via an echoed request URL.
  if (json.error) throw new Error(`${json.error.code}: ${json.error.message}`);

  const parts = json?.candidates?.[0]?.content?.parts || [];
  const img = parts.find((p) => p.inlineData?.data);
  if (!img) {
    const text = parts.map((p) => p.text).filter(Boolean).join(' ').slice(0, 300);
    const finish = json?.candidates?.[0]?.finishReason;
    throw new Error(`no image returned${finish ? ` (${finish})` : ''}. model said: ${text || '(nothing)'}`);
  }
  return {
    buf: Buffer.from(img.inlineData.data, 'base64'),
    mime: img.inlineData.mimeType || 'image/png',
  };
}

/* ------------------------------------------------------------------ */

const args = parseArgs(process.argv);

if (args.list) {
  console.log('presets:');
  for (const [name, p] of Object.entries(PRESETS)) {
    console.log(`  ${name.padEnd(24)} -> ${p.out}`);
  }
  process.exit(0);
}

const preset = args.preset ? PRESETS[args.preset] : null;
if (args.preset && !preset) {
  console.error(`unknown preset "${args.preset}". available: ${Object.keys(PRESETS).join(', ')}`);
  process.exit(1);
}

const prompt = args.prompt || preset?.prompt;
const out = args.out || preset?.out;
if (!prompt) {
  console.error('need --prompt, or --preset. --list to see presets.');
  process.exit(1);
}
// --dry never writes anything, so it has no use for an output path.
if (!out && !args.dry) {
  console.error('need --out (or a --preset that supplies one).');
  process.exit(1);
}

const refPaths = args.ref.length ? args.ref : (preset?.ref || []);
const styleName = args.style || preset?.style || 'pixel';
const refMode = args['ref-mode'] || preset?.refMode || 'style';
const model = args.model || preset?.model || 'gemini-3-pro-image';

/** Anything below here reports failure as a line of text, not a stack trace. */
function die(msg) {
  console.error(`gen.mjs: ${msg}`);
  process.exit(1);
}

let refs;
let full;
try {
  refs = loadRefs(refPaths);
  full = buildPrompt({ prompt, styleName, refMode, refCount: refs.length });
} catch (err) {
  die(err.message);
}

if (args.dry) {
  console.log('--- prompt ---');
  console.log(full);
  console.log(`--- ${refs.length} reference image(s), style=${styleName}, mode=${refMode} ---`);
  process.exit(0);
}

let key;
let buf;
let mime;
try {
  key = loadKey();
  console.error(`generating (${model}, style=${styleName}${refs.length ? `, ${refs.length} refs as ${refMode}` : ''})...`);
  ({ buf, mime } = await generate({ prompt: full, refs, model, key }));
} catch (err) {
  die(err.message);
}

// It returns JPEG whatever you ask for, so write the real extension rather
// than lying in the filename. clean_asset.py handles the rest.
const realExt = mime.includes('jpeg') ? '.jpg' : mime.includes('webp') ? '.webp' : '.png';
const outPath = path.isAbsolute(out) ? out : path.join(ROOT, out);
const finalPath = outPath.replace(/\.(png|jpg|jpeg|webp)$/i, '') + realExt;
fs.mkdirSync(path.dirname(finalPath), { recursive: true });
fs.writeFileSync(finalPath, buf);

console.log(`wrote ${path.relative(ROOT, finalPath)}  ${mime}  ${Math.round(buf.length / 1024)}KB`);
