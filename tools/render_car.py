# -*- coding: utf-8 -*-
"""Render a Kenney car GLB to rear-view sprites for RoadRenderer.

Why a software rasterizer and not Three.js: the game's renderer is a 2D canvas
and must stay dependency-free, so the 3D model is baked to sprites offline.
Kenney models are LOW-POLY and FLAT-SHADED — per-triangle flat colour is the
*correct* look, not an approximation — which makes a painter's-algorithm
rasterizer in PIL entirely sufficient, and reproducible from the repo without
a browser in the loop.

Usage:
    python tools/render_car.py <model.glb> <out_dir>

Emits <out_dir>/car-straight.png, car-left.png, car-right.png (rear view,
yaw 0 / +9deg / -9deg), trimmed, with transparent background.
"""
import json
import math
import struct
import sys

import numpy as np
from PIL import Image, ImageDraw

SS = 4          # supersample factor
OUT_W, OUT_H = 128, 96
FOV = 24        # degrees, vertical
YAWS = {'straight': 0.0, 'left': 0.16, 'right': -0.16}

LIGHT_DIR = np.array([1.5, 5.0, -3.0])
LIGHT_DIR = LIGHT_DIR / np.linalg.norm(LIGHT_DIR)
AMBIENT = 0.62
DIFFUSE = 0.55


def parse_glb(path):
    with open(path, 'rb') as f:
        magic, _ver, _total = struct.unpack('<III', f.read(12))
        assert magic == 0x46546C67, 'not a GLB'
        chunks = {}
        while True:
            head = f.read(8)
            if len(head) < 8:
                break
            clen, ctype = struct.unpack('<II', head)
            chunks[ctype] = f.read(clen)
    gltf = json.loads(chunks[0x4E4F534A])
    bin_ = chunks.get(0x004E4942, b'')
    return gltf, bin_


DTYPES = {5120: np.int8, 5121: np.uint8, 5122: np.int16,
          5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NCOMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def accessor(gltf, bin_, idx):
    a = gltf['accessors'][idx]
    bv = gltf['bufferViews'][a['bufferView']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    n = NCOMP[a['type']]
    dt = DTYPES[a['componentType']]
    count = a['count']
    data = np.frombuffer(bin_, dtype=dt, count=count * n, offset=off)
    return data.reshape(count, n).astype(np.float64)


def load_texture(gltf, glb_path):
    img = gltf.get('images', [{}])[0]
    uri = img.get('uri')
    if not uri:
        return None
    import os
    tex_path = os.path.join(os.path.dirname(glb_path), uri)
    return Image.open(tex_path).convert('RGB')


def gather_triangles(gltf, bin_, tex):
    """World-space triangles with their flat colour, all nodes applied."""
    tris = []
    tw, th = (tex.size if tex else (1, 1))
    tpx = np.asarray(tex) if tex else None

    for node in gltf['nodes']:
        if 'mesh' not in node:
            continue
        t = np.array(node.get('translation', [0, 0, 0]))
        mesh = gltf['meshes'][node['mesh']]
        for prim in mesh['primitives']:
            pos = accessor(gltf, bin_, prim['attributes']['POSITION']) + t
            uv = accessor(gltf, bin_, prim['attributes']['TEXCOORD_0'])
            idx = accessor(gltf, bin_, prim['indices']).astype(int).ravel()
            for i in range(0, len(idx), 3):
                a, b, c = idx[i], idx[i + 1], idx[i + 2]
                # flat colour: sample the palette at the face's UV centroid
                if tpx is not None:
                    u = (uv[a][0] + uv[b][0] + uv[c][0]) / 3 % 1.0
                    v = (uv[a][1] + uv[b][1] + uv[c][1]) / 3 % 1.0
                    col = tpx[min(int(v * th), th - 1), min(int(u * tw), tw - 1)]
                else:
                    col = (200, 200, 200)
                tris.append((pos[a], pos[b], pos[c], np.array(col, float)))
    return tris


def render(tris, yaw, w, h, mode='car'):
    sw, sh = w * SS, h * SS
    img = Image.new('RGBA', (sw, sh), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # centre the model
    allp = np.array([p for t in tris for p in t[:3]])
    center = (allp.min(0) + allp.max(0)) / 2
    size = allp.max(0) - allp.min(0)

    cy, sy = math.cos(yaw), math.sin(yaw)

    def xform(p):
        p = p - center
        # yaw about Y
        x = p[0] * cy + p[2] * sy
        z = -p[0] * sy + p[2] * cy
        return np.array([x, p[1], z])

    # camera behind (-Z), slightly above. 'car' hugs a low long body;
    # 'building' backs off to the largest dimension so a tall house fits.
    if mode == 'building':
        cam = np.array([0.0, size[1] * 0.55, -max(size) * 2.3])
        look = np.array([0.0, -size[1] * 0.06, 0.0])
    else:
        cam = np.array([0.0, size[1] * 0.95, -size[2] * 1.85])
        look = np.array([0.0, -size[1] * 0.05, 0.0])
    fwd = look - cam
    fwd /= np.linalg.norm(fwd)
    right = np.cross(fwd, [0, 1, 0]); right /= np.linalg.norm(right)
    up = np.cross(right, fwd)
    f = 1 / math.tan(math.radians(FOV) / 2)

    def project(p):
        d = p - cam
        x, y, z = d @ right, d @ up, d @ fwd
        if z <= 0.01:
            return None
        return ((x * f / z * (sh / sw) * 0.5 + 0.5) * sw,
                (0.5 - y * f / z * 0.5) * sh, z)

    faces = []
    for a, b, c, col in tris:
        A, B, C = xform(a), xform(b), xform(c)
        n = np.cross(B - A, C - A)
        ln = np.linalg.norm(n)
        if ln < 1e-9:
            continue
        n /= ln
        # backface: skip faces pointing away from the camera
        if n @ (A - cam) > 0:
            n = -n
        pa, pb, pc = project(A), project(B), project(C)
        if not (pa and pb and pc):
            continue
        shade = AMBIENT + DIFFUSE * max(0.0, n @ LIGHT_DIR)
        rgb = tuple(int(min(255, ch * shade)) for ch in col)
        depth = (pa[2] + pb[2] + pc[2]) / 3
        faces.append((depth, (pa[:2], pb[:2], pc[:2]), rgb))

    # painter's algorithm: far to near
    faces.sort(key=lambda x: -x[0])
    for _, pts, rgb in faces:
        draw.polygon([tuple(p) for p in pts], fill=rgb + (255,))

    img = img.resize((w, h), Image.LANCZOS)
    # trim to content
    bbox = img.getbbox()
    return img.crop(bbox) if bbox else img


def main():
    glb_path, out_dir = sys.argv[1], sys.argv[2]
    import os
    os.makedirs(out_dir, exist_ok=True)
    gltf, bin_ = parse_glb(glb_path)
    tex = load_texture(gltf, glb_path)
    tris = gather_triangles(gltf, bin_, tex)
    print(f'{len(tris)} triangles, texture={"yes" if tex else "no"}')
    for name, yaw in YAWS.items():
        im = render(tris, yaw, OUT_W, OUT_H)
        p = os.path.join(out_dir, f'car-{name}.png')
        im.save(p)
        print(f'  {p}  {im.size[0]}x{im.size[1]}')


if __name__ == '__main__':
    main()
