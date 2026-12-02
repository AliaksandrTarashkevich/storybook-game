# The Long Way Home

A small, calm storybook side-scroller: a kid, a dog, and four chapters on the way home —
Kyoto, Venice, the Arabian desert, Autumn Falls.

**Run:** double-click `index.html` (plain scripts, no build, no dependencies, works from `file://`).
Optional local server: `python3 -m http.server 8771` and open http://localhost:8771.

**Controls**

| Key | Does |
|---|---|
| ← → (or A / D) | walk |
| Space (or ↑ / W) | hop |
| E (or ↓ / S) | pet the dog — or call him if he is far away |
| M | mute |
| 1 – 4 | jump straight to a chapter (handy for recording) |
| any key on a chapter card | skip the card once the scenery is painted |

Touch / mouse: hold the left or right third of the picture to walk, tap the middle to hop, double-tap to pet.

**What there is to do:** nothing can go wrong. Walk, collect nine small bright things per chapter
(blossoms, lanterns, stars, golden leaves), let the dog dig one up, ride the gondola, scatter the pigeons, get home.

**Everything is procedural.** There are no image, font or audio files in this folder.

- Pictures: each chapter paints five parallax layers once, at load, from seeded brush strokes
  (`js/core.js` is the brush, `js/props.js` the trees/gates/houses, `js/chapters*.js` the four places).
  A paper texture is multiplied over every frame.
- Characters: drawn live as wobbly shapes whose outline "boils" six times a second (`js/actors.js`).
- Sound: Web Audio only (`js/audio.js`). Karplus–Strong plucked strings (koto, guitar, mandolin, oud),
  sine-and-breath flutes, a generative composer per chapter (hirajoshi / barcarolle in G / hijaz / F major),
  plus wind, water, birds, crickets, a waterfall, footsteps and a soft bark.
