"""Renders the 3D chart illustrations of the IELTS lesson pilot (Blender as a Python module: pip install bpy).
   python3 tools/ielts3d/render.py <out dir> [name ...]   (names: base diff medal + the keys of charts.json)
   Heights are exact: a value v stands at v / max of the y axis, and the axis starts at zero.
   geo.json gets the screen position of every tick and data point, so labels are real text on the page."""
import bpy, json, math, os, sys
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as w2c
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1]; WANT = sys.argv[2:]
CH = json.load(open(os.path.join(HERE, 'charts.json')))
W, H = 1040, 736
AX, AY = 7.0, 4.4                             # length of the axes
CAM = (7.6, 6.2, 13.0); ZL = .54             # camera, and the plane of the gold line: every value is read in this plane
def behind(a, i, z): return CAM[i] + (a - CAM[i]) * (CAM[2] - z) / (CAM[2] - ZL)   # where a mark at depth z must stand to look level with the line

def mat(name, col, rough=.35, metal=0, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    return m
def lin(h): h = h.lstrip('#'); return tuple(((int(h[i:i+2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i+2], 16) > 10 else int(h[i:i+2], 16) / 255 / 12.92 for i in (0, 2, 4))

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 56; s.cycles.use_denoising = True; s.cycles.use_adaptive_sampling = True
    s.cycles.max_bounces = 6; s.render.resolution_x, s.render.resolution_y = W, H; s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - High Contrast'; s.view_settings.exposure = .7
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, .97, .92, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    def area(loc, rot, size, power, col=(1, 1, 1)):
        d = bpy.data.lights.new('a', 'AREA'); d.energy = power; d.size = size; d.color = col; o = bpy.data.objects.new('a', d); o.location = loc; s.collection.objects.link(o)
        o.rotation_euler = (Vector((3.5, 2, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    area((-3, 9, 9), None, 5, 900, (1, .96, .88)); area((12, 5, 8), None, 6, 380, (1, .95, .88)); area((3, -9, 7), None, 7, 110)
    return s
def camera(s, target=(3.3, 2.1), loc=CAM, lens=46.6):
    """Looks straight at the chart from the upper right with a shifted lens (as in product photography): the sides are
    visible, but level lines stay level and equal steps stay equal, so a stable line never looks as if it falls."""
    c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); s.collection.objects.link(o); o.location = loc
    f = lens / 36 / loc[2]; c.shift_x = (target[0] - loc[0]) * f; c.shift_y = (target[1] - loc[1]) * f; s.camera = o; return o
def box(s, x, y, z, sx, sy, sz, m, r=.1):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.scale = (sx, sy, sz); bpy.ops.object.transform_apply(scale=True)
    b = o.modifiers.new('b', 'BEVEL'); b.width = min(r, sx / 2.01, sy / 2.01, sz / 2.01); b.segments = 6; bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def tube(s, pts, r, m, z):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 8; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts): sp.points[i].co = (x, y, z, 1)
    o = bpy.data.objects.new('t', cu); o.data.materials.append(m); s.collection.objects.link(o)
def ball(x, y, z, r, m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=48, ring_count=24); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(m)
def slab(s, pts, z0, depth, m, bev=.05):
    cu = bpy.data.curves.new('s', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = depth / 2 - bev; cu.bevel_depth = bev; cu.bevel_resolution = 4; cu.offset = -bev
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
    for i, (x, y) in enumerate(pts): sp.points[i].co = (x, y, 0, 1)
    o = bpy.data.objects.new('s', cu); o.location.z = z0 + depth / 2; o.data.materials.append(m); s.collection.objects.link(o); return o
px = lambda i: .55 + i * (AX - 1.1) / 5
py = lambda v, mx: v / mx * AY * .92          # the top tick sits at 92% of the axis, so a peak has room above it

def stage(s):
    M = dict(cream=mat('cream', lin('#FAE9C6'), .46, 0, .3), rib=mat('rib', lin('#BFAE8A'), .5), navy=mat('navy', lin('#0B2545'), .28, 0, .8), gold=mat('gold', lin('#D9A92E'), .24, .95),
             deep=mat('deep', lin('#0D2A57'), .5, 0, .12), red=mat('rose', lin('#B4532A'), .35, 0, .6), white=mat('white', lin('#FFFDF7'), .3, 0, .6))
    box(s, 3.3, 2.1, -.28, 9.7, 6.6, .5, M['cream'], .24)
    for k in range(1, 5): box(s, AX / 2, behind(py(k, 4), 1, .03), .0, AX, .035, .06, M['rib'], .015)
    box(s, AX / 2, -.05, .26, AX + .1, .1, .58, M['navy'], .04); box(s, 0, AY / 2, .26, .12, AY + .1, .58, M['navy'], .05)
    for i in range(6): box(s, px(i), -.16, .47, .06, .2, .14, M['navy'], .02)
    for k in range(5): box(s, -.14, py(k, 4), .47, .2, .06, .14, M['navy'], .02)
    return M
def series(s, M, c):
    P = [(px(i), py(v, c['max'])) for i, v in enumerate(c['v'])]
    slab(s, [(P[0][0], .01)] + P + [(P[-1][0], .01)], .02, .5, M['deep'])
    tube(s, P, .1, M['gold'], ZL)
    for x, y in P: ball(x, y, ZL, .175, M['gold'])
    return P
def shot(s, name): s.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True); print('done', name, flush=True)
def scr(s, cam, x, y, z=.1): bpy.context.view_layer.update(); v = w2c(s, cam, Vector((x, y, z))); return [round(v.x * 100, 2), round((1 - v.y) * 100, 2)]

os.makedirs(OUT, exist_ok=True); names = WANT or ['base', 'diff', 'medal'] + list(CH)
s = reset(); cam = camera(s)
geo = {'x': [scr(s, cam, px(i), -.56, ZL) for i in range(6)], 'y': [scr(s, cam, -.36, py(k, 4), ZL) for k in range(5)], 'title': scr(s, cam, -1.28, AY + .5, ZL),
       'pts': {k: [scr(s, cam, px(i), py(v, c['max']), ZL) for i, v in enumerate(c['v'])] for k, c in CH.items()}}
json.dump(geo, open(os.path.join(OUT, 'geo.json'), 'w'))
for n in names:
    s = reset()
    if n == 'medal':
        cam = camera(s, (0, 0), (2.4, 2.0, 9.5), 50); M = dict(navy=mat('n', lin('#0B2545'), .25, 0, .9), gold=mat('g', lin('#D9A92E'), .22, .95), deep=mat('d', lin('#0E2A54'), .3, 0, .9), cream=mat('c', lin('#F3EAD8'), .4, 0, .5))
        def disc(r, z, h, m, bev=.08):
            bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=(0, 0, z), vertices=128); o = bpy.context.object; b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 6; bpy.ops.object.shade_smooth_by_angle(angle=.7); o.data.materials.append(m)
        disc(2.35, 0, .5, M['gold'], .16); disc(1.95, .26, .12, M['navy'], .04)
        for i, h in enumerate((.7, 1.15, 1.7)): box(s, -.85 + i * .72, -.95 + h / 2, .5, .5, h, .4, M['cream'], .09)
        tube(s, [(-1.15, -.1), (-.45, .35), (.1, .2), (1.05, 1.15)], .09, M['gold'], .82); ball(1.05, 1.15, .82, .19, M['gold'])
        shot(s, n); continue
    cam = camera(s); M = stage(s)
    if n == 'diff':
        c = CH['increase']; P = series(s, M, c); xr = px(5) + .42
        box(s, xr, (P[0][1] + P[-1][1]) / 2, ZL, .2, P[-1][1] - P[0][1], .2, M['red'], .06)
        for y in (P[0][1], P[-1][1]): box(s, xr, y, ZL, .5, .1, .2, M['red'], .04)
        for i in range(12): box(s, P[0][0] + .35 + i * (xr - P[0][0] - .4) / 12, P[0][1], ZL + .16, .24, .05, .05, M['white'], .02)
    elif n != 'base': series(s, M, CH[n])
    shot(s, n)
