# Fonts

`overpass-*.woff2` are subsets of [Overpass](https://github.com/RedHatOfficial/Overpass), a
variable font (weights 100 to 900) released under the SIL Open Font License 1.1 (see `OFL.txt`).
They are embedded into the SVG cards because GitHub shows README images as `<img>`, which cannot
load web fonts.

How they were made, from the Latin file Google Fonts serves for Overpass:

```sh
pyftsubset overpass-latin.woff2 --flavor=woff2 --output-file=overpass-subset.woff2 \
  --unicodes="U+0020-007E,U+00A0,U+00B7,U+00D7,U+00C1,U+00C9,U+00CD,U+00D1,U+00D3,U+00DA,U+00E1,U+00E9,U+00ED,U+00F1,U+00F3,U+00FA,U+2009,U+2013,U+2014,U+2019,U+201C,U+201D,U+2022,U+2026" \
  --layout-features="tnum,pnum,kern,liga,calt,ccmp,locl"
pyftsubset overpass-latin.woff2 --flavor=woff2 --output-file=overpass-bullets.woff2 \
  --text="GHFQRNVX+" --layout-features="kern"
```

Then `periodcentered` was moved from GDEF class 3 (mark) to class 1 (base): the upstream font
marks it as a combining mark, so browsers give the middle dot no advance width.
