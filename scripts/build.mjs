// Builds the profile images.
//   node scripts/build.mjs            collect fresh stats, then render everything
//   node scripts/build.mjs --offline  render from the committed snapshot only
// The token comes from GH_TOKEN (the workflow passes the METRICS_TOKEN secret) or, locally,
// from the GitHub CLI.
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { collect } from './collect.mjs';
import { ROOT, THEMES, LINES, STATIONS, contrast } from './lib.mjs';
import { header, map, report, reportSummary, lineBullet, contactSign, mapBlock, lineGuideBlock } from './render.mjs';

const SNAPSHOT = join(ROOT, 'data', 'stats.json');
const ASSETS = join(ROOT, 'assets');
const README = join(ROOT, 'README.md');
const CONTACT = { email: 'jerezbrocaguille@gmail.com' };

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

// The map draws stations; the line guide lists them. A station named in a line's extras would
// claim a stop the line is not drawn through.
function checkLines() {
  const stationNames = new Set(Object.values(STATIONS).flat());
  for (const l of LINES) {
    for (const s of l.stops) if (!STATIONS[s]) throw new Error(`${l.name}: unknown station "${s}".`);
    for (const extra of l.also) {
      if (stationNames.has(extra)) {
        throw new Error(`${l.name}: "${extra}" is a map station; add it to the line's stops and route, not to also.`);
      }
    }
  }
}

function checkContrast() {
  for (const t of Object.values(THEMES)) {
    const warn = (what, ratio, min) => ratio < min && console.warn(`contrast: ${what} on ${t.name} is ${ratio.toFixed(2)} (< ${min})`);
    warn('muted text', contrast(t.muted, t.ground), 4.5);
    warn('ink text', contrast(t.ink, t.ground), 4.5);
    warn('contact text', contrast(t.onContact, t.contact), 4.5);
    for (const l of LINES) warn(`${l.name} line`, contrast(l[t.name], t.ground), 3);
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
checkLines();
checkContrast();
const data = await stats(offline);

for (const theme of Object.keys(THEMES)) {
  write(join(ASSETS, `header-${theme}.svg`), header(theme));
  write(join(ASSETS, `map-${theme}.svg`), map(theme));
  write(join(ASSETS, `report-${theme}.svg`), report(theme, data));
  for (const l of LINES) write(join(ASSETS, 'lines', `${l.id.toLowerCase()}-${theme}.svg`), lineBullet(l, theme));
}
// Contact signs sit inside links, where GitHub cannot swap themed images, so they have one
// edition: dark teal with white type reads on both GitHub themes.
write(join(ASSETS, 'contact', 'email.svg'), contactSign('email', 'Email', CONTACT.email, 'light'));
write(join(ASSETS, 'contact', 'linkedin.svg'), contactSign('linkedin', 'LinkedIn', '', 'light'));
write(join(ASSETS, 'contact', 'portfolio.svg'), contactSign('portfolio', 'Portfolio', '', 'light'));
updateReadme(data);

console.log(
  `Rendered from ${offline ? 'snapshot' : 'GitHub'}: ${data.commits.total} commits, ${data.pullRequests.total} merged PRs, ` +
    `${data.repositories.total} repositories (${data.repositories.private} private).`,
);
