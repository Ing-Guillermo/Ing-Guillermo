// Builds the profile images and the README blocks from profile.json and the GitHub API.
//   node scripts/build.mjs            collect fresh stats, then render everything
//   node scripts/build.mjs --offline  render from the committed snapshot only
// The token comes from GH_TOKEN (the workflow passes the METRICS_TOKEN secret) or, locally,
// from the GitHub CLI.
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { collect } from './collect.mjs';
import { ROOT, THEMES, ALL_LINES, LINES, PROFILE, contrast } from './lib.mjs';
import {
  header, map, report, reportSummary, lineBullet, toolbox, contactSign, contactDetail, CONTACT_KINDS,
  mapBlock, lineGuideBlock, toolboxBlock, contactBlock,
} from './render.mjs';
import { missingIcons } from './pictograms.mjs';

const SNAPSHOT = join(ROOT, 'data', 'stats.json');
const ASSETS = join(ROOT, 'assets');
const README = join(ROOT, 'README.md');

function token() {
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
  try {
    return execSync('gh auth token', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

function write(path, content) {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, content);
}

function checkContrast() {
  for (const t of Object.values(THEMES)) {
    const warn = (what, ratio, min) => ratio < min && console.warn(`contrast: ${what} on ${t.name} is ${ratio.toFixed(2)} (< ${min})`);
    warn('muted text', contrast(t.muted, t.ground), 4.5);
    warn('ink text', contrast(t.ink, t.ground), 4.5);
    warn('contact text', contrast(t.onContact, t.contact), 4.5);
    for (const l of ALL_LINES) warn(`${l.name} line`, contrast(l[t.name], t.ground), 3);
  }
}

async function stats(offline) {
  const previous = existsSync(SNAPSHOT) ? JSON.parse(readFileSync(SNAPSHOT, 'utf8')) : null;
  if (offline) {
    if (!previous) throw new Error('No snapshot at data/stats.json: run once without --offline.');
    return previous;
  }
  const tk = token();
  if (!tk) throw new Error('No token: set GH_TOKEN, or sign in with the GitHub CLI.');
  const fresh = await collect(tk);
  // A token that cannot read private repositories would quietly shrink every number.
  if (previous?.repositories.private > 0 && fresh.repositories.private === 0) {
    throw new Error(
      'The token sees no private repositories, but the last snapshot had some. ' +
        'Give METRICS_TOKEN the `repo` and `read:org` scopes; the snapshot was left as it was.',
    );
  }
  write(SNAPSHOT, JSON.stringify(fresh, null, 2) + '\n');
  return fresh;
}

// README.md keeps generated blocks between <!-- name:start --> and <!-- name:end --> markers,
// so the text a phone reader sees always says what the images say.
function updateReadme(data) {
  if (!existsSync(README)) return;
  const blocks = {
    'network-map': mapBlock(),
    'service-report': reportSummary(data),
    'line-guide': lineGuideBlock(),
    toolbox: toolboxBlock(),
    contact: contactBlock(),
  };
  let md = readFileSync(README, 'utf8');
  for (const [name, content] of Object.entries(blocks)) {
    const start = `<!-- ${name}:start -->`;
    const end = `<!-- ${name}:end -->`;
    const i = md.indexOf(start);
    const j = md.indexOf(end);
    if (i < 0 || j < i) throw new Error(`README.md is missing the ${name} markers.`);
    md = `${md.slice(0, i + start.length)}\n${content}\n${md.slice(j)}`;
  }
  writeFileSync(README, md);
}

const offline = process.argv.includes('--offline');
checkContrast();
const data = await stats(offline);

for (const theme of Object.keys(THEMES)) {
  write(join(ASSETS, `header-${theme}.svg`), header(theme));
  write(join(ASSETS, `report-${theme}.svg`), report(theme, data));
  write(join(ASSETS, `toolbox-${theme}.svg`), toolbox(theme));
  if (LINES.length) write(join(ASSETS, `map-${theme}.svg`), map(theme));
  for (const l of LINES) write(join(ASSETS, 'lines', `${l.id.toLowerCase()}-${theme}.svg`), lineBullet(l, theme));
}

// Images of hidden projects go, so the repository holds only what the profile shows.
const keep = new Set(LINES.flatMap((l) => Object.keys(THEMES).map((theme) => `${l.id.toLowerCase()}-${theme}.svg`)));
const linesDir = join(ASSETS, 'lines');
if (existsSync(linesDir)) for (const f of readdirSync(linesDir)) if (!keep.has(f)) rmSync(join(linesDir, f));
if (!LINES.length) for (const theme of Object.keys(THEMES)) rmSync(join(ASSETS, `map-${theme}.svg`), { force: true });

// Contact signs sit inside links, where GitHub cannot swap themed images, so they have one
// edition: dark teal with white type reads on both GitHub themes.
for (const { kind, title } of CONTACT_KINDS) {
  write(join(ASSETS, 'contact', `${kind}.svg`), contactSign(kind, title, contactDetail(kind, PROFILE.contact[kind])));
}
updateReadme(data);

console.log(
  `Rendered from ${offline ? 'snapshot' : 'GitHub'}: ${data.commits.total} commits, ${data.pullRequests.total} merged PRs, ` +
    `${data.repositories.total} repositories (${data.repositories.private} private). ` +
    `Projects shown: ${LINES.length ? LINES.map((l) => l.name).join(', ') : 'none'}.`,
);
const noMark = missingIcons();
if (noMark.length) {
  console.warn(`No logo vendored for: ${noMark.join(', ')}. Add one with: node scripts/vendor-icons.mjs <slug>`);
}
const pending = CONTACT_KINDS.filter(({ kind }) => !PROFILE.contact[kind]).map(({ title }) => title);
if (pending.length) console.warn(`Contact signs without a link yet: ${pending.join(', ')} (set them in profile.json).`);
