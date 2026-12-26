"""Record where 3D points land on screen, frame by frame, so an overlay drawn after an AI restyle stays pinned to the scene.

Import it inside a Blender scene script (bpy), after the scene and camera exist and with a function that poses frame t:

    from project_points import write_projection
    write_projection("proj/in.json", frames=206, pose=lambda u: frame("in", u),
                     points=lambda: [mirror_world_point(), target_world_point()])

`pose(u)` sets the scene for u from 0 to 1 (the same call the render loop makes), `points()` returns world-space
Vector-likes after posing. The JSON holds {"fps", "frames": [[[x, y], ...], ...]}, x and y as 0-1 fractions of the
frame with y measured from the top, so any output size can scale them. The restyle must keep the render's framing:
a shot whose AI output zoomed or recomposed no longer matches, so compare the restyled shot with its render first
(references/exact-motion-restyle.md step 5). draw_sight.py draws a sight-line cone from this file.
"""
from __future__ import annotations

import json
import pathlib


def write_projection(path, frames, pose, points, fps=30):
    import bpy
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector

    scene = bpy.context.scene
    cam = scene.camera
    rows = []
    for i in range(frames):
        pose(i / max(1, frames - 1))
        bpy.context.view_layer.update()
        row = []
        for p in points():
            v = world_to_camera_view(scene, cam, Vector(p))
            row.append([round(v.x, 4), round(1 - v.y, 4)])
        rows.append(row)
    out = pathlib.Path(path)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"fps": fps, "frames": rows}))
    return len(rows)
