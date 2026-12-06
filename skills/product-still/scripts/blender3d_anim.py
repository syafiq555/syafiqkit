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


if __name__ == '__main__':
    q = os.environ.get('PREVIEW')
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    paper_drop(a[0], os.path.abspath(a[1]), samples=8 if q else 40, size=256 if q else 768)
