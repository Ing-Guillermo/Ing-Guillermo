// Adds technology logos from Simple Icons (CC0) to assets/icons/simple-icons.json, so the build
// can draw them without the network.
//   node scripts/vendor-icons.mjs kubernetes rust      add or refresh these slugs
//   node scripts/vendor-icons.mjs --all                 refresh every vendored slug
// A slug is the icon's name on https://simpleicons.org, e.g. "nextdotjs" for Next.js.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSION = '16.41.0';
const CDN = `https://cdn.jsdelivr.net/npm/simple-icons@${VERSION}`;
const FILE = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'icons', 'simple-icons.json');

// Simple Icons derives a slug from the title unless the data names one.
const REPLACE = { '+': 'plus', '.': 'dot', '&': 'and' };
const slugOf = (icon) =>
  icon.slug ??
  icon.title
    .toLowerCase()
    .replace(/[+.&]/g, (c) => REPLACE[c])
    .normalize('NFD')
    .replace(/[^a-z\d]/g, '');

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
}

const vendored = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
const args = process.argv.slice(2);
const wanted = args.includes('--all') ? Object.keys(vendored) : args;
if (!wanted.length) {
  console.error('Name at least one slug, or pass --all.');
  process.exit(1);
}

const data = await (await get(`${CDN}/data/simple-icons.json`)).json();
const index = new Map((Array.isArray(data) ? data : data.icons).map((i) => [slugOf(i), i]));

for (const slug of wanted) {
  const meta = index.get(slug);
  if (!meta) {
    console.warn(`${slug}: not in Simple Icons ${VERSION}; it will be drawn as a generic pictogram.`);
    continue;
  }
  const svg = await (await get(`${CDN}/icons/${slug}.svg`)).text();
  const path = svg.match(/<path d="([^"]+)"/)?.[1];
  if (!path || !/^[MmLlHhVvCcSsQqTtAaZz0-9.,\-\s]+$/.test(path)) throw new Error(`${slug}: unexpected SVG.`);
  vendored[slug] = { title: meta.title, hex: meta.hex, path };
  console.log(`${slug}: ${meta.title} #${meta.hex}`);
}

const sorted = Object.fromEntries(Object.entries(vendored).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(FILE, JSON.stringify(sorted, null, 1) + '\n');
