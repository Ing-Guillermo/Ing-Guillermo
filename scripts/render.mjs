// Renders every profile image, in a light (printed map) and a dark (backlit sign) edition.
import { THEMES, LINES, lineById, svgDoc, text, label, bullet, esc, fmt, monthLabel, dayLabel, MONTHS, stackOf, technologyCount, mapDescription } from './lib.mjs';

const W = 1200;

/* ------------------------------------------------------------------ header: the station sign */

export function header(themeName) {
  const t = THEMES[themeName];
  const H = 400;
  const bullets = LINES.map((l, i) => bullet(60 + i * 46, 80, 18, l, themeName)).join('');
  const body =
    `<clipPath id="c"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18"/></clipPath>` +
    `<rect x="0" y="0" width="${W}" height="16" fill="${t.band}" clip-path="url(#c)"/>` +
    bullets +
    `<circle cx="886" cy="80" r="9" fill="${t.contact}"/>` +
    text(906, 88, 'Open to opportunities', { size: 24, weight: 700, fill: t.ink }) +
    text(52, 214, 'Guillermo Jerez', { size: 116, weight: 800, fill: t.ink, spacing: '-2.6' }) +
    text(58, 274, 'Software Engineer', { size: 42, weight: 600, fill: t.ink, spacing: '-0.4' }) +
    `<rect x="58" y="310" width="${W - 116}" height="2" fill="${t.hair}"/>` +
    label(58, 357, 'Change here for', t.muted) +
    text(262, 358, ['Mobile apps', 'Web apps', 'APIs', 'Infrastructure', 'IoT prototypes'], {
      size: 26,
      weight: 600,
      fill: t.ink,
    });
  return svgDoc({
    width: W,
    height: H,
    theme: themeName,
    title: 'Guillermo Jerez, Software Engineer. Mobile apps, web apps, APIs, infrastructure and IoT prototypes. Open to opportunities.',
    body,
  });
}

/* ------------------------------------------------------------------ the network map */

// Lines are products; stops are the technologies each one runs on. Coordinates are laid out
// by hand on a 14-unit lane grid with 45-degree transfers, like a schematic transit diagram.
const ROUTES = {
  Q: 'M194 100 L196 100 L252 156 L620 156 L700 236 L790 236',
  G: 'M194 148 L210 148 L232 170 L330 170 L410 250 L952 250 A20 20 0 0 0 972 230 L972 64',
  H: 'M194 196 L214 196 L226 184 L330 184 L410 264 L952 264 A34 34 0 0 0 986 230 L986 64',
  F: 'M194 244 L200 244 L246 198 L330 198 L410 278 L952 278 A48 48 0 0 0 1000 230 L1000 64',
  R: 'M194 292 L952 292 A62 62 0 0 0 1014 230 L1014 64',
  N: 'M194 340 L214 340 L248 306 L947 306',
  X: 'M194 420 L660 420 L760 320 L790 320',
  V: 'M194 470 L624 470 L760 334 L806 334 L942 470 L1110 470',
};
const TERMINI = { Q: 100, G: 148, H: 196, F: 244, R: 292, N: 340, X: 420, V: 470 };
// Line ends that are not inside an interchange: [x, y, orientation].
const ENDS = [
  ...Object.values(TERMINI).map((y) => [194, y, 'v']),
  [947, 306, 'v'],
  [1110, 470, 'v'],
  ...[972, 986, 1000, 1014].map((x) => [x, 64, 'h']),
];

const INTERCHANGES = [
  { name: ['Expo', 'React Native'], x: 300, y1: 156, y2: 198, lx: 286, ly: 134, anchor: 'start' },
  { name: 'React', x: 300, y1: 292, y2: 306, lx: 286, ly: 342, anchor: 'start' },
  { name: 'Astro', x: 440, y1: 250, y2: 306, lx: 440, ly: 228, anchor: 'middle' },
  { name: 'NestJS', x: 510, y1: 250, y2: 306, lx: 510, ly: 342, anchor: 'middle' },
  { name: 'PostgreSQL', x: 790, y1: 236, y2: 334, lx: 790, ly: 212, anchor: 'middle', major: true },
  { name: 'Redis', x: 860, y1: 250, y2: 306, lx: 860, ly: 342, anchor: 'middle' },
  { name: 'Docker', x: 922, y1: 250, y2: 306, lx: 922, ly: 228, anchor: 'middle' },
  // Stops on the northbound platform branch: horizontal capsules across the vertical lanes.
  { name: 'GitHub Actions', y: 192, x1: 972, x2: 1014, lx: 1036, ly: 200, anchor: 'start' },
  { name: 'Terraform', y: 144, x1: 972, x2: 1014, lx: 1036, ly: 152, anchor: 'start' },
  { name: 'OpenTelemetry', y: 96, x1: 972, x2: 1014, lx: 1036, ly: 104, anchor: 'start' },
];

// Single-line stops: a tick in the line's own colour, on the side where its name sits.
const STOPS = [
  { line: 'Q', name: 'Express', x: 570, y: 156, side: -1 },
  { line: 'G', name: 'LLM APIs', x: 580, y: 250, side: -1 },
  { line: 'X', name: 'Flutter', x: 300, y: 420, side: -1, anchor: 'start', lx: 286 },
  { line: 'X', name: 'Supabase', x: 560, y: 420, side: -1 },
  { line: 'V', name: 'Tailwind CSS', x: 300, y: 470, side: 1, anchor: 'start', lx: 286 },
  { line: 'V', name: 'Django', x: 560, y: 470, side: 1 },
  { line: 'V', name: 'Azure', x: 990, y: 470, side: 1 },
  { line: 'V', name: 'Vercel', x: 1060, y: 470, side: 1 },
];

const ZONES = [
  { name: 'Lines', x: 0, w: 200, shade: false },
  { name: ['Zone 1', 'Interfaces'], x: 200, w: 275, shade: true },
  { name: ['Zone 2', 'Services'], x: 475, w: 225, shade: false },
  { name: ['Zone 3', 'Data'], x: 700, w: 180, shade: true },
  { name: ['Zone 4', 'Platform'], x: 880, w: 320, shade: false },
];

export function map(themeName) {
  const t = THEMES[themeName];
  const H = 600;
  const zones =
    `<clipPath id="c"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18"/></clipPath>` +
    `<g clip-path="url(#c)">` +
    ZONES.filter((z) => z.shade)
      .map((z) => `<rect x="${z.x}" y="0" width="${z.w}" height="${H}" fill="${t.zone}"/>`)
      .join('') +
    `</g>` +
    ZONES.map((z) => label(z.x + 20, 44, z.name, t.muted)).join('');

  const routes = LINES.map(
    (l) =>
      `<path d="${ROUTES[l.id]}" fill="none" stroke="${l[themeName]}" stroke-width="9" stroke-linejoin="round"/>`,
  ).join('');

  const ends = ENDS.map(([x, y, o]) => {
    const color = Object.entries(ROUTES).find(([, d]) => d.includes(`${x} ${y}`))?.[0];
    const c = color ? lineById[color][themeName] : t.ink;
    return o === 'v'
      ? `<rect x="${x - 4}" y="${y - 12}" width="8" height="24" fill="${c}"/>`
      : `<rect x="${x - 12}" y="${y - 4}" width="24" height="8" fill="${c}"/>`;
  }).join('');

  const termini = LINES.map(
    (l) => bullet(50, TERMINI[l.id], 17, l, themeName) + text(76, TERMINI[l.id] + 8, l.name, { size: 22, weight: 800, fill: t.ink }),
  ).join('');

  const stops = STOPS.map((s) => {
    const l = lineById[s.line];
    const y1 = s.side < 0 ? s.y - 17 : s.y;
    const tick = `<rect x="${s.x - 4}" y="${y1}" width="8" height="17" fill="${l[themeName]}"/>`;
    const ly = s.side < 0 ? s.y - 26 : s.y + 42;
    return tick + text(s.lx ?? s.x, ly, s.name, { size: 21, weight: 700, fill: t.ink, anchor: s.anchor ?? 'middle' });
  }).join('');

  const interchanges = INTERCHANGES.map((c) => {
    const rect =
      c.y1 !== undefined
        ? `<rect x="${c.x - 13}" y="${c.y1 - 13}" width="26" height="${c.y2 - c.y1 + 26}" rx="13"`
        : `<rect x="${c.x1 - 13}" y="${c.y - 13}" width="${c.x2 - c.x1 + 26}" height="26" rx="13"`;
    return (
      `${rect} fill="${t.capsule}" stroke="${t.ink}" stroke-width="4"/>` +
      text(c.lx, c.ly, c.name, { size: c.major ? 26 : 21, weight: c.major ? 800 : 700, fill: t.ink, anchor: c.anchor })
    );
  }).join('');

  const legendY = 556;
  const legend =
    text(40, legendY + 8, [`${LINES.length} products`, `${technologyCount()} technologies`, 'each stop is something the line runs on'], {
      size: 19,
      weight: 500,
      fill: t.muted,
    }) +
    `<rect x="764" y="${legendY - 22}" width="22" height="40" rx="11" fill="${t.capsule}" stroke="${t.ink}" stroke-width="4"/>` +
    text(796, legendY + 7, 'Interchange', { size: 19, weight: 600, fill: t.muted }) +
    `<rect x="920" y="${legendY - 4}" width="30" height="9" fill="${t.ink}"/><rect x="931" y="${legendY - 21}" width="8" height="17" fill="${t.ink}"/>` +
    text(960, legendY + 7, 'Stop', { size: 19, weight: 600, fill: t.muted }) +
    `<rect x="1030" y="${legendY - 4}" width="26" height="9" fill="${t.ink}"/><rect x="1056" y="${legendY - 12}" width="8" height="24" fill="${t.ink}"/>` +
    text(1074, legendY + 7, 'End of line', { size: 19, weight: 600, fill: t.muted });

  return svgDoc({
    width: W,
    height: H,
    theme: themeName,
    title: mapDescription(),
    body: zones + `<g>${routes}</g>` + ends + termini + stops + interchanges + legend,
  });
}

/* ------------------------------------------------------------------ the service report */

export function report(themeName, data) {
  const t = THEMES[themeName];
  const months = data.months;
  const first = monthLabel(months[0]);
  const last = monthLabel(months[months.length - 1]);

  const colX0 = 600;
  const colW = 46;
  const barW = 30;
  const colX = (i) => colX0 + i * colW;
  const order = [...LINES.map((l) => l.id), 'other'];
  const colorOf = (id) => (id === 'other' ? t.other : lineById[id][themeName]);

  const top =
    text(48, 66, 'Last 12 months', { size: 30, weight: 800, fill: t.ink, spacing: '-0.3' }) +
    text(48, 98, [`${first} – ${last}`, 'every repository I own or commit to, private included'], {
      size: 20,
      weight: 500,
      fill: t.muted,
    }) +
    text(W - 48, 66, `Updated ${dayLabel(data.generatedAt)}`, { size: 19, weight: 600, fill: t.muted, anchor: 'end' }) +
    months
      .map((m, i) =>
        text(colX(i) + barW / 2, 140, MONTHS[Number(m.slice(5)) - 1][0], { size: 18, weight: 700, fill: t.muted, anchor: 'middle' }),
      )
      .join('');

  const rows = [
    {
      name: 'Commits',
      note: 'on default branches',
      value: fmt(data.commits.total),
      series: data.commits.byMonth.map((m) => m.byLine),
      stacked: true,
    },
    { name: 'Pull requests', note: 'merged', value: fmt(data.pullRequests.total), series: data.pullRequests.byMonth },
    { name: 'Active days', note: 'days with at least one commit', value: fmt(data.activeDays.total), series: data.activeDays.byMonth },
    {
      name: 'Repositories',
      note: [`${data.repositories.private} private`, 'running total by month'],
      value: fmt(data.repositories.total),
      series: data.repositories.byMonth,
    },
  ];

  const rowH = 92;
  const legendH = 50;
  let y = 156;
  let body = '';
  rows.forEach((row, r) => {
    const base = y + 74;
    const maxH = 60;
    const totals = row.series.map((v) => (row.stacked ? Object.values(v).reduce((a, b) => a + b, 0) : v));
    const max = Math.max(1, ...totals);
    const bars = row.series
      .map((v, i) => {
        const x = colX(i);
        if (totals[i] === 0) return `<rect x="${x}" y="${base - 2}" width="${barW}" height="2" fill="${t.hair}"/>`;
        if (!row.stacked) {
          const h = Math.max(3, (v / max) * maxH);
          return `<rect x="${x}" y="${(base - h).toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" fill="${t.ink}"/>`;
        }
        let acc = 0;
        return order
          .filter((id) => v[id])
          .map((id) => {
            const h = Math.max((v[id] / max) * maxH, 2);
            const yy = base - acc - h;
            acc += h;
            return `<rect x="${x}" y="${yy.toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" fill="${colorOf(id)}"/>`;
          })
          .join('');
      })
      .join('');
    body +=
      (r > 0 ? `<rect x="48" y="${y}" width="${W - 96}" height="2" fill="${t.hair}"/>` : '') +
      text(48, y + 46, row.name, { size: 28, weight: 800, fill: t.ink, spacing: '-0.3' }) +
      text(48, y + 74, row.note, { size: 19, weight: 500, fill: t.muted }) +
      text(552, y + 66, row.value, { size: 56, weight: 800, fill: t.ink, anchor: 'end', spacing: '-1' }) +
      bars;
    y += rowH;

    if (row.stacked) {
      // Commit colours follow the map's lines.
      const used = order.filter((id) => data.commits.byMonth.some((m) => m.byLine[id]));
      let lx = 48;
      body += used
        .map((id) => {
          const name = id === 'other' ? 'Other repositories' : lineById[id].name;
          const item =
            `<rect x="${lx}" y="${y + 6}" width="22" height="10" fill="${colorOf(id)}"/>` +
            text(lx + 30, y + 16, name, { size: 18, weight: 600, fill: t.muted });
          lx += 48 + name.length * 9.6;
          return item;
        })
        .join('');
      y += legendH;
    }
  });

  // Languages as a strip map: one route, a stop wherever the language changes.
  body += `<rect x="48" y="${y}" width="${W - 96}" height="2" fill="${t.hair}"/>`;
  body +=
    text(48, y + 50, 'Languages', { size: 28, weight: 800, fill: t.ink, spacing: '-0.3' }) +
    text(48, y + 78, 'share of code by size, across the same repositories', { size: 19, weight: 500, fill: t.muted });
  const stripY = y + 140;
  const x0 = 48;
  const x1 = W - 48;
  const span = x1 - x0;
  const big = data.languages.filter((l) => l.share >= 4);
  const restShare = Math.round((100 - big.reduce((a, b) => a + b.share, 0)) * 10) / 10;
  const segments = [...big, ...(restShare > 0 ? [{ name: 'Other', share: restShare }] : [])];
  let sx = x0;
  body += segments
    .map((s, i) => {
      const w = (s.share / 100) * span;
      const mid = sx + w / 2;
      const seg = `<rect x="${sx.toFixed(1)}" y="${stripY - 5}" width="${w.toFixed(1)}" height="10" fill="${i % 2 ? t.muted : t.ink}"/>`;
      sx += w;
      return (
        seg +
        text(mid, stripY - 24, `${s.share.toFixed(1)}%`, { size: 24, weight: 800, fill: t.ink, anchor: 'middle' }) +
        text(mid, stripY + 44, s.name, { size: 20, weight: 700, fill: t.ink, anchor: 'middle' })
      );
    })
    .join('');
  let acc = 0;
  body += [0, ...segments.map((s) => (acc += s.share))]
    .map((p) => x0 + (Math.min(p, 100) / 100) * span)
    .map((x) => `<rect x="${(x - 9).toFixed(1)}" y="${stripY - 13}" width="18" height="26" rx="9" fill="${t.capsule}" stroke="${t.ink}" stroke-width="4"/>`)
    .join('');
  const others = data.languages.filter((l) => l.share < 4 && l.share >= 0.3).slice(0, 8);
  const H = stripY + (others.length ? 110 : 76);
  if (others.length) {
    body += text(48, stripY + 88, others.map((l, i) => `${i ? '' : 'In other: '}${l.name} ${l.share.toFixed(1)}%`), { size: 18, weight: 500, fill: t.muted, gap: 7 });
  }

  const summary = `Last 12 months: ${fmt(data.commits.total)} commits, ${fmt(data.pullRequests.total)} pull requests merged, ${fmt(data.activeDays.total)} active days, ${fmt(data.repositories.total)} repositories (${data.repositories.private} private). Languages: ${segments.map((l) => `${l.name} ${l.share.toFixed(1)}%`).join(', ')}.`;

  return svgDoc({ width: W, height: H, theme: themeName, title: summary, body: top + body });
}

export function reportSummary(data) {
  const big = data.languages.filter((l) => l.share >= 4).map((l) => `${l.name} ${l.share.toFixed(1)}%`).join(' · ');
  return (
    `<sub><b>${fmt(data.commits.total)}</b> commits · <b>${fmt(data.pullRequests.total)}</b> pull requests merged · ` +
    `<b>${fmt(data.activeDays.total)}</b> active days · <b>${fmt(data.repositories.total)}</b> repositories ` +
    `(${data.repositories.private} private) in the last 12 months · ${esc(big)}. ` +
    `Generated from the GitHub API on ${dayLabel(data.generatedAt)}.</sub>`
  );
}

/* ------------------------------------------------------------------ line bullets for the line guide */

export function lineBullet(line, themeName) {
  return svgDoc({
    width: 40,
    height: 40,
    theme: themeName,
    frame: false,
    font: 'overpass-bullets.woff2',
    title: `${line.name} line`,
    body: bullet(20, 20, 19, line, themeName),
  });
}

/* ------------------------------------------------------------------ contact signs */

const ICONS = {
  // Envelope, chain link and arrow, drawn at 28 units in one 3-unit stroke.
  email: '<rect x="1.5" y="5" width="25" height="18" rx="2.5"/><path d="M2.5 7 L14 15.5 L25.5 7"/>',
  linkedin: '<rect x="1.5" y="1.5" width="25" height="25" rx="4"/><path d="M8 12 V21 M8 7.5 V7.6 M13 21 V12 M13 15.5 C13 12 20 11 20 15.5 V21"/>',
  portfolio: '<circle cx="14" cy="14" r="12.5"/><path d="M1.5 14 H26.5 M14 1.5 C7 8 7 20 14 26.5 M14 1.5 C21 8 21 20 14 26.5"/>',
};

export function contactSign(kind, title, detail, themeName) {
  const t = THEMES[themeName];
  const width = detail ? 560 : 300;
  const H = 80;
  const body =
    `<rect x="0" y="0" width="${width}" height="${H}" rx="16" fill="${t.contact}"/>` +
    `<g transform="translate(26 26)" fill="none" stroke="${t.onContact}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${ICONS[kind]}</g>` +
    text(74, detail ? 37 : 50, title, { size: 26, weight: 800, fill: t.onContact }) +
    (detail ? text(74, 64, detail, { size: 21, weight: 600, fill: t.onContact }) : '') +
    `<path d="M${width - 52} 40 H${width - 26} M${width - 37} 29 L${width - 26} 40 L${width - 37} 51" fill="none" stroke="${t.onContact}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  return svgDoc({ width, height: H, theme: themeName, frame: false, title: detail ? `${title}: ${detail}` : title, body });
}

/* ------------------------------------------------------------------ README blocks */

const themed = (base, attrs) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="./assets/${base}-dark.svg">` +
  `<img src="./assets/${base}-light.svg" ${attrs}></picture>`;

export function mapBlock() {
  return themed('map', `width="100%" alt="${esc(mapDescription())}"`);
}

export function lineGuideBlock() {
  const rows = LINES.map((l) => {
    const name = `<b>${esc(l.name)}</b>${l.team ? ' <sub>team project</sub>' : ''}`;
    const stack = `<sub>${stackOf(l).map(esc).join(' · ')}${l.also.length ? `  +  ${l.also.map(esc).join(' · ')}` : ''}</sub>`;
    return (
      `  <tr>\n` +
      `    <td width="44" valign="top">${themed(`lines/${l.id.toLowerCase()}`, `width="32" alt="${l.id} line"`)}</td>\n` +
      `    <td valign="top">${name}<br>${esc(l.blurb)}<br>${stack}</td>\n` +
      `  </tr>`
    );
  }).join('\n');
  return `<table>\n${rows}\n</table>`;
}
