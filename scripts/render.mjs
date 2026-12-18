// Renders every profile image, in a light (printed map) and a dark (backlit sign) edition.
import {
  THEMES, LINES, PROFILE, STATIONS, ZONES, stationNames, lineById, svgDoc, text, label, bullet, esc, fmt, measure,
  monthLabel, dayLabel, MONTHS, stackOf, technologyCount, mapDescription,
} from './lib.mjs';
import { pictogram, iconFor, parseItem, githubMark } from './pictograms.mjs';

const W = 1200;

/* ------------------------------------------------------------------ header: the station sign */

export function header(themeName) {
  const t = THEMES[themeName];
  const H = 400;
  // The bullets of the lines on the map; with none shown, the availability lamp takes their place.
  const shown = LINES.slice(0, 17);
  const bullets = shown.map((l, i) => bullet(60 + i * 46, 80, 18, l, themeName)).join('');
  const lampX = shown.length ? 886 : 66;
  const body =
    `<clipPath id="c"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18"/></clipPath>` +
    `<rect x="0" y="0" width="${W}" height="16" fill="${t.band}" clip-path="url(#c)"/>` +
    bullets +
    `<circle cx="${lampX}" cy="80" r="9" fill="${t.contact}"/>` +
    text(lampX + 20, 88, 'Open to opportunities', { size: 24, weight: 700, fill: t.ink }) +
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

// The map is laid out from profile.json on every build, so showing or hiding a project redraws
// it. Lines run east on parallel lanes, one per product, in profile order. Stations are columns
// grouped into fare zones; each carries its pictogram and a name set at 45 degrees, like the
// strip maps above train doors. Lines that share a station meet in an interchange capsule.
const LANE = 40;
const TILE = 34;
const STATION_TYPE = { size: 20, weight: 700 };
const stationLabel = (id) => {
  const names = stationNames(id);
  return names.length > 1 ? names : names[0];
};

function layoutColumns(used, zones, x0, right, widthOf) {
  const place = (pitch) => {
    let x = x0;
    const xs = {};
    const bands = [];
    for (const z of zones) {
      const inner = (z.stations.length - 1) * pitch;
      const w = Math.max(inner + pitch, z.labelW + 34);
      const first = x + (w - inner) / 2;
      z.stations.forEach((id, i) => (xs[id] = first + i * pitch));
      bands.push({ z, x, w });
      x += w;
    }
    return { xs, bands, end: x };
  };
  // A name rises at 45 degrees from its column, so its run to the right is width / sqrt 2.
  const fits = (pitch) => {
    const p = place(pitch);
    return p.end <= right && used.every((id) => p.xs[id] + widthOf(id) * Math.SQRT1_2 + 6 <= right);
  };
  let lo = 32;
  let hi = 170;
  if (!fits(lo)) console.warn('map: too many stations to fit their names; some may run past the frame.');
  for (let k = 0; k < 24; k++) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) lo = mid;
    else hi = mid;
  }
  return place(Math.floor(lo));
}

export function map(themeName) {
  const t = THEMES[themeName];
  const lines = LINES;
  const used = Object.keys(STATIONS).filter((id) => lines.some((l) => l.stops.includes(id)));
  const labelW = Object.fromEntries(used.map((id) => [id, measure(stationLabel(id), STATION_TYPE.size, STATION_TYPE.weight)]));
  const zones = ZONES.map((z, k) => ({ ...z, n: k + 1, stations: used.filter((id) => STATIONS[id].zone === z.id) }))
    .filter((z) => z.stations.length)
    .map((z) => ({ ...z, labelW: Math.max(measure(`ZONE ${z.n}`, 18, 700, 2.2), measure(z.name.toUpperCase(), 18, 700, 2.2)) }));

  // Termini on the left: bullet and name, then the lines set off from a start bar.
  const trackX = Math.max(190, Math.ceil(76 + Math.max(...lines.map((l) => measure(l.name, 22, 800))) + 22));
  const RIGHT = W - 30;
  const { xs, bands } = layoutColumns(used, zones, trackX + 30, RIGHT, (id) => labelW[id]);

  const rise = Math.max(...used.map((id) => labelW[id])) * Math.SQRT1_2;
  const tileY = Math.round(34 + rise + 12);
  const lane0 = tileY + TILE + 46;
  const laneY = (i) => lane0 + i * LANE;
  const zoneY = laneY(lines.length - 1) + 60;
  const legendY = zoneY + 24 + 62;
  const H = legendY + 36;
  const bandBottom = zoneY + 24 + 24;

  const zonesSvg =
    `<clipPath id="c"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18"/></clipPath>` +
    `<g clip-path="url(#c)">` +
    bands
      .filter((b) => b.z.n % 2 === 1)
      .map((b) => `<rect x="${b.x.toFixed(1)}" y="0" width="${b.w.toFixed(1)}" height="${bandBottom}" fill="${t.zone}"/>`)
      .join('') +
    `</g>` +
    label(40, zoneY, 'Lines', t.muted) +
    bands.map((b) => label(b.x + 17, zoneY, `Zone ${b.z.n}`, t.muted) + label(b.x + 17, zoneY + 24, b.z.name, t.muted)).join('');

  const stopsAt = (id) => lines.flatMap((l, i) => (l.stops.includes(id) ? [i] : []));

  // A hairline from each pictogram down to the deepest lane that stops there.
  const guides = used
    .map((id) => {
      const y1 = tileY + TILE;
      const y2 = laneY(Math.max(...stopsAt(id)));
      return `<rect x="${(xs[id] - 1).toFixed(1)}" y="${y1}" width="2" height="${y2 - y1}" fill="${t.hair}"/>`;
    })
    .join('');

  const routes = lines
    .map((l, i) => {
      const y = laneY(i);
      const end = xs[l.stops.at(-1)] + 26;
      return (
        `<path d="M${trackX} ${y} H${end.toFixed(1)}" fill="none" stroke="${l[themeName]}" stroke-width="9"/>` +
        `<rect x="${trackX - 4}" y="${y - 12}" width="8" height="24" fill="${l[themeName]}"/>` +
        `<rect x="${(end - 4).toFixed(1)}" y="${y - 12}" width="8" height="24" fill="${l[themeName]}"/>`
      );
    })
    .join('');

  const termini = lines
    .map((l, i) => bullet(50, laneY(i), 17, l, themeName) + text(76, laneY(i) + 8, l.name, { size: 22, weight: 800, fill: t.ink }))
    .join('');

  // One line stopping: a tick in its colour. Several: a capsule over each run of adjacent lanes,
  // with an ink connector between runs when a non-stopping lane sits between them.
  const stations = used
    .map((id) => {
      const x = xs[id];
      const at = stopsAt(id);
      if (at.length === 1) {
        const l = lines[at[0]];
        return `<rect x="${(x - 4).toFixed(1)}" y="${laneY(at[0]) - 17}" width="8" height="17" fill="${l[themeName]}"/>`;
      }
      const runs = [];
      for (const i of at) {
        if (runs.length && runs.at(-1).at(-1) === i - 1) runs.at(-1).push(i);
        else runs.push([i]);
      }
      const connectors = runs
        .slice(1)
        .map((r, k) => {
          const y1 = laneY(runs[k].at(-1)) + 13;
          const y2 = laneY(r[0]) - 13;
          return `<rect x="${(x - 3).toFixed(1)}" y="${y1}" width="6" height="${y2 - y1}" fill="${t.ink}"/>`;
        })
        .join('');
      const capsules = runs
        .map((r) => {
          const y1 = laneY(r[0]) - 13;
          const h = laneY(r.at(-1)) - laneY(r[0]) + 26;
          return `<rect x="${(x - 13).toFixed(1)}" y="${y1}" width="26" height="${h}" rx="13" fill="${t.capsule}" stroke="${t.ink}" stroke-width="4"/>`;
        })
        .join('');
      return connectors + capsules;
    })
    .join('');

  const signs = used
    .map((id) => {
      const x = xs[id];
      const name = stationLabel(id);
      return (
        pictogram(Math.round(x - TILE / 2), tileY, TILE, STATIONS[id].icon, themeName, [name].flat().join(' · ')) +
        text(0, 0, name, {
          ...STATION_TYPE,
          fill: t.ink,
          extra: ` transform="translate(${(x - 3).toFixed(1)} ${tileY - 11}) rotate(-45)"`,
        })
      );
    })
    .join('');

  const products = lines.length === 1 ? '1 product' : `${lines.length} products`;
  // The key lists only the symbols this map uses, set flush right.
  const counts = used.map((id) => stopsAt(id).length);
  const keys = [
    counts.some((c) => c > 1) && {
      w: 22,
      name: 'Interchange',
      draw: (x) => `<rect x="${x}" y="${legendY - 22}" width="22" height="40" rx="11" fill="${t.capsule}" stroke="${t.ink}" stroke-width="4"/>`,
    },
    counts.some((c) => c === 1) && {
      w: 30,
      name: 'Stop',
      draw: (x) => `<rect x="${x}" y="${legendY - 4}" width="30" height="9" fill="${t.ink}"/><rect x="${x + 11}" y="${legendY - 21}" width="8" height="17" fill="${t.ink}"/>`,
    },
    {
      w: 34,
      name: 'End of line',
      draw: (x) => `<rect x="${x}" y="${legendY - 4}" width="26" height="9" fill="${t.ink}"/><rect x="${x + 26}" y="${legendY - 12}" width="8" height="24" fill="${t.ink}"/>`,
    },
  ].filter(Boolean);
  const keyType = { size: 19, weight: 600 };
  let kx = W - 24 - keys.reduce((sum, k, i) => sum + k.w + 10 + measure(k.name, keyType.size, keyType.weight) + (i ? 34 : 0), 0);
  const legend =
    text(40, legendY + 8, [products, `${technologyCount()} technologies`, 'each stop is something the line runs on'], {
      size: 19,
      weight: 500,
      fill: t.muted,
    }) +
    keys
      .map((k) => {
        const out = k.draw(Math.round(kx)) + text(Math.round(kx + k.w + 10), legendY + 7, k.name, { ...keyType, fill: t.muted });
        kx += k.w + 10 + measure(k.name, keyType.size, keyType.weight) + 34;
        return out;
      })
      .join('');

  return svgDoc({
    width: W,
    height: H,
    theme: themeName,
    title: mapDescription(),
    body: zonesSvg + guides + `<g>${routes}</g>` + termini + stations + signs + legend,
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
  // Commits are coloured by the lines on the map; hidden projects fold into "other". With no
  // line on the map the row draws plain ink bars like the others.
  const shown = new Set(LINES.map((l) => l.id));
  const order = [...LINES.map((l) => l.id), 'other'];
  const colorOf = (id) => (id === 'other' ? t.other : lineById[id][themeName]);
  const fold = (byLine) => {
    const out = {};
    for (const [id, v] of Object.entries(byLine)) {
      const key = shown.has(id) ? id : 'other';
      out[key] = (out[key] ?? 0) + v;
    }
    return out;
  };
  const commitSeries = data.commits.byMonth.map((m) => fold(m.byLine));
  const stackCommits = shown.size > 0;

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
      series: stackCommits ? commitSeries : commitSeries.map((v) => Object.values(v).reduce((a, b) => a + b, 0)),
      stacked: stackCommits,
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
      const used = order.filter((id) => commitSeries.some((v) => v[id]));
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

/* ------------------------------------------------------------------ the toolbox board */

// Every technology in profile.json's toolbox, one row of pictograms per group, flowing like the
// list of connections on a station's information board.
const BOARD = { tile: 40, x0: 262, row: 62, gap: 38, name: { size: 21, weight: 600 }, note: { size: 18, weight: 500 } };

export function toolbox(themeName) {
  const t = THEMES[themeName];
  const right = W - 48;
  let y = 38;
  let body = '';
  PROFILE.toolbox.forEach((g, gi) => {
    if (gi) {
      body += `<rect x="48" y="${y}" width="${W - 96}" height="2" fill="${t.hair}"/>`;
      y += 28;
    }
    const top = y;
    let x = BOARD.x0;
    let row = 0;
    for (const item of g.items) {
      const { name, note } = parseItem(item);
      const nameW = measure(name, BOARD.name.size, BOARD.name.weight);
      const noteW = note ? 9 + measure(note, BOARD.note.size, BOARD.note.weight) : 0;
      const w = BOARD.tile + 13 + nameW + noteW;
      if (x > BOARD.x0 && x + w > right) {
        row += 1;
        x = BOARD.x0;
      }
      const ry = top + row * BOARD.row;
      const base = ry + BOARD.tile / 2 + 7;
      body +=
        pictogram(x, ry, BOARD.tile, iconFor(name), themeName, name) +
        text(x + BOARD.tile + 13, base, name, { ...BOARD.name, fill: t.ink }) +
        (note ? text(x + BOARD.tile + 13 + nameW + 9, base, note, { ...BOARD.note, fill: t.muted }) : '');
      x += w + BOARD.gap;
    }
    body += label(48, top + BOARD.tile / 2 + 7, g.group, t.muted);
    y = top + row * BOARD.row + BOARD.tile + 28;
  });
  const H = y + 10;
  return svgDoc({ width: W, height: H, theme: themeName, title: toolboxText(), body });
}

export const toolboxText = () => `Toolbox. ${PROFILE.toolbox.map((g) => `${g.group}: ${g.items.join(', ')}.`).join(' ')}`;

/* ------------------------------------------------------------------ contact signs */

const ICONS = {
  // Envelope, LinkedIn mark and globe, drawn at 28 units in one 3-unit stroke.
  email: '<rect x="1.5" y="5" width="25" height="18" rx="2.5"/><path d="M2.5 7 L14 15.5 L25.5 7"/>',
  linkedin: '<rect x="1.5" y="1.5" width="25" height="25" rx="4"/><path d="M8 12 V21 M8 7.5 V7.6 M13 21 V12 M13 15.5 C13 12 20 11 20 15.5 V21"/>',
  portfolio: '<circle cx="14" cy="14" r="12.5"/><path d="M1.5 14 H26.5 M14 1.5 C7 8 7 20 14 26.5 M14 1.5 C21 8 21 20 14 26.5"/>',
};

export const CONTACT_KINDS = [
  { kind: 'email', title: 'Email' },
  { kind: 'linkedin', title: 'LinkedIn' },
  { kind: 'github', title: 'GitHub' },
  { kind: 'portfolio', title: 'Portfolio' },
];

// What the sign says under its title: the address, without the scheme.
export function contactDetail(kind, value) {
  if (!value) return '';
  const plain = kind === 'email' ? value : value.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
  if (measure(plain, 21, 600) <= 420) return plain;
  let cut = plain;
  while (cut.length > 1 && measure(`${cut}…`, 21, 600) > 420) cut = cut.slice(0, -1);
  return `${cut}…`;
}

// All four signs share one width so they sit in a tidy grid. A sign without a link yet keeps
// its place, with no detail and no arrow.
export function contactSign(kind, title, detail) {
  const t = THEMES.light;
  const width = 560;
  const H = 80;
  const icon =
    kind === 'github'
      ? githubMark(26, 26, 28, t.onContact)
      : `<g transform="translate(26 26)" fill="none" stroke="${t.onContact}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${ICONS[kind]}</g>`;
  const body =
    `<rect x="0" y="0" width="${width}" height="${H}" rx="16" fill="${t.contact}"/>` +
    icon +
    text(74, detail ? 37 : 50, title, { size: 26, weight: 800, fill: t.onContact }) +
    (detail
      ? text(74, 64, detail, { size: 21, weight: 600, fill: t.onContact }) +
        `<path d="M${width - 52} 40 H${width - 26} M${width - 37} 29 L${width - 26} 40 L${width - 37} 51" fill="none" stroke="${t.onContact}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`
      : '');
  return svgDoc({ width, height: H, theme: 'light', frame: false, title: detail ? `${title}: ${detail}` : title, body });
}

/* ------------------------------------------------------------------ README blocks */

const themed = (base, attrs) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="./assets/${base}-dark.svg">` +
  `<img src="./assets/${base}-light.svg" ${attrs}></picture>`;

// Sections about projects exist only while at least one project is shown.
export function mapBlock() {
  if (!LINES.length) return '';
  return `## Network map\n\n${themed('map', `width="100%" alt="${esc(mapDescription())}"`)}`;
}

export function lineGuideBlock() {
  if (!LINES.length) return '';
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
  const intro = `Every line on the map, in the same order. The source code of these products is private; I am happy to walk you through any of it.`;
  return `## Line guide\n\n${intro}\n\n<table>\n${rows}\n</table>`;
}

export function toolboxBlock() {
  const list = PROFILE.toolbox.map((g) => `- **${esc(g.group)}:** ${g.items.map(esc).join(', ')}`).join('\n');
  return (
    `${themed('toolbox', `width="100%" alt="${esc(toolboxText())}"`)}\n\n` +
    `<details>\n<summary>Toolbox as text</summary>\n\n${list}\n\n</details>`
  );
}

export function contactBlock() {
  const { contact } = PROFILE;
  const href = { email: contact.email && `mailto:${contact.email}`, linkedin: contact.linkedin, github: contact.github, portfolio: contact.portfolio };
  return CONTACT_KINDS.map(({ kind, title }) => {
    const detail = contactDetail(kind, contact[kind]);
    const alt = detail ? `${title}: ${detail}` : title;
    // A sign still waiting for its link points at this section instead of a dead URL.
    return `<a href="${esc(href[kind] || '#contact')}"><img src="./assets/contact/${kind}.svg" height="56" alt="${esc(alt)}"></a>`;
  }).join('\n');
}
