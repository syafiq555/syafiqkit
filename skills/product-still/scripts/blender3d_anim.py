import bpy, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blender3d import reset, mat, box, textured, stage, PORCELAIN, TEAL

ANIM = os.path.abspath(os.environ.get('BLENDER3D_OUT', 'out3d'))


def key(o, f, loc=None, rot=None):
    if loc is not None:
        o.location = loc
        o.keyframe_insert('location', frame=f)
    if rot is not None:
        o.rotation_euler = [math.radians(a) for a in rot]
        o.keyframe_insert('rotation_euler', frame=f)


def group(objs, name):
    bpy.ops.object.empty_add(location=(0, 0, 0))
    e = bpy.context.object
    e.name = name
    for o in objs:
        o.parent = e
    return e


def paper_drop(name, tex, w=3.1, h=4.0, tilt=-9, frames=60, samples=40, size=768):
    s = reset()
    s.cycles.samples = samples
    s.render.resolution_x = size
    s.render.resolution_y = int(size * 5 / 3)
    white = mat('porcelain', PORCELAIN, rough=0.4, sss=0.12)
    unders = []
    for i, (dx, dy, r) in enumerate([(0.25, 0.2, tilt - 9), (0.12, 0.1, tilt - 4)]):
        unders.append(box(f'under{i}', (w + 0.2, h + 0.2, 0.08), (dx, dy, 0.04 + i * 0.1), white, bevel=0.05, rot=(0, 0, r)) or bpy.context.object)
    sheet = box('sheet', (w + 0.2, h + 0.2, 0.08), (0, 0, 0.24), white, bevel=0.05, rot=(0, 0, tilt)) or bpy.context.object
    face = textured('face', tex, w, h, (0, 0, 0.285), (0, 0, tilt))
    top = group([sheet, face], 'top')
    under = group(unders, 'under')

    key(under, 1, loc=(0.3, 3.4, 2.4), rot=(-22, 8, 10))
    key(under, 14, loc=(0, 0, 0), rot=(0, 0, 0))
    key(under, 18, loc=(0, 0, 0.12), rot=(0, 0, 0))
    key(under, 22, loc=(0, 0, 0), rot=(0, 0, 0))

    key(top, 1, loc=(-0.4, 4.2, 3.0), rot=(-26, -10, -16))
    key(top, 10, loc=(-0.4, 4.2, 3.0), rot=(-26, -10, -16))
    key(top, 26, loc=(0, 0, 0), rot=(0, 0, 0))
    key(top, 31, loc=(0, 0, 0.22), rot=(-2, 1.5, 1))
    key(top, 36, loc=(0, 0, 0), rot=(0, 0, 0))
    key(top, 40, loc=(0, 0, 0.05), rot=(0, 0, 0))
    key(top, 44, loc=(0, 0, 0), rot=(0, 0, 0))
    key(top, frames, loc=(0, 0, 0), rot=(0, 0, 0))

    for o in (top, under):
        for fc in o.animation_data.action.fcurves if hasattr(o.animation_data.action, 'fcurves') else []:
            for kp in fc.keyframe_points:
                kp.interpolation = 'BEZIER'
                kp.easing = 'EASE_OUT'

    stage(cam_dist=9.5, tilt=34, turn=-24, target=(0, 0, 0.2), lens=55)
    s.camera.data.sensor_fit = 'HORIZONTAL'
    s.camera.data.shift_y = (5 / 3 - 1) / 2
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    s.world.node_tree.nodes['Background'].inputs[1].default_value = 0.35
    s.frame_start, s.frame_end = 1, frames
    s.render.fps = 30
    out = os.path.join(ANIM, name)
    os.makedirs(out, exist_ok=True)
    s.render.filepath = os.path.join(out, '')
    bpy.ops.render.render(animation=True)


import blender3d as B

ENTER = 27
LOOP = 90
KINDS = ('pop', 'drop', 'slide')
NOT_MOVED = ('CAMERA', 'LIGHT', 'EMPTY')


def build(spec):
    """Build any blender3d object without rendering it.

    spec is a builder name (invoice, coins, house, ...), or paper:<texture>[:<tilt>],
    phone:<texture>, stamp:<text>.
    """
    B.render = lambda *_: None
    kind, *rest = spec.split(':')
    if kind == 'paper':
        B.paper('move', os.path.abspath(rest[0]), 3.1, 4.0, float(rest[1]) if len(rest) > 1 else -8)
    elif kind == 'phone':
        B.phone('move', os.path.abspath(rest[0]))
    elif kind == 'stamp':
        B.stamp('move', rest[0] if rest else 'STAMP')
    else:
        getattr(B, kind)()


def rig():
    """Parent every object that is not a camera, a light or the shadow catcher under one empty."""
    bpy.ops.object.empty_add(location=(0, 0, 0))
    e = bpy.context.object
    e.name = 'rig'
    for o in list(bpy.context.scene.objects):
        if o is e or o.type in NOT_MOVED or o.is_shadow_catcher or o.parent is not None:
            continue
        o.parent = e
    return e


def ease_out(x):
    return 1 - (1 - x) ** 3


def ease_out_back(x, k=1.6):
    x -= 1
    return 1 + (k + 1) * x ** 3 + k * x ** 2


def pose(e, f, loc, rot, sc):
    e.location = loc
    e.rotation_euler = [math.radians(a) for a in rot]
    e.scale = (sc, sc, sc)
    for p in ('location', 'rotation_euler', 'scale'):
        e.keyframe_insert(p, frame=f)


def move_keys(e, kind, enter=ENTER, loop=LOOP, sway=5, bob=0.05):
    """Key an entrance of `enter` frames, then `loop` frames that end where they began.

    Every frame is keyed from a formula and the keys are linear, so the curve between
    frames is exactly the formula. The sway starts and ends at rest, which is the pose
    the entrance finishes in, so the clip can wrap from its last frame to frame enter + 1.
    """
    bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'
    for f in range(1, enter + 1):
        x = (f - 1) / (enter - 1)
        if kind == 'drop':
            d = 1 - ease_out(x)
            z = 3.2 * d + (0.12 * math.sin(x * math.pi * 3) * (1 - x) if x > 0.55 else 0)
            pose(e, f, (-0.3 * d, 2.6 * d, z), (-24 * d, -8 * d, -18 * d), 1)
        elif kind == 'pop':
            pose(e, f, (0, 0, 0), (0, 0, -90 * (1 - ease_out(x))), max(0.001, ease_out_back(x)))
        else:
            d = 1 - ease_out(x)
            pose(e, f, (-4.5 * d, 0, 0), (0, 0, 35 * d), 1)
    for i in range(loop):
        p = 2 * math.pi * i / loop
        pose(e, enter + 1 + i, (0, 0, bob * (1 - math.cos(p)) / 2), (0, 0, sway * math.sin(p)), 1)


def move(spec, kind, out, samples=20, size=720, tall=5 / 3):
    build(spec)
    s = bpy.context.scene
    move_keys(rig(), kind)
    s.cycles.samples = samples
    s.render.resolution_x = size
    s.render.resolution_y = int(size * tall)
    s.camera.data.sensor_fit = 'HORIZONTAL'
    s.camera.data.shift_y = (tall - 1) / 2
    s.frame_start, s.frame_end = 1, ENTER + LOOP
    s.render.fps = 30
    d = os.path.join(ANIM, out)
    os.makedirs(d, exist_ok=True)
    only = os.environ.get('FRAMES')
    if only:
        for f in [int(x) for x in only.split(',')]:
            s.frame_set(f)
            s.render.filepath = os.path.join(d, f'{f:04d}')
            bpy.ops.render.render(write_still=True)
        return
    s.render.filepath = os.path.join(d, '')
    bpy.ops.render.render(animation=True)


if __name__ == '__main__':
    q = os.environ.get('PREVIEW')
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    if a[0] == 'move':
        if len(a) < 4 or a[2] not in KINDS:
            sys.exit('usage: blender3d_anim.py move <builder|paper:tex[:tilt]|phone:tex|stamp:text> <pop|drop|slide> <out>')
        move(a[1], a[2], a[3], samples=6 if q else 20, size=240 if q else 720)
    else:
        paper_drop(a[0], os.path.abspath(a[1]), samples=8 if q else 40, size=256 if q else 768)
