# Kyoto — лист промптов для ChatGPT (v2)

**Как пользоваться**

1. Один чат в ChatGPT на все 12 картинок — так стиль держится. Вставляй промпты по порядку, по одному.
2. Формат указан в каждом промпте (3:2 — горизонтальная 1536×1024).
3. Скачивай **PNG в полном размере** и клади в `art/raw/kyoto/` с именем из заголовка (`01_sky.png` …).
   Резак смотрит только на первые две цифры имени, остальное не важно.
4. Что проверить глазами, прежде чем сохранять лист с пурпурным фоном:
   - фон ровный ярко-пурпурный, без градиента, теней и текстуры;
   - предметы не касаются друг друга и краёв, между ними видно фон;
   - предметов столько, сколько просили, и в том же порядке.
   Если нет — «Regenerate» или допиши: *"same thing, but flat #FF00FF background and clear gaps between items"*.
5. Когда все 12 лежат в папке — скажи мне, дальше я сам.

Блок **STYLE** одинаковый во всех промптах — не убирай его.

---

## 01 — `art/raw/kyoto/01_sky.png` · 3:2

```
STYLE: hand-painted gouache illustration for a children's storybook, visible soft brush strokes, warm golden-hour light, soft volumetric glow, gentle muted palette of peach, cream, dusty pink, sage green and vermilion, no outlines, no text, no signature, no border.

Paint only a sky, edge to edge: a calm late-afternoon sky over Kyoto in spring. Pale blue at the top melting into warm peach and soft pink near the bottom. A low hazy sun glow a little right of centre in the lower half. A few soft painterly clouds lit from below. No land, no mountains, no trees, no birds, no people. Landscape 3:2.
```

## 02 — `art/raw/kyoto/02_far.png` · 3:2

```
STYLE: hand-painted gouache illustration for a children's storybook, visible soft brush strokes, warm golden-hour light, soft volumetric glow, gentle muted palette of peach, cream, dusty pink, sage green and vermilion, no outlines, no text, no signature, no border.

A wide panoramic band of far-away misty mountains: two or three overlapping ridges in hazy blue-lilac and soft grey-violet, the nearest ridge slightly darker, pale mist lying in the valleys between them. The mountains run continuously from the left edge to the right edge and fill the picture from the bottom edge up to about the middle. The left and right ends are at the same height so the band can repeat sideways.

Everything above the ridge line is a perfectly flat pure magenta #FF00FF background: no sky, no clouds, no gradient. The ridge has a clean edge against the magenta. Do not use magenta anywhere inside the mountains. Landscape 3:2.
```

## 03 — `art/raw/kyoto/03_mid.png` · 3:2

```
STYLE: hand-painted gouache illustration for a children's storybook, visible soft brush strokes, warm golden-hour light, soft volumetric glow, gentle muted palette of peach, cream, dusty pink, sage green and vermilion, no outlines, no text, no signature, no border.

A wide panoramic band of rolling wooded hills seen from a distance, Kyoto in spring: the hillsides are covered with clouds of pale pink and white cherry blossom trees mixed with dark green pines and sage green trees, slightly hazy with distance, warm light from the right. No buildings. The hills run continuously from the left edge to the right edge and fill the picture from the bottom edge up to a little above the middle. The left and right ends are at the same height so the band can repeat sideways.

Everything above the tree line is a perfectly flat pure magenta #FF00FF background: no sky, no clouds, no gradient. The tree line has a clean edge against the magenta. Do not use magenta anywhere inside the hills. Landscape 3:2.
```

## 04 — `art/raw/kyoto/04_near.png` · 3:2

```
STYLE: hand-painted gouache illustration for a children's storybook, visible soft brush strokes, warm golden-hour light, soft volumetric glow, gentle muted palette of peach, cream, dusty pink, sage green and vermilion, no outlines, no text, no signature, no border.

A wide continuous row of garden trees seen straight from the side, close enough to see the brushwork: big cherry trees in full pink bloom, a Japanese maple, a couple of dark pines, with round clipped bushes, azaleas and ferns filling the space under them. The lower third of the picture is completely filled with bushes and undergrowth, no gaps. The row runs from the left edge to the right edge and fills the picture from the bottom edge up to about two thirds of the height. No buildings, no path, no people.

Everything above the tree tops is a perfectly flat pure magenta #FF00FF background: no sky, no clouds, no gradient. Clean edge against the magenta. Do not use magenta anywhere inside the trees. Landscape 3:2.
```

## 05 — `art/raw/kyoto/05_ground.png` · 3:2

```
STYLE: hand-painted gouache illustration for a children's storybook, visible soft brush strokes, warm golden-hour light, soft volumetric glow, gentle muted palette of peach, cream, dusty pink, sage green and vermilion, no outlines, no text, no signature, no border.

A ground strip for a side-scrolling game, flat side-on view with no perspective. It runs perfectly horizontally from the left edge to the right edge and fills the lower half of the picture. Its top edge is one straight horizontal line at exactly half the height of the picture. From top to bottom the strip is: first a narrow band of pale warm stone paving (the path people walk on) with a few fallen pink petals; under it a band of short bright grass and moss; under that a darker green grassy bank with tiny flowers, scattered petals and a few small stones, getting darker toward the bottom edge. The same all the way across, so the strip can repeat sideways. Nothing stands on the path: no trees, no objects, no people.

The upper half of the picture, above the straight top edge, is a perfectly flat pure magenta #FF00FF background. Do not use magenta inside the strip. Landscape 3:2.
```

## 06 — `art/raw/kyoto/06_torii_bridge.png` · 3:2

```
STYLE: hand-painted gouache illustration for a children's storybook, visible soft brush strokes, warm golden-hour light, soft volumetric glow, gentle muted palette of peach, cream, dusty pink, sage green and vermilion, no outlines, no text, no signature, no border.

A sprite sheet of exactly 3 separate game objects on a perfectly flat pure magenta #FF00FF background, with wide empty magenta gaps between them, nothing touching, nothing cut off by the edges, no cast shadows, no ground under them:

1. LEFT THIRD of the picture, full height: one vermilion Japanese torii gate with black pillar bases, seen from a three-quarter side angle as if a path passes through it from left to right — the near pillar is on the right and stands a little lower in the picture, the far pillar is on the left and a little higher, the two top beams connect them.
2. UPPER RIGHT: one long, perfectly straight and horizontal vermilion wooden bridge railing seen from the side — a top rail, a lower rail and evenly spaced posts with dark caps. Nothing else.
3. LOWER RIGHT: one long, perfectly straight and horizontal vermilion wooden bridge deck seen from the side — a thick plank beam with short wooden piles hanging down under it at even spacing. No railing on it.

Do not use magenta inside the objects. Landscape 3:2.
```

## 07 — `art/raw/kyoto/07_props.png` · 3:2

```
STYLE: hand-painted gouache illustration for a children's storybook, visible soft brush strokes, warm golden-hour light, soft volumetric glow, gentle muted palette of peach, cream, dusty pink, sage green and vermilion, no outlines, no text, no signature, no border.

A sprite sheet of exactly 4 separate game objects in one row, left to right, on a perfectly flat pure magenta #FF00FF background, with wide empty magenta gaps between them, nothing touching, nothing cut off by the edges, no cast shadows, no ground under them. All seen straight from the side:

1. A mossy grey stone garden lantern (Japanese tōrō) with a warm light glowing in its window.
2. A thin dark wooden post with a short arm at the top, and a glowing red paper lantern hanging from the arm on the right side.
3. A low, wide block of old mossy grey stones with a flat top, about twice as wide as it is tall.
4. A wooden signpost: a post with one blank arrow-shaped board pointing to the right. No writing on the board.

Do not use magenta inside the objects. Landscape 3:2.
```

## 08 — `art/raw/kyoto/08_trees.png` · 3:2

```
STYLE: hand-painted gouache illustration for a children's storybook, visible soft brush strokes, warm golden-hour light, soft volumetric glow, gentle muted palette of peach, cream, dusty pink, sage green and vermilion, no outlines, no text, no signature, no border.

A sprite sheet of exactly 3 separate trees in one row, left to right, on a perfectly flat pure magenta #FF00FF background, with wide empty magenta gaps between them, nothing touching, nothing cut off by the edges, no cast shadows, no ground or grass under them. Each tree is complete from the base of the trunk to the top:

1. A large old cherry tree in full bloom, wide soft clouds of pale pink blossom, dark twisting trunk.
2. A second cherry tree with a different shape, leaning slightly, a deeper pink.
3. A Japanese black pine with layered dark green cloud-shaped branches.

The blossom is soft pale pink, never magenta. Do not use magenta inside the trees. Landscape 3:2.
```

## 09 — `art/raw/kyoto/09_bamboo_fg.png` · 3:2

```
STYLE: hand-painted gouache illustration for a children's storybook, visible soft brush strokes, warm golden-hour light, soft volumetric glow, gentle muted palette of peach, cream, dusty pink, sage green and vermilion, no outlines, no text, no signature, no border.

A sprite sheet of exactly 4 separate game objects on a perfectly flat pure magenta #FF00FF background, with wide empty magenta gaps between them, nothing touching, nothing cut off by the edges, no cast shadows, no ground under them:

1. FAR LEFT, full height: a cluster of five or six tall green bamboo stalks of different heights with leafy tops.
2. NEXT TO IT, full height: one single thick dark green bamboo stalk, perfectly vertical, with a few leaves.
3. UPPER RIGHT: a dark cherry tree branch heavy with pink blossom, reaching in from the left and hanging down, as seen close to the viewer.
4. LOWER RIGHT: a wide clump of tall dark green grass blades with a few tiny pink flowers, as seen close to the viewer.

The blossom is soft pink, never magenta. Do not use magenta inside the objects. Landscape 3:2.
```

## 10 — `art/raw/kyoto/10_buildings.png` · 3:2

```
STYLE: hand-painted gouache illustration for a children's storybook, visible soft brush strokes, warm golden-hour light, soft volumetric glow, gentle muted palette of peach, cream, dusty pink, sage green and vermilion, no outlines, no text, no signature, no border.

A sprite sheet of exactly 4 separate buildings in one row, left to right, on a perfectly flat pure magenta #FF00FF background, with wide empty magenta gaps between them, nothing touching, nothing cut off by the edges, no cast shadows, no ground or street under them. All seen straight from the front, flat, no perspective:

1. A traditional Kyoto machiya townhouse: dark wooden lattice front, cream plaster upper floor, grey tiled roof, a glowing paper lantern by the door, an indigo noren curtain.
2. A second machiya, wider and lower, with warm light in its paper windows.
3. A third machiya, narrow and two storeys tall, with a small balcony.
4. A tall five-storey wooden pagoda with dark tiled roofs and vermilion details.

Do not use magenta inside the buildings. Landscape 3:2.
```

## 11 — `art/raw/kyoto/11_kid_parts.png` · 3:2

```
STYLE: hand-painted gouache illustration for a children's storybook, visible soft brush strokes, warm golden-hour light, soft volumetric glow, gentle muted palette of peach, cream, dusty pink, sage green and vermilion, no outlines, no text, no signature, no border.

A cut-out puppet sheet for a 2D game character: a small child about seven years old, seen exactly from the side, facing right. Mustard-yellow coat, red knitted hat with a cream pompom, red scarf, teal backpack, navy blue trousers, brown boots, a simple friendly face with a dot eye and a rosy cheek.

Exactly 9 separate pieces on a perfectly flat pure magenta #FF00FF background, with wide empty magenta gaps between them, nothing touching, nothing overlapping, nothing cut off by the edges, no cast shadows, no labels. Every piece is complete, including the parts that would normally be hidden behind other pieces. Limbs are straight and point straight down.

TOP ROW, left to right:
1. The whole child assembled, standing, arms relaxed at the side (for reference).
2. The head alone with the hat, no neck, no scarf.
3. The torso alone in the yellow coat: no head, no arms, no legs.
4. The teal backpack alone.

BOTTOM ROW, left to right:
5. One upper arm (yellow sleeve, shoulder to elbow).
6. One forearm with a small mitten hand (elbow to hand).
7. One thigh in navy trousers (hip to knee).
8. One lower leg with the brown boot, toe pointing right (knee to foot).
9. The loose end of the red scarf, lying horizontally: knot on the right, tip on the left.

Do not use magenta inside the pieces. Landscape 3:2.
```

## 12 — `art/raw/kyoto/12_dog_parts.png` · 3:2

```
STYLE: hand-painted gouache illustration for a children's storybook, visible soft brush strokes, warm golden-hour light, soft volumetric glow, gentle muted palette of peach, cream, dusty pink, sage green and vermilion, no outlines, no text, no signature, no border.

A cut-out puppet sheet for a 2D game character: a small scruffy cream-coloured dog with one caramel-brown floppy ear, a caramel patch on its back, a black nose and a red bandana round its neck, seen exactly from the side, facing right.

Exactly 7 separate pieces on a perfectly flat pure magenta #FF00FF background, with wide empty magenta gaps between them, nothing touching, nothing overlapping, nothing cut off by the edges, no cast shadows, no labels. Every piece is complete, including the parts that would normally be hidden behind other pieces. Legs are straight and point straight down.

TOP ROW, left to right:
1. The whole dog assembled, standing, tail up (for reference).
2. The head alone with the floppy ear, no neck.
3. The body alone with the red bandana at the front: no head, no legs, no tail.
4. The tail alone, pointing up, its base at the bottom.

BOTTOM ROW, left to right:
5. One whole front leg, shoulder to paw.
6. One hind thigh (hip to knee).
7. One hind lower leg with the paw, toe pointing right (knee to paw).

Do not use magenta inside the pieces. Landscape 3:2.
```
