---
name: Guillermo Jerez, Software Engineer
description: A GitHub profile drawn as a transit network. Products are coloured lines, technologies are stations.
colors:
  map-stock: "#F5F4EF"
  map-zone: "#ECEAE2"
  map-ink: "#16181D"
  map-muted: "#585D66"
  map-hairline: "#D3D0C6"
  map-capsule: "#FFFFFF"
  map-other: "#8A8F98"
  sign-ground: "#101318"
  sign-zone: "#161A21"
  sign-ink: "#F3F2EC"
  sign-muted: "#A4AAB4"
  sign-hairline: "#2A2F38"
  sign-other: "#6E7580"
  contact-teal: "#00756F"
  contact-teal-lit: "#2EC4B6"
  on-contact-teal: "#FFFFFF"
  on-contact-teal-lit: "#08120F"
  line-q-resqnote: "#C2185B"
  line-q-resqnote-lit: "#F2559A"
  line-g-glot: "#D52B1E"
  line-g-glot-lit: "#FF5A4F"
  line-h-halt: "#00843D"
  line-h-halt-lit: "#34C27A"
  line-f-feast: "#D26400"
  line-f-feast-lit: "#FF9640"
  line-r-radark: "#0061A8"
  line-r-radark-lit: "#4D9CFF"
  line-n-novyra: "#7B3F98"
  line-n-novyra-lit: "#B983E0"
  line-x-voltix: "#8C5A2B"
  line-x-voltix-lit: "#D19A62"
  line-v-vortex: "#A67C00"
  line-v-vortex-lit: "#FFCE3D"
typography:
  display:
    fontFamily: "Overpass, Segoe UI, Helvetica, Arial, sans-serif"
    fontSize: "116px"
    fontWeight: 800
    letterSpacing: "-2.6px"
  headline:
    fontFamily: "Overpass, Segoe UI, Helvetica, Arial, sans-serif"
    fontSize: "42px"
    fontWeight: 600
    letterSpacing: "-0.4px"
  figure:
    fontFamily: "Overpass, Segoe UI, Helvetica, Arial, sans-serif"
    fontSize: "56px"
    fontWeight: 800
    letterSpacing: "-1px"
    fontFeature: "tnum"
  title:
    fontFamily: "Overpass, Segoe UI, Helvetica, Arial, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    letterSpacing: "-0.3px"
  station:
    fontFamily: "Overpass, Segoe UI, Helvetica, Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 700
  body:
    fontFamily: "Overpass, Segoe UI, Helvetica, Arial, sans-serif"
    fontSize: "19px"
    fontWeight: 500
    fontFeature: "tnum"
  label:
    fontFamily: "Overpass, Segoe UI, Helvetica, Arial, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    letterSpacing: "2.2px"
rounded:
  frame: "18px"
  sign: "16px"
  capsule: "13px"
  pictogram: "22%"
spacing:
  hairline: "2px"
  tick: "8px"
  line: "9px"
  band: "16px"
  inset: "48px"
  inset-sign: "58px"
  row: "92px"
  lane: "40px"
components:
  station-sign:
    backgroundColor: "{colors.map-stock}"
    textColor: "{colors.map-ink}"
    typography: "{typography.display}"
    rounded: "{rounded.frame}"
    width: "1200px"
    height: "400px"
  station-sign-dark:
    backgroundColor: "{colors.sign-ground}"
    textColor: "{colors.sign-ink}"
    typography: "{typography.display}"
    rounded: "{rounded.frame}"
    width: "1200px"
    height: "400px"
  network-map:
    backgroundColor: "{colors.map-stock}"
    textColor: "{colors.map-ink}"
    typography: "{typography.station}"
    rounded: "{rounded.frame}"
    width: "1200px"
  service-report:
    backgroundColor: "{colors.map-stock}"
    textColor: "{colors.map-ink}"
    typography: "{typography.figure}"
    rounded: "{rounded.frame}"
    padding: "48px"
    width: "1200px"
  interchange-capsule:
    backgroundColor: "{colors.map-capsule}"
    textColor: "{colors.map-ink}"
    rounded: "{rounded.capsule}"
    width: "26px"
  pictogram:
    backgroundColor: "brand colour, or {colors.map-ink} when the brand colour sinks into the ground"
    rounded: "{rounded.pictogram}"
    size: "34px on the map, 40px on the toolbox board"
  toolbox-board:
    backgroundColor: "{colors.map-stock}"
    textColor: "{colors.map-ink}"
    typography: "{typography.station}"
    rounded: "{rounded.frame}"
    padding: "48px"
    width: "1200px"
  line-bullet:
    backgroundColor: "{colors.line-q-resqnote}"
    textColor: "{colors.map-capsule}"
    size: "40px"
  contact-sign:
    backgroundColor: "{colors.contact-teal}"
    textColor: "{colors.on-contact-teal}"
    typography: "{typography.title}"
    rounded: "{rounded.sign}"
    padding: "26px"
    height: "80px"
    width: "560px"
---

# Design System: Guillermo Jerez, Software Engineer

## Overview

**Creative North Star: "The Network Map"**

The profile reads like a city transit network. Every product is a coloured line; every technology it runs on is a station, marked with its pictogram; the shared foundations (Expo, NestJS, PostgreSQL, Docker and the platform stack) are interchanges where many lines meet. The map is the argument: a reader sees at a glance what gets built, how often the same foundations recur, and where the work concentrates.

Which products are on the map is an editorial choice made in `profile.json`: each project has a `show` switch, and the map, line guide, station-sign bullets and commit colours are all recomputed from it on every build. With no product shown, the project sections leave the page entirely rather than showing an empty map.

The world comes in two drawn editions. In light, it is printed map stock: warm off-white paper, near-black ink, fare zones as faint tinted bands. In dark, it is a backlit station sign: deep blue-black ground, paper-white type, the line colours lifted so they glow without any glow effect. Both editions are drawn deliberately; neither is an inversion of the other.

Density is that of a good wayfinding sign: few voices, large type, thick flat strokes, everything labelled. Every figure states what it counts and shows its trend.

**Key Characteristics:**
- One typeface, Overpass, for every voice, from the 116px name to the 18px tracked zone label.
- Every product shown owns one line colour everywhere it appears; products are switched on and off in `profile.json`.
- Technologies carry pictograms: a rounded tile in the brand's colour with its mark, the way a transit map shows connecting services.
- Lines are thick flat strokes at 0 and 45 degrees; stations are ticks; interchanges are white capsules with an ink outline.
- Flat throughout: depth comes only from strokes overlapping strokes.
- Every image has a light and a dark edition, and every word an image says is also written in Markdown below it.

## Colors

A quiet paper-and-ink neutral system carrying eight saturated line colours and one reserved teal.

### Primary
- **Line colours** (`line-*` tokens, light / `-lit` dark): ResQNote raspberry (Q), Glot signal red (G), Halt route green (H), Feast amber orange (F), Radark district blue (R), Novyra plum (N), Voltix copper brown (X), Vortex mustard (V). They colour the product's route on the map, its line bullet, its single-line stop ticks, and its share of the commit bars in the service report. The `-lit` variants are the same hues raised for the dark sign so each keeps at least 3:1 against the ground.

- **Brand pictograms**: each technology tile carries its brand colour (from Simple Icons) with the mark in white or ink, whichever reads better. Where the brand colour would sink into the ground (contrast under 1.6:1, as with Express or Vercel on the dark sign, or JavaScript and Vitest on map stock) the tile turns over: an ink tile carrying the mark in its brand colour. Brand colours live only inside these tiles; they never colour a line, a label or a bar.

### Secondary
- **Contact Teal** (`contact-teal` light, `contact-teal-lit` dark): the contact sign and the availability lamp on the station sign. Text on it uses `on-contact-teal` (white) or `on-contact-teal-lit` (near-black) at 4.5:1 or better.

### Neutral
- **Map Stock / Sign Ground** (`map-stock`, `sign-ground`): the image ground, framed by a 2px hairline.
- **Fare Zone** (`map-zone`, `sign-zone`): alternating zone bands on the map; one step off the ground, never a colour.
- **Map Ink / Sign Ink** (`map-ink`, `sign-ink`): names, figures, single-series bars, interchange outlines, the top band of the station sign, and the end-of-line legend.
- **Muted** (`map-muted`, `sign-muted`): tracked labels, notes under figures, dates, legends. At least 4.5:1 on the ground in both editions.
- **Hairline** (`map-hairline`, `sign-hairline`): frame strokes, row dividers, the empty-month baseline.
- **Capsule** (`map-capsule` white in light; the ground colour in dark): interchange fills.
- **Other** (`map-other`, `sign-other`): commits to repositories that are not on the map. Grey so it never reads as a ninth line.

### Named Rules
**The Palette Law Rule.** Each product owns exactly one line colour, everywhere: map route, bullet, stop ticks, report bars, legends. No colour is ever reused for a second product or for decoration, and lines are always listed in map order, which is their order in `profile.json`. A hidden product's commits fold into Other; its colour appears nowhere.

**The Reserved Teal Rule.** Teal means "reach him": the contact sign and the availability lamp only. No line, chart or label may use it.

**The Legibility Floor Rule.** Text holds 4.5:1 and line colours hold 3:1 against their ground in both editions; the build checks this on every render. A bullet's letter is whichever of white or ink reads better on its line colour.

## Typography

**Display Font:** Overpass (with Segoe UI, Helvetica, Arial, sans-serif)
**Body Font:** Overpass
**Label Font:** Overpass, tracked capitals

**Character:** A highway-signage grotesque: open counters, square shoulders, built to be read at a distance and at speed. Weight and size do all the ranking; there is no second family.

Sizes below are in the 1200-unit image coordinate space; images scale to the README column, so on a phone they shrink proportionally.

### Hierarchy
- **Display** (800, 116px, -2.6px tracking): the name on the station sign. Used once.
- **Headline** (600, 42px, -0.4px): the role under the name.
- **Figure** (800, 56px, -1px, tabular numerals): the headline number of each service-report row, right-aligned.
- **Title** (800, 28-30px, -0.3px): service-report row names and the report heading; the contact sign title (26px).
- **Station** (700, 20px, set at 45 degrees): station names on the map, rising from their pictogram like the names on a strip map; line names beside their bullets at 800, 22px. On the toolbox board, technology names are 600 at 21px with notes in muted 500 at 18px.
- **Body** (500, 19-20px, tabular numerals): notes under figures, date ranges, legends, the map's summary line.
- **Label** (700, 18px, 2.2px tracking, uppercase): fare-zone names and the "Change here for" lead-in. The one label voice across every image.

### Named Rules
**The One Typeface Rule.** Overpass carries every voice in every image. Hierarchy comes from weight (500, 600, 700, 800) and size, never from a second family.

**The Tabular Figures Rule.** All image text sets tabular numerals so figures align down a column and do not jitter as stats refresh.

## Layout

Every full-width image is drawn on a 1200-unit-wide canvas and placed at `width="100%"`, so it fills the README column (about 830px on desktop) and scales down on phones. The station sign is 400 tall; the network map, service report and toolbox board compute their height from their content.

Inner insets are 48 units in the service report, 58 on the station sign, 40-50 on the map. The service report uses a fixed grid: names and notes from x 48, figures right-aligned at x 552, twelve month columns from x 600 at a 46-unit pitch with 30-unit bars, bars rising from a common baseline to a 60-unit maximum.

The map is computed, not hand-placed. Lines run east on parallel lanes 40 units apart, one per shown product, from a start bar beside their terminus to an end bar just past their last stop. Stations are columns, only those some shown line stops at, grouped into the four fare zones left to right: Interfaces, Services, Data, Platform, after a "Lines" column holding the termini. The column pitch is the widest (up to 170 units) at which every zone holds its label and every 45-degree station name stays inside the frame, using the font's measured advance widths. Zone labels sit under the lanes; the key sits under them and lists only the symbols the map uses.

The README itself is GitHub Markdown in a single column: station sign, a two-paragraph introduction, then H2 sections (Network map, Service report, Line guide, How I build, Toolbox, Contact). Network map and Line guide are generated blocks that exist only while a product is shown. On a phone, image text becomes too small to read, so every image is followed or accompanied by Markdown that says the same thing: the map's alt text lists every line's stack, the report has a written summary line, the line guide is a real table, and the toolbox board is followed by a collapsed "Toolbox as text" list.

### Named Rules
**The Same Words Rule.** Anything an image says, the Markdown also says. Generated text blocks live between `<!-- name:start -->` and `<!-- name:end -->` markers and are rewritten from the same data as the images on every build.

## Elevation & Depth

The system is flat. There are no shadows, glows, blurs or gradients in any image or edition. Depth is conveyed only by overlap: parallel lines run side by side, interchange capsules sit on top of the lines they join, and stop ticks butt against their route. Fare zones separate by a one-step tonal shift, not by elevation.

### Named Rules
**The Depth By Overlap Rule.** If something needs to sit in front, draw it on top of what it covers. Never add a shadow, glow or gradient to lift it.

## Shapes

Strokes are thick and flat with round joins: lines are 9 units, interchange outlines 4, contact-sign strokes 3 to 3.5 with round caps. Routes run only horizontally, vertically or at 45 degrees; parallel lines turn on concentric arcs.

Corners are soft and consistent: image frames 18, contact signs 16, interchange capsules fully rounded (13 on a 26-unit capsule). Stops and line ends are square-cornered rectangles (an 8 by 17 tick, an 8 by 24 end bar). Line bullets are circles. Bars in the service report are square-cornered.

## Components

### Station Sign
The page's header and the only place the display size appears.
- **Shape:** full-width frame, 1200 by 400, 18 radius, 2px hairline, with a 16-unit ink band across the top edge (paper-white band in the dark edition).
- **Contents:** the bullets of the shown lines in map order top left, with the availability lamp (a 9-unit teal dot) and "Open to opportunities" top right; with no line shown, the lamp takes the bullets' place top left; the name in Display and the role in Headline; a 2-unit hairline; then a Label lead-in "Change here for" followed by a dot-separated list of what he builds.

### Network Map
The signature component.
- **Ground:** frame on map stock or sign ground, Interfaces and Data zones tinted down to their labels, a two-line tracked label ("Zone 1" / "Interfaces") under the lanes of each zone.
- **Lines:** one 9-unit horizontal stroke per shown product in its own line colour, on its own lane, from a start bar beside its terminus (bullet and name) to an end bar 26 units past its last stop.
- **Stations:** a 34-unit pictogram heads each column with its name rising at 45 degrees from the tile; a 2-unit hairline drops from the tile to the deepest lane that stops there. A stop on one line is a tick in that line's colour; shared stations are interchange capsules (white in light, ground-coloured in dark, 4-unit ink outline) over each run of adjacent stopping lanes, joined by a 6-unit ink connector when a non-stopping lane lies between runs.
- **Legend:** a summary line in muted Body, then, flush right, the interchange, stop and end-of-line symbols the map actually uses, drawn in ink.
- **Motion:** none. The map is a static drawing.

### Service Report
Real activity from the GitHub API, private repositories included.
- **Header:** "Last 12 months" in Title, the month range and scope in muted Body, "Updated" date right-aligned, a single-letter month header over the bar columns.
- **Rows:** Commits, Pull requests, Active days, Repositories. Each has a Title name, a muted note stating exactly what it counts, a Figure, and twelve monthly bars. Rows are divided by 2-unit hairlines.
- **Commit bars** are stacked by line colour, in map order, with "Other" grey on top, followed by a colour legend using 22 by 10 swatches. All other rows use single ink bars. Empty months show a 2-unit hairline stub, never a gap.
- **Languages** is a strip map: one 10-unit route split into alternating ink and muted segments by share, an interchange capsule at every change, percentages above and names below. Languages under 4% roll into "Other" and are listed in a muted line beneath.

### Pictogram
- **Shape:** a square tile, corner radius 22% of its side, carrying a technology's mark at 60% of the tile (drawn glyphs at 64%, in one 1.9-unit stroke on a 24-unit grid).
- **Marks:** brand marks come from Simple Icons (CC0), vendored in `assets/icons/simple-icons.json`, never fetched at render time. A brand Simple Icons does not carry (LinkedIn, Azure, OpenAI, Playwright, BullMQ and others) gets a drawn generic glyph (cloud, chat bubble, database, queue, check, browser, network) on an ink tile, never a stand-in logo.
- **Colour:** see Brand pictograms; the tile turns over when its brand colour would sink into the ground.

### Toolbox Board
- **Structure:** one block per toolbox group from `profile.json`, divided by 2-unit hairlines. The group name sits in the label voice in a left column; items flow from x 262 in rows 62 apart: a 40-unit pictogram, the name, and an optional muted note (written as "Expo (Router, EAS)" in the config).
- **Editions:** light and dark like every full-width image, followed in Markdown by a collapsed "Toolbox as text" list.

### Line Bullet
- **Shape:** a circle in the line colour with the line's letter centred in Overpass 800, at 1.22 times the radius.
- **Use:** 40 by 40 standalone images (light and dark) in the line guide at 32px, written only for shown lines; inline at radius 17-18 on the map and the station sign. The bullets use a separate font subset holding capital letters, digits and the plus sign.

### Line Guide
- **Structure:** a two-column Markdown table, one row per line in map order: the bullet in a 44px cell, then the bold product name (with a small "team project" note where applicable), a one-sentence description, and the stack in `<sub>`: the line's map stations, then a `+` and the finer-grained extras.

### Contact Sign
- **Shape:** 80 units tall, 560 wide, 16 radius, solid Contact Teal, no frame. Four signs (Email, LinkedIn, GitHub, Portfolio) share the width so they sit in a two-by-two grid on desktop and a single column on phones.
- **Contents:** a 28-unit pictogram (envelope, LinkedIn mark and globe drawn in 3-unit strokes; the GitHub mark filled), the title in 800 at 26, the address without its scheme in 600 at 21, and a drawn arrow at the right edge, all in the on-teal colour.
- **Waiting state:** a sign whose link is still empty in `profile.json` keeps its place with only the title, no address and no arrow, and links to the Contact section instead of a dead URL.
- **Edition:** one only, the light teal with white type, because it sits inside a link where GitHub cannot swap themed images; it reads on both GitHub themes. Placed at `height="56"`.

## Do's and Don'ts

### Do:
- **Do** draw every new image on the 1200-unit canvas with an 18-radius hairline frame, in both a light and a dark edition, and place it with a `<picture>` that swaps on `prefers-color-scheme`.
- **Do** give every product its own line colour and use it everywhere that product appears; list lines in map order.
- **Do** keep Contact Teal for contact and availability only.
- **Do** embed Overpass as a base64 woff2 subset inside each SVG: GitHub serves README images as `<img>`, which cannot load web fonts. Add any new glyph to the subset before using it.
- **Do** keep the middle dot patched as a base glyph in the subset; upstream Overpass marks it as a combining mark, which gives it no advance width.
- **Do** build dot-separated lists from separate tspans with `dx` gaps (about 0.45 times the font size): SVG collapses spaces, so separators need their room drawn in.
- **Do** put a linked image in a plain `<a><img></a>` with a single edition. On github.com, `<picture>` becomes `<themed-picture>` and its image is wrapped in its own link, so a `<picture>` inside an inline `<a>` loses its image.
- **Do** write a full alt text for every image and repeat its content in Markdown so the profile reads on a phone.
- **Do** label every statistic with what it counts and show its monthly trend beside the figure.

### Don't:
- **Don't** add shadows, glows, gradients or blur in either edition.
- **Don't** introduce a second typeface or a system display face.
- **Don't** animate the map or the report: renderers that capture the first frame would show an empty map.
- **Don't** draw routes at angles other than 0, 45 and 90 degrees, or use dashed or thin lines for a product.
- **Don't** name a technology as a line's extra if it is a station on the map; put it in the project's stack instead (the build refuses the config otherwise).
- **Don't** embed third-party stats cards, hotlinked badges or icon services; statistics and pictograms are drawn in this system from the project's own data and vendored marks.
- **Don't** colour a line, label or bar with a technology's brand colour; brand colours stay inside pictogram tiles.
- **Don't** hand-place map coordinates; change `profile.json` and let the layout recompute.
