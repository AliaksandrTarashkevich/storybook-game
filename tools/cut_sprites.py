#!/usr/bin/env python3
"""cut_sprites.py — turn generated sheets into game sprites.

    tools/.venv/bin/python tools/cut_sprites.py                 # art/raw/kyoto -> art/kyoto
    tools/.venv/bin/python tools/cut_sprites.py --raw DIR --out DIR

Reads every image in the raw folder. A sheet is recognised by the first two
digits of its file name (see SHEETS). Three kinds:
  plate  full picture, only resized                      (sky)
  band   keyed on magenta, kept whole, trimmed           (far / mid / near / ground)
  sheet  keyed on magenta and split into separate sprites by connected parts
Writes <name>.webp, manifest.json and _preview.png (a labelled contact sheet).
Needs pillow + numpy only (python3 -m venv tools/.venv; pip install pillow numpy).
"""
import argparse, json, re, sys, time
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# number prefix -> kind and the names of the pieces in reading order (rows, then left to right)
SHEETS = {
    '01': ('plate', ['sky']),
    '02': ('band', ['far']),
    '03': ('band', ['mid']),
    '04': ('band', ['near']),
    '05': ('band', ['ground']),
    '06': ('sheet', ['torii', 'rail', 'deck']),
    '07': ('sheet', ['toro', 'lantern_post', 'stone_block', 'signpost']),
    '08': ('sheet', ['cherry_1', 'cherry_2', 'pine']),
    '09': ('sheet', ['bamboo', 'fg_bamboo', 'fg_branch', 'fg_grass']),
    '10': ('sheet', ['machiya_1', 'machiya_2', 'machiya_3', 'pagoda']),
    '11': ('sheet', ['kid_full', 'kid_head', 'kid_torso', 'kid_pack', 'kid_arm_u', 'kid_arm_l', 'kid_thigh', 'kid_shin', 'kid_scarf']),
    '12': ('sheet', ['dog_full', 'dog_head', 'dog_body', 'dog_tail', 'dog_leg_f', 'dog_thigh', 'dog_shin']),
}
CELL = 4          # labelling runs on a mask shrunk by this factor


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def pil_filter(arr, flt):
    return np.asarray(Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8)).filter(flt)).astype(np.float32) / 255


def key_magenta(img):
    """-> (rgb float HxWx3, alpha float HxW), or None when the picture has no magenta background."""
    a = np.asarray(img.convert('RGB')).astype(np.float32) / 255
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    m0 = np.minimum(R, B) - G                       # how magenta a pixel is
    sel = m0 > .55
    if sel.mean() < .02:
        return None
    K = np.median(a[sel], axis=0)                   # the background colour actually used
    m = np.clip(m0 / max(.3, min(K[0], K[2]) - K[1]), 0, 1)
    alpha = 1 - smoothstep(.42, .8, m)
    # dull magenta left in small gaps between leaves and petals: weaker than the background, but the same hue (red = blue)
    m2 = (np.minimum(R, B) - G - .6 * np.abs(R - B)) / max(.3, min(K[0], K[2]) - K[1])
    alpha = np.minimum(alpha, 1 - smoothstep(.17, .25, m2))
    bg = alpha < .5
    # the edge band is polluted with magenta: repaint it from clean pixels further inside
    near_bg = pil_filter(bg.astype(np.float32), ImageFilter.MaxFilter(7)) > .5
    known = (~near_bg) & (alpha > .98)
    rgb, cnt0 = a.copy(), known.astype(np.float32)
    rgb[~known] = 0
    for _ in range(7):
        acc, cnt = np.zeros_like(rgb), np.zeros_like(cnt0)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dy or dx:
                    acc += np.roll(rgb * cnt0[..., None], (dy, dx), (0, 1))
                    cnt += np.roll(cnt0, (dy, dx), (0, 1))
        grow = (cnt0 == 0) & (cnt > 0)
        rgb[grow] = acc[grow] / cnt[grow][:, None]
        cnt0 = np.where(grow, 1, cnt0)
    # thin bits the repaint never reached: plain de-spill (pull red and blue down to green)
    left = (cnt0 == 0) & ~bg
    spill = np.clip(np.minimum(R, B) - G, 0, 1)
    ds = a.copy(); ds[..., 0] -= spill; ds[..., 2] -= spill
    rgb[left] = ds[left]
    # soft edge: pull the matte in by a pixel, then feather it
    alpha = pil_filter(pil_filter(alpha, ImageFilter.MinFilter(3)), ImageFilter.GaussianBlur(.8))
    alpha[alpha < .02] = 0
    return rgb, alpha


def label(alpha, gap):
    """Connected parts of the matte. Pieces closer than `gap` px count as one. -> (labels at full size, n)"""
    H, W = alpha.shape
    h, w = -(-H // CELL), -(-W // CELL)
    pad = np.zeros((h * CELL, w * CELL), bool); pad[:H, :W] = alpha > .5
    small = pad.reshape(h, CELL, w, CELL).any(axis=(1, 3))
    k = max(1, round(gap / CELL / 2)) * 2 + 1
    fat = pil_filter(small.astype(np.float32), ImageFilter.MaxFilter(k)) > .5
    lab = np.zeros((h, w), np.int32); n = 0
    for y0, x0 in zip(*np.nonzero(fat)):
        if lab[y0, x0]:
            continue
        n += 1; lab[y0, x0] = n; q = deque([(y0, x0)])
        while q:
            y, x = q.popleft()
            for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= yy < h and 0 <= xx < w and fat[yy, xx] and not lab[yy, xx]:
                    lab[yy, xx] = n; q.append((yy, xx))
    return np.repeat(np.repeat(lab, CELL, 0), CELL, 1)[:H, :W], n


def reading_order(boxes):
    """Sort boxes (x0, y0, x1, y1) into rows, then left to right."""
    todo, rows = sorted(range(len(boxes)), key=lambda i: boxes[i][1]), []
    for i in todo:
        y0, y1 = boxes[i][1], boxes[i][3]
        for row in rows:
            ry0, ry1 = row['y']
            if min(y1, ry1) - max(y0, ry0) > .5 * min(y1 - y0, ry1 - ry0):
                row['i'].append(i); break
        else:
            rows.append({'y': (y0, y1), 'i': [i]})
    return [i for row in rows for i in sorted(row['i'], key=lambda j: boxes[j][0])]


def split(rgb, alpha, gap, min_frac):
    lab, n = label(alpha, gap)
    solid = alpha > .5
    parts = []
    for k in range(1, n + 1):
        m = (lab == k) & solid
        area = int(m.sum())
        if not area:
            continue
        ys, xs = np.nonzero((lab == k) & (alpha > 0))
        parts.append({'k': k, 'area': area, 'box': (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)})
    if not parts:
        return []
    big = max(p['area'] for p in parts)
    keep = [p for p in parts if p['area'] >= big * min_frac]          # crumbs and stray specks are dropped
    out = []
    for i in reading_order([p['box'] for p in keep]):
        p = keep[i]; x0, y0, x1, y1 = p['box']
        a = np.where(lab[y0:y1, x0:x1] == p['k'], alpha[y0:y1, x0:x1], 0)
        out.append((to_image(rgb[y0:y1, x0:x1], a), [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]))
    return out


def to_image(rgb, alpha):
    return Image.fromarray((np.dstack([np.clip(rgb, 0, 1), alpha]) * 255 + .5).astype(np.uint8), 'RGBA')


def cap(img, longest):
    s = longest / max(img.size)
    return img if s >= 1 else img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)


def preview(items, path):
    """A labelled contact sheet on a checkerboard, so the cut can be judged in one look."""
    cw, ch, cols = 260, 230, 6
    rows = -(-len(items) // cols)
    sheet = Image.new('RGB', (cols * cw, rows * ch), (58, 58, 64)); d = ImageDraw.Draw(sheet)
    for y in range(0, sheet.height, 16):
        for x in range(0, sheet.width, 16):
            if (x // 16 + y // 16) % 2:
                d.rectangle([x, y, x + 15, y + 15], fill=(84, 84, 92))
    for i, (name, img) in enumerate(items):
        t = img.convert('RGBA'); t.thumbnail((cw - 16, ch - 34))
        ox, oy = (i % cols) * cw, (i // cols) * ch
        sheet.paste(t, (ox + (cw - t.width) // 2, oy + 6 + (ch - 34 - t.height) // 2), t)
        d.text((ox + 8, oy + ch - 24), f'{name}  {img.width}x{img.height}', fill=(255, 255, 255))
    sheet.save(path)


def main():
    root = Path(__file__).resolve().parent.parent
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--raw', default=root / 'art/raw/kyoto', type=Path)
    ap.add_argument('--out', default=root / 'art/kyoto', type=Path)
    ap.add_argument('--gap', default=14, type=int, help='pieces closer than this many px are one sprite')
    ap.add_argument('--min', default=.012, type=float, help='drop pieces smaller than this share of the biggest one')
    ap.add_argument('--max', default=1536, type=int, help='longest side of a saved sprite')
    ap.add_argument('--quality', default=90, type=int)
    a = ap.parse_args()
    files = sorted(f for f in a.raw.glob('*') if f.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp'))
    if not files:
        sys.exit(f'no images in {a.raw}')
    a.out.mkdir(parents=True, exist_ok=True)
    for old in list(a.out.glob('*.webp')) + list(a.out.glob('manifest.json')):
        old.unlink()
    sprites, shown, warn = {}, [], []
    for f in files:
        num = (re.match(r'\D*(\d\d)', f.stem) or [None, ''])[1]
        kind, names = SHEETS.get(num, ('sheet', []))
        img = Image.open(f)
        keyed = None if kind == 'plate' else key_magenta(img)
        if kind != 'plate' and keyed is None:
            warn.append(f'{f.name}: no magenta background found, kept as a whole picture'); kind = 'plate'
        if kind == 'plate':
            pieces = [(img.convert('RGB'), [0, 0, *img.size])]
        elif kind == 'band':
            rgb, alpha = keyed
            ys, xs = np.nonzero(alpha > .5)
            y0, x0, x1 = ys.min(), xs.min(), xs.max() + 1
            pieces = [(to_image(rgb[y0:, x0:x1], alpha[y0:, x0:x1]), [int(x0), int(y0), int(x1 - x0), int(img.height - y0)])]
        else:
            pieces = split(*keyed, a.gap, a.min)
        if len(pieces) != len(names):
            if names:
                warn.append(f'{f.name}: expected {len(names)} pieces ({", ".join(names)}), found {len(pieces)} — numbered instead')
            names = [f'{f.stem}_{i + 1:02d}' for i in range(len(pieces))]
        for i, ((im, box), name) in enumerate(zip(pieces, names)):
            im = cap(im, 1920 if kind == 'plate' else a.max)
            im.save(a.out / f'{name}.webp', quality=a.quality, method=4)
            sprites[name] = {'file': f'{name}.webp', 'w': im.width, 'h': im.height, 'kind': kind, 'sheet': f.name, 'order': i, 'box': box}
            shown.append((name, im))
        print(f'{f.name:28s} {kind:5s} -> {", ".join(names)}')
    (a.out / 'manifest.json').write_text(json.dumps({'version': 1, 'stamp': int(time.time()), 'sprites': sprites}, indent=1))
    preview(shown, a.out / '_preview.png')
    print(f'{len(sprites)} sprites -> {a.out}')
    for w in warn:
        print('WARNING', w)


if __name__ == '__main__':
    main()
