#!/usr/bin/env python3
"""Clean up a fighter atlas so its frames match each other, then re-embed it in index.html.

Each sprite sheet is cut and colour-reduced on its own, so frames from different sheets
drift apart: the shirt changes shade between frames, and a standing frame is anchored at
whichever foot was lowest, which makes the body jump sideways when frames alternate (run1 and
run2 moved the body about 25 px each step). This tool:

  1. builds one shared palette per fighter from all of their frames and remaps every frame
     to it (no dithering), so colours stay put from frame to frame;
  2. re-anchors the standing frames on the middle of the body (across the chest),
     so the body stays in place and only the arms and legs move.

Idempotent: running it twice gives the same atlas. Run it after adding a new sheet:
  python3 tools/clean_atlas.py erez lahav shahar yair
"""
import base64, json, re, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SPR = ROOT / 'sprites'
COLOURS = 96
# frames where the fighter stands on the mat on his own: these get hip anchors. Lock-ups, holds,
# pins, apron poses and lying or airborne frames keep the anchors the engine was tuned against.
STANDING = ['idle', 'walk1', 'walk2', 'punch', 'grab', 'block', 'kick', 'hit1', 'hit2',
            'run1', 'run2', 'stomp', 'taunt', 'win', 'getup', 'etaunt', 'handraised', 'dejected']


def hip_x(alpha):
    """Middle of the body: the median column of the opaque pixels across the chest
    (22-42% down the figure, above any raised knee or kicking leg). The median ignores an arm sticking out to one side."""
    l, t, r, b = alpha.getbbox()
    h = b - t
    xs = sorted(x for y in range(t + int(h * .22), t + int(h * .42)) for x in range(l, r) if alpha.getpixel((x, y)) > 128)
    return xs[len(xs) // 2] if xs else None


def clean(key):
    meta = json.load(open(SPR / f'{key}_atlas.json'))
    im = Image.open(SPR / f'{key}_atlas.png').convert('RGBA')
    alpha = im.split()[3].point(lambda a: 255 if a > 128 else 0)
    # 1. shared palette from every opaque pixel of the atlas
    rgb = im.convert('RGB')
    solid = Image.new('RGB', im.size, (0, 0, 0))
    solid.paste(rgb, mask=alpha)
    px = [p for p, a in zip(solid.getdata(), alpha.getdata()) if a]
    sample = Image.new('RGB', (len(px), 1))
    sample.putdata(px)
    if len(set(px)) > COLOURS:
        pal = sample.quantize(COLOURS, method=Image.Quantize.MEDIANCUT)
        remapped = rgb.quantize(palette=pal, dither=Image.Dither.NONE).convert('RGB')
    else:
        remapped = rgb  # already on one palette: leave the colours alone
    out = remapped.convert('RGBA')
    out.putalpha(alpha)
    # 2. body-centre anchors on standing frames
    moved = []
    for name in STANDING:
        if name not in meta:
            continue
        fx, fw, fh, ax, ay = meta[name]
        hx = hip_x(alpha.crop((fx, 0, fx + fw, fh)))
        if hx is not None and hx != ax:
            moved.append(f'{name} {hx - ax:+d}')
            meta[name] = [fx, fw, fh, hx, ay]
    out.save(SPR / f'{key}_atlas.png', optimize=True)
    json.dump(meta, open(SPR / f'{key}_atlas.json', 'w'), separators=(',', ':'))
    before = len(set(p for p, a in zip(rgb.getdata(), alpha.getdata()) if a))
    print(f'{key}: {before} -> {len(set(p for p, a in zip(remapped.getdata(), alpha.getdata()) if a))} colours; anchors: {", ".join(moved) or "unchanged"}')
    return meta


def embed(key, meta):
    html = ROOT / 'index.html'
    lines = html.read_text().split('\n')
    i = next(n for n, l in enumerate(lines) if l.startswith(f"loadSheet('{key}'"))
    tail = re.search(r"\}(\);?\s*)$", lines[i]).group(1)
    b64 = base64.b64encode((SPR / f'{key}_atlas.png').read_bytes()).decode()
    lines[i] = f"loadSheet('{key}','data:image/png;base64,{b64}',{json.dumps(meta, separators=(',', ':'))}{tail}"
    html.write_text('\n'.join(lines))


if __name__ == '__main__':
    for k in sys.argv[1:] or ['erez', 'lahav', 'shahar', 'yair']:
        embed(k, clean(k))
