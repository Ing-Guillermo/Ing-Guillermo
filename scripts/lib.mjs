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

// Every station on the network map, as the technologies it stands for.
export const STATIONS = {
  expo: ['Expo', 'React Native'],
  react: ['React'],
  astro: ['Astro'],
  flutter: ['Flutter'],
  tailwind: ['Tailwind CSS'],
  nest: ['NestJS'],
  express: ['Express'],
  django: ['Django'],
  supabase: ['Supabase'],
  llm: ['LLM APIs'],
  pg: ['PostgreSQL'],
  redis: ['Redis'],
  docker: ['Docker'],
  gha: ['GitHub Actions'],
  tf: ['Terraform'],
  otel: ['OpenTelemetry'],
  azure: ['Azure'],
  vercel: ['Vercel'],
};

// Palette law: each product owns one line colour everywhere it appears.
// Order is the map's, top to bottom, and every list of lines follows it.
// `repo` matches the repository name (case-insensitive) when counting commits.
// `stops` must match the stations the line is drawn through in render.mjs; `also` is the rest
// of the stack, too fine-grained for the map.
export const LINES = [
  {
    id: 'Q', repo: 'resqnote', name: 'ResQNote', light: '#C2185B', dark: '#F2559A',
    blurb: 'Offline-first app for paramedics to record service data, with voice input and PDF reports.',
    stops: ['expo', 'express', 'pg'],
    also: ['WatermelonDB'],
  },
  {
    id: 'G', repo: 'glot', name: 'Glot', light: '#D52B1E', dark: '#FF5A4F',
    blurb: 'English-learning app for Spanish-speaking adults: guided listening, speaking, reading and writing practice, with AI feedback and evidence-based review.',
    stops: ['expo', 'astro', 'nest', 'llm', 'pg', 'redis', 'docker', 'gha', 'tf', 'otel'],
    also: ['Prisma', 'Zod', 'Playwright'],
  },
  {
    id: 'H', repo: 'halt', name: 'Halt', light: '#00843D', dark: '#34C27A',
    blurb: 'Mobile app for people who spend long hours at a computer: breaks with activities, water and medication reminders around a configurable workday.',
    stops: ['expo', 'astro', 'nest', 'pg', 'redis', 'docker', 'gha', 'tf', 'otel'],
    also: ['Prisma', 'Zod'],
  },
  {
    id: 'F', repo: 'feast', name: 'Feast', light: '#D26400', dark: '#FF9640',
    blurb: 'Meal planning and nutrition app for people who cook at home: use what you have, plan meals, understand what you eat. First market: Mexico.',
    stops: ['expo', 'astro', 'nest', 'pg', 'redis', 'docker', 'gha', 'tf', 'otel'],
    also: ['Prisma', 'Zod'],
  },
  {
    id: 'R', repo: 'radark', name: 'Radark', light: '#0061A8', dark: '#4D9CFF',
    blurb: 'Web app that researches the Mexican market, recommends which products to test with dropshipping, and manages their sales and advertising.',
    stops: ['react', 'astro', 'nest', 'pg', 'redis', 'docker', 'gha', 'tf', 'otel'],
    also: ['Vite', 'Prisma', 'Zod'],
  },
  {
    id: 'N', repo: 'novyra', name: 'Novyra', light: '#7B3F98', dark: '#B983E0',
    team: true,
    blurb: 'Membership learning platform with diagnostic assessments, video courses and Stripe subscriptions. I built the admin operations (background job queues and retries, AI usage, video processing) and the diagnostics data screens, across the React app and the NestJS API.',
    stops: ['react', 'astro', 'nest', 'pg', 'redis', 'docker'],
    also: ['Vite', 'Prisma', 'BullMQ', 'Stripe', 'Claude API', 'S3'],
  },
  {
    id: 'X', repo: 'voltix', name: 'Voltix', light: '#8C5A2B', dark: '#D19A62',
    blurb: 'Energy monitoring app with consumption charts and location data.',
    stops: ['flutter', 'supabase', 'pg'],
    also: ['Dart'],
  },
  {
    id: 'V', repo: 'vortex', name: 'Vortex', light: '#A67C00', dark: '#FFCE3D',
    blurb: 'Online games web app with analytics reports exported to PDF.',
    stops: ['tailwind', 'django', 'pg', 'azure', 'vercel'],
    also: ['Python'],
  },
];

export const stackOf = (line) => line.stops.flatMap((s) => STATIONS[s]);

export const technologyCount = () => new Set(LINES.flatMap(stackOf)).size;

export function mapDescription() {
  return (
    `Network map: ${LINES.length} products and the ${technologyCount()} technologies they run on. ` +
    LINES.map((l) => `${l.name}: ${stackOf(l).join(', ')}.`).join(' ')
  );
}

export const lineById = Object.fromEntries(LINES.map((l) => [l.id, l]));

export function lineForRepo(name) {
  const key = name.toLowerCase();
  return LINES.find((l) => l.repo === key)?.id ?? 'other';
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
