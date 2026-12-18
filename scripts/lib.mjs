// Shared tokens and SVG helpers for the profile images.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// Two editions of one world: printed map stock (light) and a backlit sign (dark).
export const THEMES = {
  light: {
    name: 'light',
    ground: '#F5F4EF',
    zone: '#ECEAE2',
    ink: '#16181D',
    muted: '#585D66',
    hair: '#D3D0C6',
    capsule: '#FFFFFF',
    band: '#16181D',
    contact: '#00756F',
    onContact: '#FFFFFF',
    other: '#8A8F98',
  },
  dark: {
    name: 'dark',
    ground: '#101318',
    zone: '#161A21',
    ink: '#F3F2EC',
    muted: '#A4AAB4',
    hair: '#2A2F38',
    capsule: '#101318',
    band: '#F3F2EC',
    contact: '#2EC4B6',
    onContact: '#08120F',
    other: '#6E7580',
  },
};

// The map's fare zones, left to right: the layers of a product, from what people touch to
// what it runs on.
export const ZONES = [
  { id: 'interfaces', name: 'Interfaces' },
  { id: 'services', name: 'Services' },
  { id: 'data', name: 'Data' },
  { id: 'platform', name: 'Platform' },
];

// Every station a line can stop at, in map order within its zone. A project's "stack" in
// profile.json names these by id or by name. `icon` is a Simple Icons slug or a drawn glyph.
export const STATIONS = {
  expo: { name: ['Expo', 'React Native'], zone: 'interfaces', icon: 'expo' },
  react: { name: 'React', zone: 'interfaces', icon: 'react' },
  flutter: { name: 'Flutter', zone: 'interfaces', icon: 'flutter' },
  astro: { name: 'Astro', zone: 'interfaces', icon: 'astro' },
  tailwind: { name: 'Tailwind CSS', zone: 'interfaces', icon: 'tailwindcss' },
  nestjs: { name: 'NestJS', zone: 'services', icon: 'nestjs' },
  express: { name: 'Express', zone: 'services', icon: 'express' },
  django: { name: 'Django', zone: 'services', icon: 'django' },
  supabase: { name: 'Supabase', zone: 'services', icon: 'supabase' },
  'llm-apis': { name: 'LLM APIs', zone: 'services', icon: 'glyph:chat' },
  postgresql: { name: 'PostgreSQL', zone: 'data', icon: 'postgresql' },
  redis: { name: 'Redis', zone: 'data', icon: 'redis' },
  docker: { name: 'Docker', zone: 'platform', icon: 'docker' },
  'github-actions': { name: 'GitHub Actions', zone: 'platform', icon: 'githubactions' },
  terraform: { name: 'Terraform', zone: 'platform', icon: 'terraform' },
  opentelemetry: { name: 'OpenTelemetry', zone: 'platform', icon: 'opentelemetry' },
  azure: { name: 'Azure', zone: 'platform', icon: 'glyph:cloud' },
  vercel: { name: 'Vercel', zone: 'platform', icon: 'vercel' },
};

export const stationNames = (id) => [STATIONS[id].name].flat();

const squash = (s) => s.toLowerCase().replace(/[^a-z0-9+#]/g, '');
const stationIndex = new Map(
  Object.entries(STATIONS).flatMap(([id, s]) => [[squash(id), id], ...stationNames(id).map((n) => [squash(n), id])]),
);

/* ------------------------------------------------------------------ profile.json */

const HEX = /^#[0-9A-Fa-f]{6}$/;

// profile.json is the one file to edit: contact links, which projects are on the map, and the
// toolbox. Everything is checked here so a typo fails the build with a message, not a bad image.
function loadProfile() {
  const file = join(ROOT, 'profile.json');
  let raw;
  try {
    raw = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(`profile.json is not valid JSON: ${e.message}`);
  }
  const fail = (msg) => {
    throw new Error(`profile.json: ${msg}`);
  };
  const contact = raw.contact ?? {};
  for (const key of ['email', 'linkedin', 'github', 'portfolio']) {
    const v = contact[key] ?? '';
    if (typeof v !== 'string') fail(`contact.${key} must be a string.`);
    if (v && key !== 'email' && !/^https:\/\/[^\s"<>]+$/.test(v)) fail(`contact.${key} must be a full https:// URL.`);
    if (v && key === 'email' && !/^[^\s@"<>]+@[^\s@"<>]+\.[^\s@"<>]+$/.test(v)) fail('contact.email is not an email address.');
  }

  const seen = new Set();
  const projects = (raw.projects ?? []).map((p, i) => {
    const where = `projects[${i}]${p?.name ? ` (${p.name})` : ''}`;
    if (typeof p.show !== 'boolean') fail(`${where}: "show" must be true or false.`);
    if (!/^[A-Z0-9]$/.test(p.letter ?? '')) fail(`${where}: "letter" must be one capital letter or digit.`);
    if (seen.has(p.letter)) fail(`${where}: letter ${p.letter} is already used by another project.`);
    seen.add(p.letter);
    for (const k of ['name', 'repo', 'description']) if (typeof p[k] !== 'string' || !p[k].trim()) fail(`${where}: "${k}" is required.`);
    if (!HEX.test(p.color?.light ?? '') || !HEX.test(p.color?.dark ?? '')) fail(`${where}: "color" needs "light" and "dark" as #RRGGBB.`);
    const stops = (p.stack ?? []).map((s) => {
      const id = stationIndex.get(squash(String(s)));
      if (!id) fail(`${where}: "${s}" is not a map station. Stations: ${Object.keys(STATIONS).join(', ')}.`);
      return id;
    });
    if (!stops.length) fail(`${where}: "stack" needs at least one map station.`);
    const extras = p.extras ?? [];
    for (const e of extras) {
      if (stationIndex.has(squash(String(e)))) fail(`${where}: "${e}" is a map station; put it in "stack", not "extras".`);
    }
    return {
      id: p.letter,
      show: p.show,
      name: p.name.trim(),
      repo: p.repo.trim().toLowerCase(),
      team: p.team === true,
      light: p.color.light.toUpperCase(),
      dark: p.color.dark.toUpperCase(),
      blurb: p.description.trim(),
      // Stops are drawn in map order whatever order the stack lists them in.
      stops: Object.keys(STATIONS).filter((id) => stops.includes(id)),
      also: extras.map(String),
    };
  });

  const toolbox = (raw.toolbox ?? []).map((g, i) => {
    if (typeof g.group !== 'string' || !Array.isArray(g.items) || !g.items.length) fail(`toolbox[${i}] needs a "group" and a list of "items".`);
    return { group: g.group, items: g.items.map(String) };
  });

  return { contact, projects, toolbox };
}

export const PROFILE = loadProfile();

// Every project in profile.json, shown or not: commits are still attributed to each, so the
// report can fold hidden ones into "other" without a fresh collection.
export const ALL_LINES = PROFILE.projects;

// Palette law: each product owns one line colour everywhere it appears.
// Order is the map's, top to bottom, and every list of lines follows it.
export const LINES = ALL_LINES.filter((l) => l.show);

export const stackOf = (line) => line.stops.flatMap(stationNames);

export const technologyCount = () => new Set(LINES.flatMap(stackOf)).size;

export function mapDescription() {
  const products = LINES.length === 1 ? '1 product' : `${LINES.length} products`;
  return (
    `Network map: ${products} and the ${technologyCount()} technologies they run on. ` +
    LINES.map((l) => `${l.name}: ${stackOf(l).join(', ')}.`).join(' ')
  );
}

export const lineById = Object.fromEntries(ALL_LINES.map((l) => [l.id, l]));

export function lineForRepo(name) {
  const key = name.toLowerCase();
  return ALL_LINES.find((l) => l.repo === key)?.id ?? 'other';
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// The letter colour on a line bullet: whichever of white or ink reads better.
export function letterOn(fill) {
  return contrast(fill, '#FFFFFF') >= contrast(fill, '#16181D') ? '#FFFFFF' : '#16181D';
}

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fontCache = new Map();
function fontData(file) {
  if (!fontCache.has(file)) {
    fontCache.set(file, readFileSync(join(ROOT, 'assets', 'fonts', file)).toString('base64'));
  }
  return fontCache.get(file);
}

// GitHub serves README images as <img>, which cannot fetch fonts: embed a subset instead.
export function fontCss(file = 'overpass-subset.woff2') {
  return (
    `@font-face{font-family:"Overpass";font-weight:100 900;font-style:normal;` +
    `src:url(data:font/woff2;base64,${fontData(file)}) format("woff2")}` +
    `text{font-family:"Overpass","Segoe UI",Helvetica,Arial,sans-serif;font-variant-numeric:tabular-nums}`
  );
}

export function svgDoc({ width, height, title, theme, body, css = '', font = 'overpass-subset.woff2', frame = true }) {
  const t = THEMES[theme] ?? theme;
  const ground = frame
    ? `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="${t.ground}" stroke="${t.hair}" stroke-width="2"/>`
    : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">` +
    `<title>${esc(title)}</title>` +
    `<style>${fontCss(font)}${css}</style>` +
    ground +
    body +
    `</svg>\n`
  );
}

// Content is a string, or an array of parts joined by a middle dot with explicit gaps
// (SVG collapses spaces, so separators get their room from dx instead).
export function text(x, y, content, { size = 22, weight = 600, fill, anchor = 'start', spacing, extra = '', gap } = {}) {
  const ls = spacing ? ` letter-spacing="${spacing}"` : '';
  const a = anchor === 'start' ? '' : ` text-anchor="${anchor}"`;
  const g = gap ?? Math.round(size * 0.45);
  const inner = Array.isArray(content)
    ? content.map((part, i) => (i ? `<tspan dx="${g}">·</tspan><tspan dx="${g}">${esc(part)}</tspan>` : `<tspan>${esc(part)}</tspan>`)).join('')
    : esc(content);
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}"${a}${ls}${extra}>${inner}</text>`;
}

// Tracked capitals: the one label voice used across every image.
export const label = (x, y, content, fill, opts = {}) =>
  text(x, y, Array.isArray(content) ? content.map((c) => c.toUpperCase()) : content.toUpperCase(), {
    size: 18,
    weight: 700,
    fill,
    spacing: '2.2',
    ...opts,
  });

export function bullet(cx, cy, r, line, theme) {
  const fill = line[theme];
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>` +
    text(cx, cy + r * 0.42, line.id, { size: Math.round(r * 1.22), weight: 800, fill: letterOn(fill), anchor: 'middle' })
  );
}

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

export function dayLabel(iso) {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export const fmt = (n) => n.toLocaleString('en-US');

/* ------------------------------------------------------------------ measuring text */

const METRICS = JSON.parse(readFileSync(join(ROOT, 'assets', 'fonts', 'overpass-metrics.json'), 'utf8'));

// Width of a string in the embedded Overpass, in image units. Kerning is left out, so this
// errs a few units wide, which is the safe side for layout.
export function measure(content, size, weight = 600, spacing = 0, gap) {
  const table = METRICS.widths[String(weight)] ?? METRICS.widths['600'];
  const one = (s) => [...s].reduce((w, ch) => w + (table[ch] ?? METRICS.unitsPerEm * 0.6), 0) * (size / METRICS.unitsPerEm) + spacing * [...s].length;
  if (!Array.isArray(content)) return one(String(content));
  const g = gap ?? Math.round(size * 0.45);
  return content.reduce((w, part, i) => w + one(part) + (i ? 2 * g + one('·') : 0), 0);
}
