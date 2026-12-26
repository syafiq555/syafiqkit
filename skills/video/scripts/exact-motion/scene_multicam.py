"""Render a computed car manoeuvre plainly in Blender from any camera, as input for an AI restyle.

Run with Blender's Python (bpy), e.g.:
  $BPY scene_multicam.py -- path.json cameras.json <camera> out/ [scale]
  $BPY scene_multicam.py -- path.json cameras.json top out/ 0.4 --stills     (five check stills)
Env: MOVES=1,2 (which numbered moves to render, default all), FRAC=0,1 (part of that range),
     MARKS=1 (draw the trail dots and move numbers, for a diagram; leave off for restyle input),
     SAMPLES=10 (fewer render samples than Blender's default, for restyle input).
Also writes out/frames.json: for each rendered frame its clip second "t", x, y, yaw, wheel angle and move number.
The car is a white box hatchback with glowing headlights and red tail lights: the AI restyle uses
them to tell the front from the back, and turned the car round in one shot before they were added.
"""
from __future__ import annotations

import json
import math
import os
import sys

import bpy

argv = sys.argv[sys.argv.index("--") + 1:]
PATH, CAMS, CAMNAME, OUT = argv[0], argv[1], argv[2], os.path.abspath(argv[3])
SCALE = float(argv[4]) if len(argv) > 4 and not argv[4].startswith("--") else 0.5
STILLS = "--stills" in argv
P = json.load(open(PATH))
CAMSPEC = json.load(open(CAMS))[CAMNAME]
car_d = P["car"]; L, LEN, WID, OVF = car_d["L"], car_d["LEN"], car_d["WID"], car_d["OVF"]
lay = P["layout"]

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def srgb(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)


def mat(name, hexcol, rough=0.6, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*srgb(hexcol), 1); b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*srgb(hexcol), 1); b.inputs["Emission Strength"].default_value = emit
    return m


M = {k: mat(k, v) for k, v in dict(asphalt="#8d939c", grass="#8fd18a", white="#ffffff", kerbw="#f4f4f4", kerbd="#22346b",
                                    body="#fbfbfb", tyre="#2b2b33", navy="#22346b", red="#ff6b6b").items()}
MH, MT, MG = mat("head", "#fff6c2", 0.3, 6.0), mat("tail", "#ff2a2a", 0.3, 4.0), mat("glass", "#1b2333", 0.15)


def box(name, loc, size, m, bevel=0.0, parent=None):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); bpy.ops.object.transform_apply(scale=True)
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 4
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


# ground: grass, drivable rectangles, painted edges with alternating kerb blocks outside them
box("grass", (0, 0, -0.06), (120, 120, 0.1), M["grass"])
for i, (x0, x1, y0, y1) in enumerate(lay["ground"]):
    box(f"area{i}", ((x0 + x1) / 2, (y0 + y1) / 2, -0.02), (x1 - x0, y1 - y0, 0.06), M["asphalt"])
cx_all = sum((g[0] + g[1]) / 2 for g in lay["ground"]) / len(lay["ground"])
cy_all = sum((g[2] + g[3]) / 2 for g in lay["ground"]) / len(lay["ground"])
for e, (x0, y0, x1, y1) in enumerate(lay["edges"]):
    horiz = abs(x1 - x0) > abs(y1 - y0)
    length = max(abs(x1 - x0), abs(y1 - y0))
    box(f"edge{e}", ((x0 + x1) / 2, (y0 + y1) / 2, 0.015), (length, 0.15, 0.01) if horiz else (0.15, length, 0.01), M["white"])
    n = int(length / 0.8)
    for i in range(n):
        t = (i + 0.5) / n; kx = x0 + (x1 - x0) * t; ky = y0 + (y1 - y0) * t
        if horiz:
            oy = 0.35 if ky >= cy_all else -0.35
            box(f"k{e}_{i}", (kx, ky + oy, 0.06), (0.7, 0.3, 0.12), M["kerbd"] if i % 2 else M["kerbw"], bevel=0.03)
        else:
            ox = 0.35 if kx >= cx_all else -0.35
            box(f"k{e}_{i}", (kx + ox, ky, 0.06), (0.3, 0.7, 0.12), M["kerbd"] if i % 2 else M["kerbw"], bevel=0.03)

# car, origin on the rear axle, front along +x
car = bpy.data.objects.new("car", None); sc.collection.objects.link(car)
rb = -(LEN - L - OVF); cx = (rb + L + OVF) / 2
box("body", (cx, 0, 0.55), (LEN, WID, 0.7), M["body"], 0.18, car)
box("cabin", (cx - 0.45, 0, 1.1), (LEN * 0.42, WID * 0.86, 0.5), M["body"], 0.14, car)
box("windscreen", (cx + 0.42, 0, 1.02), (0.5, WID * 0.82, 0.34), MG, 0.04, car)
box("rearglass", (cx - 1.18, 0, 1.02), (0.16, WID * 0.78, 0.3), MG, 0.03, car)
for sy in (-1, 1):
    box(f"sideglass{sy}", (cx - 0.45, sy * WID * 0.43, 1.12), (LEN * 0.36, 0.04, 0.26), MG, 0, car)
    box(f"head{sy}", (L + OVF - 0.02, sy * 0.55, 0.62), (0.16, 0.45, 0.22), MH, 0, car)
    box(f"tail{sy}", (rb + 0.02, sy * 0.55, 0.62), (0.16, 0.45, 0.22), MT, 0, car)
wheels = {}
for nm, (wx, wy) in dict(rl=(0, -1), rr=(0, 1), fl=(L, -1), fr=(L, 1)).items():
    piv = bpy.data.objects.new("piv_" + nm, None); sc.collection.objects.link(piv); piv.parent = car
    piv.location = (wx, wy * (WID / 2 - 0.05), 0.33)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.33, depth=0.26, rotation=(math.pi / 2, 0, 0))
    w = bpy.context.object; w.data.materials.append(M["tyre"]); w.parent = piv; wheels[nm] = piv

# frames: a short hold before each move (one steer per move: the wheel turns here; a list per point: it turns during the move), the move, a hold after
sc.render.fps = 30
frames = []
for k, (seg, st) in enumerate(zip(P["moves"], P["steers"]), start=1):
    turn = st if isinstance(st, list) else [st] * len(seg)
    if frames:
        frames += [(*frames[-1][:3], turn[0], k)] * 12
    frames += [(x, y, yaw, a, k) for (x, y, yaw), a in zip(seg[::3], turn[::3])]
    frames += [frames[-1]] * 10
for f, (x, y, yaw, st, k) in enumerate(frames, start=1):
    car.location = (x, y, 0); car.rotation_euler = (0, 0, yaw)
    car.keyframe_insert("location", frame=f); car.keyframe_insert("rotation_euler", frame=f)
    for nm in ("fl", "fr"):
        wheels[nm].rotation_euler = (0, 0, st); wheels[nm].keyframe_insert("rotation_euler", frame=f)

want = [int(v) for v in os.environ.get("MOVES", ",".join(str(i) for i in range(1, len(P["moves"]) + 1))).split(",")]
f0, f1 = (float(v) for v in os.environ.get("FRAC", "0,1").split(","))
idx = [i for i, fr in enumerate(frames, start=1) if fr[4] in want]
lo = idx[0] + int((idx[-1] - idx[0]) * f0); hi = idx[0] + int((idx[-1] - idx[0]) * f1)
sc.frame_start, sc.frame_end = max(1, lo - 6), min(len(frames), hi + 6)

if os.environ.get("MARKS"):
    for i, (x, y, yaw, st, k) in enumerate(frames):
        if i % 3 or (i and frames[i - 1][:2] == (x, y)):
            continue
        bpy.ops.mesh.primitive_cylinder_add(radius=0.11, depth=0.02, location=(x + cx * math.cos(yaw), y + cx * math.sin(yaw), 0.02))
        d = bpy.context.object; d.data.materials.append(M["red"] if P["moves"] and frames[i][4] % 2 == 0 else M["navy"])
        d.scale = (0.001,) * 3; d.keyframe_insert("scale", frame=i)
        d.scale = (1, 1, 1); d.keyframe_insert("scale", frame=i + 2)

# camera from cameras.json: type top | follow | fixed | orbit | crane
cam = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
tgt = bpy.data.objects.new("tgt", None); sc.collection.objects.link(tgt)
T = CAMSPEC["type"]
if T == "top":
    cam.type = "ORTHO"; cam.ortho_scale = CAMSPEC.get("scale", 25)
    co.location = (*CAMSPEC.get("center", [cx_all, cy_all]), 40); co.rotation_euler = (0, 0, math.radians(CAMSPEC.get("rotate_deg", 0)))
else:
    cam.type = "PERSP"; cam.lens = CAMSPEC.get("lens", 28)
    if CAMSPEC.get("look_at_car", True):
        tgt.parent = car; tgt.location = CAMSPEC.get("car_point", [1.4, 0, 0.5])
    else:
        tgt.location = CAMSPEC["target"]
    if T == "follow":
        co.parent = car; co.location = CAMSPEC["offset"]
    elif T == "fixed":
        co.location = CAMSPEC["pos"]
    elif T == "crane":
        for fr, p in ((sc.frame_start, CAMSPEC["from"]), (sc.frame_end, CAMSPEC["to"])):
            co.location = p; co.keyframe_insert("location", frame=fr)
    elif T == "orbit":
        (ox, oy), r, h = CAMSPEC["center"], CAMSPEC["radius"], CAMSPEC.get("height", 2.2)
        a0, a1 = (math.radians(v) for v in CAMSPEC.get("degrees", [-70, 30]))
        n = sc.frame_end - sc.frame_start
        for k in range(0, n + 1, 5):
            a = a0 + (a1 - a0) * k / max(1, n)
            co.location = (ox + r * math.cos(a), oy + r * math.sin(a), h); co.keyframe_insert("location", frame=sc.frame_start + k)
    c = co.constraints.new("TRACK_TO"); c.target = tgt; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"

sun = bpy.data.lights.new("sun", "SUN"); sun.energy = 3.5; sun.angle = math.radians(12)
so = bpy.data.objects.new("sun", sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(35), math.radians(15), math.radians(-30))
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (*srgb("#cfe8ff"), 1)
sc.render.engine = "BLENDER_EEVEE"; sc.view_settings.view_transform = "Standard"
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, int(SCALE * 100)
sc.render.image_settings.file_format = "PNG"
if os.environ.get("SAMPLES"):
    sc.eevee.taa_render_samples = int(os.environ["SAMPLES"])
os.makedirs(OUT, exist_ok=True)
with open(f"{OUT}/frames.json", "w") as fh:
    json.dump([{"frame": f, "t": round((f - sc.frame_start) / sc.render.fps, 3), "x": x, "y": y, "yaw": yaw, "steer": st, "move": k}
               for f, (x, y, yaw, st, k) in enumerate(frames, start=1) if sc.frame_start <= f <= sc.frame_end], fh)
if STILLS:
    for f in [sc.frame_start + int((sc.frame_end - sc.frame_start) * q) for q in (0, 0.25, 0.5, 0.75, 1)]:
        sc.frame_set(f); sc.render.filepath = f"{OUT}/still_{f:04d}.png"; bpy.ops.render.render(write_still=True)
else:
    sc.render.filepath = f"{OUT}/f_"; bpy.ops.render.render(animation=True)
print("FRAMES", sc.frame_start, sc.frame_end)
