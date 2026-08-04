# -*- coding: utf-8 -*-
"""Bake Kenney suburban-kit houses into billboard sprites for the Act 7 road.

Same machinery as render_car.py (the module is imported, not copied): parse the
GLB, flat-shade the triangles, painter's algorithm, trim. Buildings get ONE
view each — a slight three-quarter from the road — because a billboard that
rotates with the road would give the trick away instantly.

Usage:
    python tools/build_town.py <kit_zip> <out_dir>
"""
import os
import sys
import zipfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image

import render_car as rc   # noqa: E402


def weather(tex, roof_hue, wall_tint):
    """Fromville the palette: Kenney's cheerful greens become weathered roof
    slate, and the white walls take a per-house tint so the street reads as
    houses that aged separately."""
    a = np.asarray(tex.convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    green = (g > r * 1.15) & (g > b * 1.15)
    a[green] = roof_hue
    pale = (r > 180) & (g > 180) & (b > 180) & ~green
    a[pale] = a[pale] * 0.92 + np.array(wall_tint) * 0.08 * 255 / 255
    a[pale] = np.clip(a[pale] * np.array(wall_tint) / 255, 0, 255)
    return Image.fromarray(a.astype('uint8'))

# model, roof colour, wall tint — greys and faded clapboard, per the
# reference: these houses have stood in the woods a long time.
#
# EIGHT VIEWS PER BUILDING. A single billboard rotates to face the camera,
# which reads as the house turning to watch the car — exactly wrong. Eight
# bakes at 45-degree steps let the runtime show the face the camera would
# actually see: view k = the model yawed pi + k*pi/4.
PICKS = {
    'house-a': ('building-type-a', (92, 88, 84), (238, 234, 224)),
    'house-b': ('building-type-c', (74, 70, 68), (214, 220, 228)),  # the blue house
    'house-c': ('building-type-g', (99, 92, 80), (226, 222, 210)),
    'house-d': ('building-type-j', (70, 74, 78), (210, 208, 202)),  # the grey house
    'house-e': ('building-type-m', (88, 78, 70), (232, 226, 212)),
    # Colony House: the kit's biggest model, weathered to the show's dark red.
    'colony-house': ('building-type-u', (56, 42, 38), (208, 122, 106)),
}

VIEWS = 8
OUT_W, OUT_H = 220, 190


def main():
    zip_path, out_dir = sys.argv[1], sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)
    work = os.path.join(os.path.dirname(zip_path), 'kit_models')

    z = zipfile.ZipFile(zip_path)
    z.extract('Models/GLB format/Textures/colormap.png', work)
    for pick in PICKS.values():
        z.extract(f'Models/GLB format/{pick[0]}.glb', work)

    import math
    for name, (model, roof, wall) in PICKS.items():
        glb = os.path.join(work, 'Models/GLB format', f'{model}.glb')
        gltf, bin_ = rc.parse_glb(glb)
        tex = weather(rc.load_texture(gltf, glb), roof, wall)
        tris = rc.gather_triangles(gltf, bin_, tex)
        for k in range(VIEWS):
            yaw = math.pi + k * (2 * math.pi / VIEWS)
            im = rc.render(tris, yaw, OUT_W, OUT_H, mode='building')
            im.save(os.path.join(out_dir, f'{name}-{k}.png'))
        print(f'{name:14s} {model:18s} x{VIEWS} views')


if __name__ == '__main__':
    main()
