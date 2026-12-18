// Technology pictograms: a rounded tile in the brand's colour carrying its mark, the way a
// transit map shows connecting services. Marks come from Simple Icons (CC0, vendored in
// assets/icons/simple-icons.json by scripts/vendor-icons.mjs); brands it does not carry get a
// drawn glyph in the same tile, never a stand-in logo.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, THEMES, contrast, letterOn, text, esc } from './lib.mjs';

const ICONS = JSON.parse(readFileSync(join(ROOT, 'assets', 'icons', 'simple-icons.json'), 'utf8'));

// Glyphs for technologies without a usable brand mark, drawn on a 24-unit grid in one stroke.
const GLYPHS = {
  chat: '<path d="M4.5 4.5h15a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H11l-4.5 3.5V17H4.5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z"/><path d="M7 9h10M7 12.5h6"/>',
  cloud: '<path d="M7.2 18.5h10.3a4.2 4.2 0 0 0 .5-8.37A6.2 6.2 0 0 0 6.2 9.3a4.6 4.6 0 0 0 1 9.2z"/>',
  database: '<ellipse cx="12" cy="5.8" rx="7.5" ry="2.8"/><path d="M4.5 5.8v12.4c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V5.8M4.5 12c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8"/>',
  queue: '<rect x="3.5" y="3.5" width="17" height="4.6" rx="1.6"/><rect x="3.5" y="9.7" width="17" height="4.6" rx="1.6"/><rect x="3.5" y="15.9" width="11" height="4.6" rx="1.6"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m7.8 12.3 2.9 2.9 5.5-5.8"/>',
  browser: '<rect x="2.5" y="4" width="19" height="16" rx="2.2"/><path d="M2.5 8.5h19M8.6 14.3l2.3 2.3 4.6-4.8"/>',
  network: '<circle cx="12" cy="5.2" r="2.4"/><circle cx="5.2" cy="18.3" r="2.4"/><circle cx="18.8" cy="18.3" r="2.4"/><path d="M10.9 7.3 6.3 16.2M13.1 7.3l4.6 8.9M7.6 18.3h8.8"/>',
};

// Names whose mark is not their own slug.
const ALIASES = {
  'react native': 'react',
  'expo router': 'expo',
  eas: 'expo',
  esp32: 'espressif',
  bash: 'gnubash',
  openapi: 'openapiinitiative',
  'claude api': 'claude',
  'llm apis': 'glyph:chat',
  azure: 'glyph:cloud',
  sql: 'glyph:database',
  watermelondb: 'glyph:database',
  bullmq: 'glyph:queue',
  supertest: 'glyph:check',
  playwright: 'glyph:browser',
  networking: 'glyph:network',
};

// Simple Icons' own rule for turning a title into a slug.
const slugify = (name) =>
  name
    .toLowerCase()
    .replace(/\+/g, 'plus')
    .replace(/\./g, 'dot')
    .replace(/&/g, 'and')
    .normalize('NFD')
    .replace(/[^a-z\d]/g, '');

// "Expo (Router, EAS)" is the item Expo with a note; the note never picks the mark.
export function parseItem(item) {
  const m = item.match(/^(.*?)\s*\((.+)\)\s*$/);
  return m ? { name: m[1].trim(), note: m[2].trim() } : { name: item.trim(), note: '' };
}

const missing = new Set();
export const missingIcons = () => [...missing];

export function iconFor(name) {
  const key = name.toLowerCase();
  if (ALIASES[key]) return ALIASES[key];
  const slug = slugify(name);
  if (ICONS[slug]) return slug;
  missing.add(name);
  return `mono:${name}`;
}

const SWAP_BELOW = 1.6;

// A tile whose brand colour would sink into the ground turns over: ground-ink tile, brand mark.
function colours(hex, t) {
  const brand = `#${hex}`;
  if (contrast(brand, t.ground) >= SWAP_BELOW) return { fill: brand, mark: letterOn(brand) };
  return { fill: t.ink, mark: contrast(brand, t.ink) >= 3 ? brand : t.ground };
}

export function pictogram(x, y, size, icon, themeName, title = '') {
  const t = THEMES[themeName];
  const r = (size * 0.22).toFixed(1);
  const tip = title ? `<title>${esc(title)}</title>` : '';
  if (icon.startsWith('glyph:') || icon.startsWith('mono:')) {
    const tile = `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${r}" fill="${t.ink}"/>`;
    if (icon.startsWith('mono:')) {
      const letters = icon.slice(5).replace(/[^A-Za-z0-9]/g, '').slice(0, 2);
      return `<g>${tip}${tile}${text(x + size / 2, y + size * 0.66, letters, { size: Math.round(size * 0.46), weight: 800, fill: t.ground, anchor: 'middle' })}</g>`;
    }
    const k = (size * 0.64) / 24;
    const off = (size - 24 * k) / 2;
    return (
      `<g>${tip}${tile}<g transform="translate(${(x + off).toFixed(2)} ${(y + off).toFixed(2)}) scale(${k.toFixed(4)})" fill="none" ` +
      `stroke="${t.ground}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[icon.slice(6)]}</g></g>`
    );
  }
  const { hex, path } = ICONS[icon];
  const { fill, mark } = colours(hex, t);
  const k = (size * 0.6) / 24;
  const off = (size - 24 * k) / 2;
  return (
    `<g>${tip}<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${r}" fill="${fill}"/>` +
    `<path transform="translate(${(x + off).toFixed(2)} ${(y + off).toFixed(2)}) scale(${k.toFixed(4)})" fill="${mark}" d="${path}"/></g>`
  );
}

// The GitHub mark for the contact sign, filled in the sign's ink.
export const githubMark = (x, y, size, fill) => {
  const k = size / 24;
  return `<path transform="translate(${x} ${y}) scale(${k.toFixed(4)})" fill="${fill}" d="${ICONS.github.path}"/>`;
};
