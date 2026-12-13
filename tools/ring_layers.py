#!/usr/bin/env python3
"""Cut a generated ring picture into the three layers the game draws.

  python3 tools/ring_layers.py ring.webp sprites/

Input: any size with a 384:224 aspect (e.g. 1642x958), front ropes horizontal.
Output, all 384x224:
  ring_bg.png     everything behind the fighters; the front ropes are painted out
  ring_ropes.png  the three front ropes only (drawn over the fighters, shaken on rope bounces)
  ring_posts.png  the two front corner posts and turnbuckles (drawn over the fighters)
The rope rows and post boxes below were measured on the current art; re-measure
them if the picture changes.
"""
import os, sys
from PIL import Image

W, H = 384, 224
ROPES = [(171, 175), (183, 187), (195, 199)]   # inclusive rows: red, white, blue (with shading)
ROPE_X = (26, 358)                             # rope span between the turnbuckles
POSTS = [(0, 34), (350, W)]                    # x ranges of the front posts
POST_Y = (156, 207)
POLES = [(2, 15), (369, 383)]                  # pole columns kept down to POLE_BOTTOM
POLE_BOTTOM = 220
COLORS = 192


def is_mat(p):
    r, g, b = p[:3]
    return 60 <= r <= 165 and 85 <= g <= 190 and b >= 190 and b - r >= 55


def main(src, out):
    im = Image.open(src).convert('RGB').resize((W, H), Image.LANCZOS)
    px = im.load()
    bg = im.copy(); bp = bg.load()
    ropes = Image.new('RGBA', (W, H)); rp = ropes.load()
    posts = Image.new('RGBA', (W, H)); pp = posts.load()

    for a, b in ROPES:
        n = b - a + 1
        for x in range(*ROPE_X):
            for y in range(a, b + 1):
                rp[x, y] = px[x, y] + (255,)
                bp[x, y] = px[x, y - n]          # repaint with the mat rows just above
    for (x0, x1) in POSTS:
        for x in range(x0, x1):
            for y in range(*POST_Y):
                if not is_mat(px[x, y]):
                    pp[x, y] = px[x, y] + (255,)
    for (x0, x1) in POLES:
        for x in range(x0, x1):
            for y in range(POST_Y[1], POLE_BOTTOM):
                pp[x, y] = px[x, y] + (255,)

    bg.quantize(COLORS, method=Image.MEDIANCUT, dither=Image.NONE).save(os.path.join(out, 'ring_bg.png'), optimize=True)
    for name, layer in (('ring_ropes.png', ropes), ('ring_posts.png', posts)):
        layer.quantize(64, method=Image.FASTOCTREE, dither=Image.NONE).save(os.path.join(out, name), optimize=True)
    for n in ('ring_bg.png', 'ring_ropes.png', 'ring_posts.png'):
        print(n, os.path.getsize(os.path.join(out, n)), 'bytes')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
