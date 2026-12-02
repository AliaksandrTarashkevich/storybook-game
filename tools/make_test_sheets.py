#!/usr/bin/env python3
"""make_test_sheets.py — draw crude stand-ins for the 12 Kyoto sheets, to prove the cutter and the
engine without any generated art.

    tools/.venv/bin/python tools/make_test_sheets.py art/_test/raw
    tools/.venv/bin/python tools/cut_sprites.py --raw art/_test/raw --out art/_test/kyoto
    open http://localhost:8771/?art=art/_test

The background is deliberately a slightly wrong, noisy magenta with anti-aliased edges, the way a
generated picture comes out, and the sheets hold pale and deep pink shapes that must survive the key.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

W, H, SS = 1536, 1024, 2
RED, DRED, STONE, WOOD = (214, 62, 44), (150, 40, 34), (150, 152, 140), (92, 62, 44)
PINK, DPINK, GREEN, DGREEN = (255, 196, 208), (236, 128, 166), (96, 150, 92), (44, 92, 62)


class Sheet:
    def __init__(self, magenta=True):
        self.im = Image.new('RGB', (W * SS, H * SS), (244, 10, 236) if magenta else (0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def s(self, v): return [x * SS for x in v]
    def rect(self, x, y, w, h, c, r=6): self.d.rounded_rectangle(self.s([x, y, x + w, y + h]), r * SS, fill=c)
    def oval(self, cx, cy, rx, ry, c): self.d.ellipse(self.s([cx - rx, cy - ry, cx + rx, cy + ry]), fill=c)
    def poly(self, pts, c): self.d.polygon([tuple(self.s(p)) for p in pts], fill=c)

    def save(self, path, noise=True):
        a = np.asarray(self.im.resize((W, H), Image.LANCZOS)).astype(np.int16)
        if noise:
            a += np.random.default_rng(7).integers(-7, 8, a.shape, dtype=np.int16)
        Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(path)


def tree(s, x, base, h, crown):
    s.rect(x - 14, base - h * .6, 28, h * .6, WOOD)
    for i, (dx, dy, r) in enumerate([(-.22, .62, .2), (.2, .66, .21), (0, .8, .24), (-.1, .7, .18), (.12, .56, .16)]):
        s.oval(x + dx * h, base - dy * h, r * h, r * h * .8, crown if i % 2 else tuple(min(255, c + 14) for c in crown))


def house(s, x, base, w, h):
    s.rect(x, base - h, w, h, (232, 218, 190), 2); s.rect(x, base - h * .5, w, h * .5, WOOD, 2)
    s.poly([(x - 20, base - h + 8), (x + w + 20, base - h + 8), (x + w, base - h - 40), (x, base - h - 40)], (84, 90, 104))
    s.rect(x + w * .6, base - h * .42, w * .28, h * .42, (40, 34, 30), 2); s.oval(x + w * .3, base - h * .3, 14, 18, (236, 96, 60))


def main(out):
    out.mkdir(parents=True, exist_ok=True)
    yy = np.linspace(0, 1, H)[:, None, None]
    sky = (np.array([150, 190, 226]) * (1 - yy) + np.array([250, 214, 190]) * yy) * np.ones((1, W, 1))
    Image.fromarray(sky.astype(np.uint8)).save(out / '01_sky.png')

    for name, c, top, amp, deco in [('02_far', (150, 152, 196), 520, 110, None), ('03_mid', (120, 160, 128), 470, 60, PINK), ('04_near', (70, 120, 84), 420, 26, DPINK)]:
        s = Sheet(); xs = range(0, W + 1, 16)
        ridge = [(x, top - amp * np.sin(x / W * 2 * np.pi * 2) * np.cos(x / W * 2 * np.pi)) for x in xs]
        s.poly(ridge + [(W, H), (0, H)], c)
        if deco:
            for i, (x, y) in enumerate(ridge[::3]):
                s.oval(x, y + 6, 46, 36, deco if i % 3 else tuple(v - 30 for v in c))
        s.save(out / f'{name}.png')

    s = Sheet()
    s.rect(-20, 512, W + 40, 560, (52, 96, 62), 0); s.rect(-20, 512, W + 40, 150, (112, 168, 92), 0); s.rect(-20, 512, W + 40, 62, (226, 210, 178), 0)
    for i in range(40): s.oval((i * 397) % W, 530 + (i * 131) % 440, 9, 5, PINK)
    s.save(out / '05_ground.png')

    s = Sheet()                                                        # torii, rail, deck
    s.rect(120, 230, 46, 640, DRED); s.rect(108, 850, 70, 30, (40, 40, 48))
    s.rect(380, 200, 60, 760, RED); s.rect(366, 930, 88, 34, (40, 40, 48))
    s.poly([(60, 170), (500, 110), (504, 170), (64, 226)], RED); s.poly([(54, 150), (506, 90), (506, 112), (56, 172)], (40, 40, 48))
    s.poly([(110, 330), (470, 300), (470, 340), (110, 368)], DRED)
    s.rect(620, 180, 860, 22, RED); s.rect(620, 250, 860, 14, RED)
    for x in range(640, 1470, 118): s.rect(x, 160, 22, 190, RED); s.rect(x - 3, 150, 28, 16, (60, 30, 30))
    s.rect(620, 600, 860, 46, DRED)
    for x in range(660, 1460, 190): s.rect(x, 640, 26, 250, (110, 44, 36))
    s.oval(900, 480, 4, 4, RED)                                        # a stray speck: must be dropped
    s.save(out / '06_torii_bridge.png')

    s = Sheet()                                                        # toro, lantern post, stone block, signpost
    s.rect(120, 760, 150, 40, STONE); s.rect(170, 500, 50, 270, STONE); s.rect(110, 440, 170, 70, STONE); s.rect(160, 462, 70, 36, (250, 214, 130))
    s.poly([(80, 446), (310, 446), (195, 330)], (120, 124, 116))
    s.rect(520, 200, 18, 640, WOOD); s.rect(520, 200, 110, 14, WOOD); s.rect(612, 214, 3, 46, (30, 30, 30), 0); s.oval(614, 300, 36, 48, (236, 96, 60))
    s.rect(800, 560, 380, 190, STONE, 14); s.rect(800, 548, 380, 26, GREEN, 10)
    s.rect(1320, 300, 22, 540, WOOD); s.poly([(1240, 320), (1420, 320), (1470, 365), (1420, 410), (1240, 410)], (214, 186, 140))
    s.save(out / '07_props.png')

    s = Sheet(); tree(s, 270, 920, 560, PINK); tree(s, 780, 920, 500, DPINK); tree(s, 1270, 920, 540, DGREEN); s.save(out / '08_trees.png')

    s = Sheet()                                                        # bamboo, fg stalk, fg branch, fg grass
    for i, x in enumerate([80, 130, 190, 250, 300]):
        s.rect(x, 90 + i * 37 % 120, 16, 880 - i * 37 % 120, GREEN, 4); s.oval(x + 8, 110 + i * 37 % 120, 50, 26, DGREEN)
    s.rect(470, 40, 40, 950, DGREEN, 4); s.oval(540, 300, 46, 14, GREEN)
    s.poly([(700, 80), (1100, 150), (1440, 130), (1440, 150), (1100, 180), (700, 120)], WOOD)
    for i in range(9): s.oval(760 + i * 80, 150 + (i * 53) % 110, 60, 44, PINK if i % 2 else DPINK)
    for i in range(22): s.poly([(760 + i * 30, 960), (774 + i * 30 + (i % 5 - 2) * 14, 700 + (i * 71) % 160), (790 + i * 30, 960)], DGREEN)
    for i in range(6): s.oval(800 + i * 110, 800 + (i * 37) % 80, 9, 9, PINK)
    s.save(out / '09_bamboo_fg.png')

    s = Sheet(); house(s, 80, 880, 300, 330); house(s, 480, 880, 380, 250); house(s, 960, 880, 220, 420)
    for i in range(5):
        w = 230 - i * 34; s.rect(1385 - w / 2 + 20, 880 - (i + 1) * 150 + 40, w - 40, 112, (150, 70, 54), 2)
        s.poly([(1385 - w / 2 - 20, 880 - (i + 1) * 150 + 46), (1385 + w / 2 + 20, 880 - (i + 1) * 150 + 46), (1385 + w / 2 - 14, 880 - (i + 1) * 150), (1385 - w / 2 + 14, 880 - (i + 1) * 150)], (64, 70, 86))
    s.rect(1379, 70, 12, 70, (64, 70, 86)); s.save(out / '10_buildings.png')

    coat, hat, skin, pants, boot, pack = (226, 176, 62), (204, 62, 52), (242, 200, 168), (48, 62, 104), (104, 70, 48), (52, 132, 128)
    s = Sheet()                                                        # the kid: whole, head, torso, pack / arm, forearm, thigh, shin, scarf
    s.rect(150, 300, 44, 120, pants); s.rect(146, 400, 64, 30, boot); s.rect(110, 180, 44, 90, pack, 16); s.rect(132, 150, 76, 160, coat, 20); s.oval(176, 110, 52, 50, skin); s.poly([(124, 96), (176, 44), (232, 100)], hat)
    s.oval(520, 250, 110, 104, skin); s.poly([(410, 226), (520, 110), (640, 236), (520, 200)], hat); s.oval(520, 100, 34, 34, (246, 236, 214)); s.oval(590, 246, 10, 10, (40, 30, 30)); s.oval(574, 290, 20, 13, (246, 160, 150))
    s.rect(800, 110, 190, 330, coat, 44)
    s.rect(1180, 130, 150, 250, pack, 50); s.rect(1180, 240, 150, 14, (36, 100, 98), 2)
    s.rect(140, 600, 70, 240, coat, 30)
    s.rect(400, 600, 62, 200, coat, 26); s.oval(431, 830, 36, 36, skin)
    s.rect(660, 600, 84, 250, pants, 34)
    s.rect(940, 600, 76, 230, pants, 30); s.rect(930, 800, 140, 60, boot, 26)
    s.poly([(1150, 700), (1440, 660), (1470, 700), (1440, 750), (1150, 740)], hat)
    s.save(out / '11_kid_parts.png')

    fur, patch, dark = (238, 214, 176), (176, 122, 76), (40, 34, 30)
    s = Sheet()                                                        # the dog: whole, head, body, tail / front leg, thigh, shin
    s.rect(96, 300, 26, 110, fur); s.rect(250, 300, 26, 110, fur); s.oval(190, 260, 110, 60, fur); s.oval(310, 190, 54, 50, fur); s.rect(70, 150, 22, 110, fur, 10)
    s.oval(600, 250, 100, 96, fur); s.oval(690, 280, 70, 50, fur); s.oval(752, 262, 20, 18, dark); s.oval(624, 228, 12, 12, dark); s.oval(540, 270, 44, 90, patch)
    s.oval(1050, 250, 190, 96, fur); s.oval(990, 200, 80, 44, patch); s.poly([(1150, 180), (1240, 200), (1190, 300)], (204, 62, 52))
    s.poly([(1390, 420), (1440, 420), (1450, 200), (1420, 110), (1396, 200)], fur)
    s.rect(180, 580, 60, 300, fur, 26); s.oval(222, 870, 46, 26, fur)
    s.oval(560, 700, 70, 120, fur)
    s.rect(900, 600, 50, 240, fur, 22); s.oval(944, 838, 50, 26, fur)
    s.save(out / '12_dog_parts.png')
    print('12 test sheets ->', out)


if __name__ == '__main__':
    main(Path(sys.argv[1] if len(sys.argv) > 1 else 'art/_test/raw'))
