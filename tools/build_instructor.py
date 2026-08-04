"""Pack the driving instructor's per-frame LPC export into spritesheets laid out
the way this project's loader expects: one row per direction, in ROW order."""
import os
import numpy as np
from PIL import Image

SRC = 'A:/Codexcape/Love-letter/chichi/src/assets/driving_instructor/'
OUT = 'A:/Codexcape/Love-letter/chichi/public/art/act6/'
os.makedirs(OUT, exist_ok=True)

# world.js: ROW = { up: 0, left: 1, down: 2, right: 3 }
ROWS = ['up', 'left', 'down', 'right']


def pack(rel, frames, size, out_name):
    sheet = Image.new('RGBA', (size * frames, size * 4), (0, 0, 0, 0))
    for r, direction in enumerate(ROWS):
        for i in range(frames):
            f = Image.open(f'{SRC}{rel}/{direction}/{i + 1}.png').convert('RGBA')
            assert f.size == (size, size), f'{rel}/{direction}/{i+1}: {f.size}'
            sheet.paste(f, (size * i, size * r))
    sheet.save(OUT + out_name)
    print(f'{out_name:26s} {sheet.width}x{sheet.height}  ({frames} cols x 4 rows of {size})')
    return sheet


def feet(img, size, col, row):
    """Lowest opaque pixel row inside one frame, as a fraction of frame height."""
    a = np.asarray(img)[row * size:(row + 1) * size, col * size:(col + 1) * size, 3]
    ys = np.where(a.max(axis=1) > 8)[0]
    return (ys.max() + 1) / size


idle = pack('standard/idle', 2, 64, 'instructor-idle.png')
walk = pack('standard/walk', 9, 64, 'instructor-walk.png')
whip = pack('custom/tool_whip', 8, 192, 'instructor-whip.png')

# Origin maths. The idle sheet is drawn with the project's usual 0.85 origin;
# the whip frames are 192 with the body in the middle, so they need their own
# origin or he grows 6 feet the instant he draws the whip.
fi = feet(idle, 64, 0, 2)          # down-facing idle
fw = feet(whip, 192, 0, 2)         # down-facing whip, frame 1
print()
print(f'idle feet at {fi:.4f} of a 64 frame')
print(f'whip feet at {fw:.4f} of a 192 frame')
# keep the feet at the same screen y: (f_whip - originW)*192 == (f_idle - 0.85)*64
origin_w = fw - (fi - 0.85) * 64 / 192
print(f'-> whip originY must be {origin_w:.4f}  (idle uses 0.85)')
