/**
 * gen-asset.mjs — generate game art with Gemini.
 *
 *   node tools/gen-asset.mjs --out chichi/public/art/foo.png --prompt "..."
 *   node tools/gen-asset.mjs --preset portrait-chichi
 *
 * Reads GEMINI_API_KEY from ../.env (gitignored — the key never lands in the
 * repo and is never printed).
 *
 * Honest note on what this can and cannot do:
 *   ✅ single images — portraits, backgrounds, props, mood art, UI frames
 *   ⚠️ tilesets — possible, but rarely grid-aligned without hand cleanup
 *   ❌ animation spritesheets — frame-to-frame consistency is not reliable.
 *      Chichi's walk cycle stays LPC. See tools/README.md.
 */

import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns';
import { fileURLToPath } from 'node:url';

// Node resolves AAAA first and the v6 route to Google's API times out here.
dns.setDefaultResultOrder('ipv4first');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

function loadKey() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) throw new Error('.env not found at repo root');
  const line = fs.readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .find((l) => l.startsWith('GEMINI_API_KEY='));
  if (!line) throw new Error('GEMINI_API_KEY missing from .env');
  return line.slice('GEMINI_API_KEY='.length).trim();
}

// Style rules and presets now live in presets.mjs, shared with gen.mjs.
// Add new presets THERE. This tool is kept for the no-reference case.
import { PRESETS, STYLE } from './presets.mjs';


function parseArgs(argv) {
  const a = {};
  for (let i = 2; i < argv.length; i += 2) {
    a[argv[i].replace(/^--/, '')] = argv[i + 1];
  }
  return a;
}

async function generate({ prompt, model = 'gemini-3-pro-image', key, tries = 3 }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

  let res;
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        signal: AbortSignal.timeout(180000),
      });
      break;
    } catch (err) {
      if (attempt === tries) throw err;
      console.error(`  attempt ${attempt} failed (${err.cause?.code || err.name}), retrying...`);
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }

  const json = await res.json();
  if (json.error) throw new Error(`${json.error.code}: ${json.error.message}`);

  const parts = json?.candidates?.[0]?.content?.parts || [];
  const img = parts.find((p) => p.inlineData?.data);
  if (!img) {
    const text = parts.map((p) => p.text).filter(Boolean).join(' ').slice(0, 300);
    throw new Error(`no image returned. model said: ${text || '(nothing)'}`);
  }
  return {
    buf: Buffer.from(img.inlineData.data, 'base64'),
    mime: img.inlineData.mimeType || 'image/png',
  };
}

const args = parseArgs(process.argv);
const preset = args.preset ? PRESETS[args.preset] : null;
if (args.preset && !preset) {
  console.error(`unknown preset. available: ${Object.keys(PRESETS).join(', ')}`);
  process.exit(1);
}

const prompt = args.prompt || preset?.prompt;
const out = args.out || preset?.out;
if (!prompt || !out) {
  console.error('need --prompt and --out, or --preset');
  process.exit(1);
}

const outPath = path.resolve(ROOT, out);
fs.mkdirSync(path.dirname(outPath), { recursive: true });

const { buf, mime } = await generate({
  prompt,
  model: args.model || 'gemini-3-pro-image',
  key: loadKey(),
});

// The model decides the container, and it is usually JPEG regardless of what
// we ask for. Write the real extension rather than lying in the filename.
const ext = mime.includes('png') ? '.png' : mime.includes('webp') ? '.webp' : '.jpg';
const finalPath = outPath.replace(/\.(png|jpg|jpeg|webp)$/i, '') + ext;
fs.mkdirSync(path.dirname(finalPath), { recursive: true });
fs.writeFileSync(finalPath, buf);

let dims = '';
if (ext === '.png') dims = ` ${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`;
console.log(`wrote ${path.relative(ROOT, finalPath)}  ${mime}${dims}  ${(buf.length / 1024).toFixed(0)}KB`);
