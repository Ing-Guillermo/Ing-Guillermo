# Technology marks

`simple-icons.json` holds the brand marks drawn in the profile's pictograms, copied from
[Simple Icons](https://simpleicons.org) 16.41.0, which releases its icon data under
[CC0 1.0](https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md). The brands
themselves remain trademarks of their owners and appear here only to name the technologies used.

To add or refresh marks (the slug is the icon's name on simpleicons.org):

```sh
node scripts/vendor-icons.mjs kubernetes rust
node scripts/vendor-icons.mjs --all
```

A technology without a vendored mark is drawn with a generic glyph or its initials, and the build
says which ones; brands Simple Icons does not carry (LinkedIn, Azure, OpenAI and a few others)
are mapped to drawn glyphs in `scripts/pictograms.mjs`.
