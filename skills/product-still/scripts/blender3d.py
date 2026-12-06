import bpy, math, sys, os

OUT = os.path.abspath(os.environ.get('BLENDER3D_OUT', 'out3d'))
os.makedirs(OUT, exist_ok=True)

def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1,)

import json
_brand = json.load(open(os.environ['BLENDER3D_BRAND'])) if os.environ.get('BLENDER3D_BRAND') else {}
TEAL = _brand.get('primary', '#005c53')
DEEP = _brand.get('dark', '#003b35')
MINT = _brand.get('light', '#7adad1')
BRIGHT = _brand.get('bright', '#00b8a6')
LINE = _brand.get('line', '#9fd9d3')
PORCELAIN = _brand.get('surface', '#f3f6f5')
FONT = os.environ.get('BLENDER3D_FONT', '')


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    try:
        prefs.compute_device_type = 'METAL'
        prefs.get_devices()
        for d in prefs.devices:
            d.use = True
        s.cycles.device = 'GPU'
    except Exception:
        s.cycles.device = 'CPU'
    s.cycles.samples = 96
    s.cycles.use_denoising = True
    s.render.film_transparent = True
    s.render.resolution_x = s.render.resolution_y = 1024
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    world = bpy.data.worlds.new('w')
    s.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = srgb('#eef4f3')
    world.node_tree.nodes['Background'].inputs[1].default_value = 0.55
    return s


def mat(name, hexc, rough=0.42, sss=0.0, coat=0.15):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = srgb(hexc)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Subsurface Weight'].default_value = sss
    p.inputs['Subsurface Radius'].default_value = (0.2, 0.2, 0.2)
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Coat Roughness'].default_value = 0.3
    return m


def box(name, size, loc, m, bevel=0.08, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=[math.radians(a) for a in rot])
    o = bpy.context.object
    o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    bpy.ops.object.transform_apply(scale=True)
    b = o.modifiers.new('bevel', 'BEVEL')
    b.width = bevel
    b.segments = 10
    b.limit_method = 'NONE'
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o


def rod(name, a, b, r, m):
    ax, ay, az = a
    bx, by, bz = b
    dx, dy, dz = bx - ax, by - ay, bz - az
    L = math.sqrt(dx * dx + dy * dy + dz * dz)
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=L, vertices=48, location=((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2))
    o = bpy.context.object
    o.name = name
    o.rotation_euler = (0, math.acos(dz / L), math.atan2(dy, dx))
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    for end in (a, b):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=end, segments=32, ring_count=16)
        s = bpy.context.object
        s.data.materials.append(m)
        bpy.ops.object.shade_smooth()
    return o


def tick(cx, cy, z, size, m, r):
    rod('tick-a', (cx - size * 0.45, cy + size * 0.02, z), (cx - size * 0.12, cy - size * 0.3, z), r, m)
    rod('tick-b', (cx - size * 0.12, cy - size * 0.3, z), (cx + size * 0.5, cy + size * 0.35, z), r, m)


def stage(cam_dist=7.4, tilt=40, turn=-32, target=(0, 0, 0.3), lens=60):
    s = bpy.context.scene
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0))
    bpy.context.object.is_shadow_catcher = True
    t = math.radians(tilt)
    a = math.radians(turn)
    pos = (target[0] + cam_dist * math.sin(t) * math.sin(a), target[1] - cam_dist * math.sin(t) * math.cos(a), target[2] + cam_dist * math.cos(t))
    bpy.ops.object.camera_add(location=pos)
    cam = bpy.context.object
    cam.data.lens = lens
    s.camera = cam
    bpy.ops.object.empty_add(location=target)
    tgt = bpy.context.object
    c = cam.constraints.new('TRACK_TO')
    c.target = tgt
    c.track_axis = 'TRACK_NEGATIVE_Z'
    c.up_axis = 'UP_Y'
    for name, loc, energy, size in [('key', (-4, -3, 6), 900, 4), ('fill', (5, -2, 3), 160, 5), ('rim', (1, 5, 4), 260, 3)]:
        bpy.ops.object.light_add(type='AREA', location=loc)
        L = bpy.context.object
        L.data.energy = energy
        L.data.size = size
        d = L.constraints.new('TRACK_TO')
        d.target = tgt
        d.track_axis = 'TRACK_NEGATIVE_Z'
        d.up_axis = 'UP_Y'


def render(name):
    bpy.context.scene.render.filepath = os.path.join(OUT, f'{name}.png')
    bpy.ops.render.render(write_still=True)


def invoice():
    reset()
    white = mat('porcelain', PORCELAIN, rough=0.38, sss=0.15)
    teal = mat('teal', TEAL, rough=0.45)
    lines = mat('lines', '#5fbfb5', rough=0.45)
    for i, (dx, dy, rz) in enumerate([(0.18, 0.16, -10), (0.09, 0.08, -5), (0, 0, 0)]):
        box(f'sheet{i}', (2.2, 2.9, 0.16), (dx, dy, 0.08 + i * 0.2), white, bevel=0.07, rot=(0, 0, rz))
    top = 0.08 + 2 * 0.2 + 0.08
    box('header', (1.5, 0.34, 0.08), (-0.1, 0.95, top + 0.03), teal, bevel=0.04)
    for j, w in enumerate([1.5, 1.2, 1.4]):
        box(f'line{j}', (w, 0.14, 0.06), (-0.1 - (1.5 - w) / 2, 0.35 - j * 0.38, top + 0.02), lines, bevel=0.06)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.42, depth=0.16, vertices=64, location=(0.55, -0.85, top + 0.07))
    badge = bpy.context.object
    badge.data.materials.append(teal)
    bv = badge.modifiers.new('b', 'BEVEL')
    bv.width = 0.05
    bv.segments = 8
    bpy.ops.object.shade_smooth()
    tick(0.55, -0.85, top + 0.17, 0.5, white, 0.055)
    stage(target=(0.05, 0, 0.35))
    render('invoice')


def calendar():
    reset()
    white = mat('porcelain', PORCELAIN, rough=0.38, sss=0.15)
    teal = mat('teal', TEAL, rough=0.45)
    deep = mat('deep', DEEP, rough=0.5)
    bright = mat('bright', BRIGHT, rough=0.4)
    box('base', (2.8, 2.8, 0.3), (0, 0, 0.15), teal, bevel=0.14)
    box('top', (2.8, 0.7, 0.36), (0, 1.05, 0.2), deep, bevel=0.14)
    for i in range(4):
        for j in range(3):
            x = -0.93 + i * 0.62
            y = 0.25 - j * 0.6
            hot = (i, j) == (2, 1)
            box(f'cell{i}{j}', (0.46, 0.44, 0.22 if hot else 0.1), (x, y, 0.39 if hot else 0.33), bright if hot else white, bevel=0.06)
            if hot:
                tick(x, y, 0.53, 0.34, white, 0.045)
    for x in (-0.75, 0.75):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.22, minor_radius=0.07, location=(x, 1.35, 0.5), rotation=(math.radians(90), 0, 0))
        r = bpy.context.object
        r.data.materials.append(white)
        bpy.ops.object.shade_smooth()
    stage(target=(0, 0.1, 0.3))
    render('calendar')


def coin(x, y, z, m, edge):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.62, depth=0.18, vertices=96, location=(x, y, z))
    c = bpy.context.object
    c.data.materials.append(m)
    b = c.modifiers.new('b', 'BEVEL')
    b.width = 0.06
    b.segments = 8
    bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_torus_add(major_radius=0.42, minor_radius=0.035, location=(x, y, z + 0.09))
    r = bpy.context.object
    r.data.materials.append(edge)
    bpy.ops.object.shade_smooth()


def coins():
    reset()
    teal = mat('teal', TEAL, rough=0.42)
    white = mat('porcelain', PORCELAIN, rough=0.38, sss=0.15)
    bright = mat('bright', BRIGHT, rough=0.4)
    for i in range(5):
        coin(-0.55 + 0.02 * (i % 2), 0.1, 0.09 + i * 0.2, teal, white)
    for i in range(3):
        coin(0.75, -0.25 + 0.015 * i, 0.09 + i * 0.2, bright, white)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.62, depth=0.18, vertices=96, location=(0.2, -1.05, 0.62), rotation=(math.radians(70), 0, math.radians(10)))
    c = bpy.context.object
    c.data.materials.append(white)
    b = c.modifiers.new('b', 'BEVEL')
    b.width = 0.06
    b.segments = 8
    bpy.ops.object.shade_smooth()
    stage(target=(0.05, -0.2, 0.55))
    render('coins')


def payment():
    reset()
    teal = mat('teal', TEAL, rough=0.42)
    deep = mat('deep', DEEP, rough=0.5)
    white = mat('porcelain', PORCELAIN, rough=0.38, sss=0.15)
    bright = mat('bright', BRIGHT, rough=0.4)
    box('phone', (1.7, 3.2, 0.22), (-0.35, 0.1, 0.11), deep, bevel=0.2, rot=(0, 0, 8))
    box('screen', (1.45, 2.85, 0.04), (-0.35, 0.1, 0.24), white, bevel=0.14, rot=(0, 0, 8))
    box('paybtn', (1.0, 0.32, 0.08), (-0.25, -0.75, 0.28), bright, bevel=0.15, rot=(0, 0, 8))
    box('amount', (0.9, 0.22, 0.06), (-0.42, 0.55, 0.27), teal, bevel=0.1, rot=(0, 0, 8))
    box('card', (1.9, 1.2, 0.1), (0.85, -0.55, 0.55), teal, bevel=0.1, rot=(14, -8, -18))
    box('chip', (0.32, 0.24, 0.04), (0.45, -0.4, 0.66), white, bevel=0.05, rot=(14, -8, -18))
    stage(target=(0.15, -0.1, 0.3))
    render('payment')


def receipt():
    reset()
    teal = mat('teal', TEAL, rough=0.42)
    white = mat('porcelain', PORCELAIN, rough=0.38, sss=0.15)
    lines = mat('lines', '#5fbfb5', rough=0.45)
    box('paper', (1.8, 3.1, 0.14), (0, 0, 0.07), white, bevel=0.07)
    for k in range(6):
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.21, depth=0.14, location=(-0.75 + k * 0.3, -1.6, 0.07), rotation=(0, 0, math.radians(45)))
        z = bpy.context.object
        z.scale = (1, 0.7, 1)
        z.data.materials.append(white)
    for j, w in enumerate([1.2, 0.9, 1.1, 0.7]):
        box(f'line{j}', (w, 0.12, 0.05), (-0.55 + w / 2 - 0.05, 1.05 - j * 0.34, 0.16), lines, bevel=0.05)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.52, depth=0.18, vertices=96, location=(0.25, -0.75, 0.22))
    s = bpy.context.object
    s.data.materials.append(teal)
    b = s.modifiers.new('b', 'BEVEL')
    b.width = 0.06
    b.segments = 8
    bpy.ops.object.shade_smooth()
    tick(0.25, -0.75, 0.33, 0.6, white, 0.065)
    stage(target=(0, 0, 0.25))
    render('receipt')


def textured(name, path, w, h, loc, rot):
    m = bpy.data.materials.new(name + '-m')
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(path)
    nt.links.new(t.outputs['Color'], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.5
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=[math.radians(a) for a in rot])
    o = bpy.context.object
    o.scale = (w, h, 1)
    o.data.materials.append(m)
    return o


def paper(name, tex, w, h, tilt):
    reset()
    white = mat('porcelain', PORCELAIN, rough=0.4, sss=0.12)
    teal = mat('teal', TEAL, rough=0.42)
    rz = tilt
    for i, (dx, dy, r) in enumerate([(0.25, 0.2, rz - 9), (0.12, 0.1, rz - 4)]):
        box(f'under{i}', (w + 0.2, h + 0.2, 0.08), (dx, dy, 0.04 + i * 0.1), white, bevel=0.05, rot=(0, 0, r))
    box('sheet', (w + 0.2, h + 0.2, 0.08), (0, 0, 0.24), white, bevel=0.05, rot=(0, 0, rz))
    textured('face', tex, w, h, (0, 0, 0.285), (0, 0, rz))
    stage(cam_dist=9.5, tilt=34, turn=-24, target=(0, 0, 0.2), lens=55)
    bpy.context.scene.view_settings.view_transform = 'Standard'
    bpy.context.scene.view_settings.look = 'None'
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0.35
    render(name)







def phone(name, tex, rz=-8, aspect=None):
    reset()
    deep = mat('deep', '#0f1f1d', rough=0.35, coat=0.6)
    from bpy import data
    img = data.images.load(tex)
    iw, ih = img.size
    sw = 2.6
    sh = min(sw * ih / iw, 5.4)
    box('body', (sw + 0.28, sh + 0.5, 0.3), (0, 0, 0.15), deep, bevel=0.22, rot=(0, 0, rz))
    textured('screen', tex, sw, sh, (0, 0, 0.305), (0, 0, rz))
    stage(cam_dist=11, tilt=30, turn=-20, target=(0, 0, 0.2), lens=55)
    bpy.context.scene.view_settings.view_transform = 'Standard'
    bpy.context.scene.view_settings.look = 'None'
    render(name)


def stamp(name='stamp', text='FAKTA'):
    reset()
    teal = mat('teal', TEAL, rough=0.42)
    white = mat('porcelain', PORCELAIN, rough=0.38, sss=0.15)
    bpy.ops.mesh.primitive_cylinder_add(radius=1.4, depth=0.35, vertices=128, location=(0, 0, 0.18))
    c = bpy.context.object
    c.data.materials.append(teal)
    b = c.modifiers.new('b', 'BEVEL')
    b.width = 0.1
    b.segments = 10
    bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_torus_add(major_radius=1.15, minor_radius=0.05, location=(0, 0, 0.36))
    bpy.context.object.data.materials.append(white)
    bpy.ops.object.text_add(location=(0, 0.25, 0.36))
    t = bpy.context.object
    t.data.body = text
    if FONT:
        t.data.font = bpy.data.fonts.load(FONT)
    t.data.align_x = 'CENTER'
    t.data.align_y = 'CENTER'
    t.data.size = 0.62
    t.data.extrude = 0.05
    t.data.materials.append(white)
    tick(0, -0.45, 0.42, 0.75, white, 0.075)
    for o in bpy.context.scene.objects:
        if o.type in ('MESH', 'FONT') and o.name not in ('Plane',):
            o.rotation_euler[0] += math.radians(0)
    stage(cam_dist=7.5, tilt=36, turn=-18, target=(0, 0, 0.2), lens=60)
    render(name)


def hero_tick():
    reset()
    teal = mat('teal', TEAL, rough=0.38, coat=0.3)
    tick(0, 0, 0.45, 2.6, teal, 0.32)
    stage(cam_dist=8, tilt=40, turn=-20, target=(0, 0, 0.4), lens=55)
    render('tick-hero')


def house():
    reset()
    teal = mat('teal', TEAL, rough=0.42)
    white = mat('porcelain', PORCELAIN, rough=0.38, sss=0.15)
    bright = mat('bright', BRIGHT, rough=0.4)
    box('walls', (2.4, 1.9, 1.7), (0, 0, 0.85), white, bevel=0.1)
    for sx in (-1, 1):
        box(f'roof{sx}', (1.55, 2.3, 0.22), (sx * 0.6, 0, 2.15), teal, bevel=0.08, rot=(0, sx * 38, 0))
    box('door', (0.6, 0.1, 0.95), (0, -0.96, 0.5), teal, bevel=0.08)
    for x in (-0.75, 0.75):
        box(f'win{x}', (0.5, 0.1, 0.5), (x, -0.96, 1.05), bright, bevel=0.06)
    box('chimney', (0.32, 0.32, 0.6), (0.7, 0.4, 2.3), teal, bevel=0.06)
    stage(cam_dist=9, tilt=62, turn=-28, target=(0, 0, 1.0), lens=60)
    render('house')


def envelope():
    reset()
    teal = mat('teal', TEAL, rough=0.42)
    white = mat('porcelain', PORCELAIN, rough=0.38, sss=0.15)
    box('env', (3.0, 2.0, 0.3), (0, 0, 0.15), white, bevel=0.12)
    me = bpy.data.meshes.new('flap')
    me.from_pydata([(-1.42, 0.92, 0.31), (1.42, 0.92, 0.31), (0, -0.12, 0.31)], [], [(0, 1, 2)])
    f = bpy.data.objects.new('flap', me)
    bpy.context.collection.objects.link(f)
    bpy.context.view_layer.objects.active = f
    f.data.materials.append(teal)
    sd = f.modifiers.new('s', 'SOLIDIFY')
    sd.thickness = 0.07
    b = f.modifiers.new('b', 'BEVEL')
    b.width = 0.03
    b.segments = 4
    bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(radius=0.3, depth=0.12, vertices=64, location=(0, 0.02, 0.42))
    s = bpy.context.object
    s.data.materials.append(mat('bright', BRIGHT, rough=0.4))
    bpy.ops.object.shade_smooth()
    stage(cam_dist=7.2, tilt=40, turn=-24, target=(0, 0, 0.2), lens=60)
    render('envelope')


def people():
    reset()
    teal = mat('teal', TEAL, rough=0.42)
    white = mat('porcelain', PORCELAIN, rough=0.38, sss=0.15)
    bright = mat('bright', BRIGHT, rough=0.4)
    for i, (x, y, m, s) in enumerate([(-1.2, 0.5, teal, 0.85), (1.2, 0.5, teal, 0.85), (0, -0.2, bright, 1.0)]):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.42 * s, location=(x, y, 1.75 * s), segments=48, ring_count=24)
        h = bpy.context.object
        h.data.materials.append(white)
        bpy.ops.object.shade_smooth()
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.8 * s, location=(x, y, 0.55 * s), segments=48, ring_count=24)
        b = bpy.context.object
        b.scale = (1, 0.8, 0.9)
        b.data.materials.append(m)
        bpy.ops.object.shade_smooth()
    stage(cam_dist=9.5, tilt=66, turn=-10, target=(0, 0, 0.9), lens=60)
    render('people')




if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    if a[0] == 'paper':
        paper(a[1], os.path.abspath(a[2]), 3.1, 4.0, float(a[3]) if len(a) > 3 else -8)
    elif a[0] == 'phone':
        phone(a[1], os.path.abspath(a[2]))
    elif a[0] == 'stamp':
        stamp(*a[1:3])
    else:
        globals()[a[0]]()
