"""Builds the LUN isotipo in 3D and renders it for the hero.

The logo's crescents are read straight from assets/lun-isotipo.svg, extruded and bevelled; the grey
disc becomes a cratered moon and the inner ribbon arcs over it. The camera stays put while the logo
turns on its vertical axis; main.js scrubs the frames with the pointer.

  blender -b -P scripts/blender/moon.py -- --preview            one still, assets/moon/preview.png
  blender -b -P scripts/blender/moon.py -- --frames             assets/moon/frame-00.webp ... (turntable)
  blender -b -P scripts/blender/moon.py -- --save               also writes assets/moon/moon.blend
"""
import math
import os
import re
import sys

import bmesh
import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SVG = os.path.join(ROOT, "assets", "lun-isotipo.svg")
OUT = os.path.join(ROOT, "assets", "moon")
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []

FRAMES = 41            # turntable frames
YAW = 38               # degrees each way
RES = 900              # square render, px

# ---------------------------------------------------------------- SVG paths
CX, CY, S = 77.0, 76.5, 72.0   # logo centre and scale: about two units wide


def to_xy(x, y):
    return Vector(((x - CX) / S, -(y - CY) / S, 0.0))


def parse_path(d):
    """Absolute and relative M, L, H, V, C, Z into a list of closed loops of segments."""
    tokens = re.findall(r"[MLHVCZmlhvcz]|-?\d*\.?\d+(?:e-?\d+)?", d)
    i, cmd = 0, None
    cur = Vector((0, 0)); start = Vector((0, 0))
    loops, segs = [], []

    def num():
        nonlocal i
        v = float(tokens[i]); i += 1
        return v

    while i < len(tokens):
        if re.match(r"[A-Za-z]", tokens[i]):
            cmd = tokens[i]; i += 1
        rel = cmd.islower()
        c = cmd.upper()
        base = cur if rel else Vector((0, 0))
        if c == "M":
            if segs:
                loops.append(segs); segs = []
            cur = base + Vector((num(), num())); start = cur.copy()
            cmd = "l" if rel else "L"
        elif c == "L":
            p = base + Vector((num(), num())); segs.append(("L", cur.copy(), p)); cur = p
        elif c == "H":
            p = Vector(((cur.x if rel else 0) + num(), cur.y)); segs.append(("L", cur.copy(), p)); cur = p
        elif c == "V":
            p = Vector((cur.x, (cur.y if rel else 0) + num())); segs.append(("L", cur.copy(), p)); cur = p
        elif c == "C":
            c1 = base + Vector((num(), num())); c2 = base + Vector((num(), num())); p = base + Vector((num(), num()))
            segs.append(("C", cur.copy(), c1, c2, p)); cur = p
        elif c == "Z":
            if (cur - start).length > 1e-3:
                segs.append(("L", cur.copy(), start.copy()))
            loops.append(segs); segs = []; cur = start.copy()
    if segs:
        loops.append(segs)
    return loops


def curve_from_loops(name, loops, extrude, bevel):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "2D"; cu.fill_mode = "BOTH"
    cu.resolution_u = 32
    cu.extrude = extrude; cu.bevel_depth = bevel; cu.bevel_resolution = 6
    for segs in loops:
        # Each segment ends at a point; the point before the first is the loop's start (= last end).
        sp = cu.splines.new("BEZIER"); sp.bezier_points.add(len(segs) - 1); sp.use_cyclic_u = True
        for k, seg in enumerate(segs):
            p0, p1 = seg[1], seg[-1]
            if seg[0] == "C":
                h_out, h_in = seg[2], seg[3]
            else:
                h_out, h_in = p0.lerp(p1, 1 / 3), p0.lerp(p1, 2 / 3)
            bp_end = sp.bezier_points[k]
            bp_start = sp.bezier_points[k - 1]   # wraps to the last for k = 0
            bp_end.co = to_xy(*p1); bp_end.handle_left = to_xy(*h_in)
            bp_start.handle_right = to_xy(*h_out)
            for bp in (bp_end, bp_start):
                bp.handle_left_type = bp.handle_right_type = "FREE"
    ob = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(ob)
    return ob


def to_mesh(ob, z_of):
    """Bake the curve to a mesh and move each vertex in depth by z_of(x, y)."""
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    # The flat caps are single n-gons: split them finely so they can bend without facets.
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method="BEAUTY", ngon_method="BEAUTY")
    for _ in range(9):
        long = [e for e in bm.edges if e.calc_length() > 0.035]
        if not long:
            break
        bmesh.ops.subdivide_edges(bm, edges=long, cuts=1, use_grid_fill=False)
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3], quad_method="BEAUTY", ngon_method="BEAUTY")
    for v in bm.verts:
        v.co.z += z_of(v.co.x, v.co.y)
    bm.to_mesh(me); bm.free()
    me.set_sharp_from_angle(angle=math.radians(40))
    for p in me.polygons:
        p.use_smooth = True
    out = bpy.data.objects.new(ob.name, me)
    bpy.context.collection.objects.link(out)
    bpy.data.objects.remove(ob)
    return out


# ---------------------------------------------------------------- materials
def principled(name, color, rough, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    for k, v in kw.items():
        b.inputs[k].default_value = v
    return m, b


def ceramic():
    m, b = principled("Ceramic", (0.80, 0.76, 0.68), 0.32,
                      **{"Coat Weight": 0.6, "Coat Roughness": 0.16, "Subsurface Weight": 0.12,
                         "Subsurface Radius": (0.4, 0.3, 0.2), "Subsurface Scale": 0.02})
    # Faint glaze variation so the surface does not read as flat CG.
    nt = m.node_tree
    noise = nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 18; noise.inputs["Detail"].default_value = 8
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.025; bump.inputs["Distance"].default_value = 0.01
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


def glass_sheet():
    """Vector 8 in the logo: a translucent veil that fades out to the left."""
    m = bpy.data.materials.new("Veil"); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    glass = nt.nodes.new("ShaderNodeBsdfPrincipled")
    glass.inputs["Base Color"].default_value = (0.75, 0.72, 0.67, 1)
    glass.inputs["Roughness"].default_value = 0.18
    glass.inputs["Coat Weight"].default_value = 1.0
    clear = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeMapRange")
    ramp.inputs["From Min"].default_value = -0.9; ramp.inputs["From Max"].default_value = 0.35
    ramp.inputs["To Max"].default_value = 0.32   # at most a third opaque, like the logo's 0.38
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["X"], ramp.inputs["Value"])
    nt.links.new(ramp.outputs["Result"], mix.inputs["Fac"])
    nt.links.new(clear.outputs[0], mix.inputs[1]); nt.links.new(glass.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs["Surface"])
    return m


def lunar():
    """Procedural moon: dark maria, highland grain and bowl-shaped craters at three sizes."""
    m = bpy.data.materials.new("Lunar"); m.use_nodes = True
    nt = m.node_tree; n = nt.nodes; L = nt.links
    b = n["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.96
    b.inputs["Specular IOR Level"].default_value = 0.15
    tc = n.new("ShaderNodeTexCoord")

    maria = n.new("ShaderNodeTexNoise"); maria.inputs["Scale"].default_value = 1.6; maria.inputs["Detail"].default_value = 4
    maria.inputs["Roughness"].default_value = 0.55
    L.new(tc.outputs["Object"], maria.inputs["Vector"])
    mramp = n.new("ShaderNodeValToRGB")
    mramp.color_ramp.elements[0].position = 0.5; mramp.color_ramp.elements[0].color = (0.09, 0.088, 0.085, 1)
    mramp.color_ramp.elements[1].position = 0.58; mramp.color_ramp.elements[1].color = (0.58, 0.56, 0.53, 1)
    L.new(maria.outputs["Fac"], mramp.inputs["Fac"])

    grain = n.new("ShaderNodeTexNoise"); grain.inputs["Scale"].default_value = 40; grain.inputs["Detail"].default_value = 12
    L.new(tc.outputs["Object"], grain.inputs["Vector"])
    tint = n.new("ShaderNodeMix"); tint.data_type = "RGBA"; tint.blend_type = "MULTIPLY"; tint.inputs["Factor"].default_value = 0.35
    L.new(mramp.outputs["Color"], tint.inputs["A"]); L.new(grain.outputs["Color"], tint.inputs["B"])

    height = None
    rays = None
    for scale, depth in ((3, 1.0), (7, 0.6), (18, 0.32)):
        vor = n.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = scale
        vor.inputs["Randomness"].default_value = 1.0
        L.new(tc.outputs["Object"], vor.inputs["Vector"])
        # Bowl with a raised rim: low inside a small radius, a ridge at the rim, flat outside.
        bowl = n.new("ShaderNodeFloatCurve")
        c = bowl.mapping.curves[0]
        c.points[0].location = (0.0, 0.0); c.points[1].location = (1.0, 0.5)
        for x, y in ((0.18, 0.12), (0.26, 0.62), (0.32, 0.5)):
            c.points.new(x, y)
        bowl.mapping.update()
        L.new(vor.outputs["Distance"], bowl.inputs["Value"])
        w = n.new("ShaderNodeMath"); w.operation = "MULTIPLY"; w.inputs[1].default_value = depth
        L.new(bowl.outputs["Value"], w.inputs[0])
        if height is None:
            height = w
        else:
            add = n.new("ShaderNodeMath"); add.operation = "ADD"
            L.new(height.outputs[0], add.inputs[0]); L.new(w.outputs[0], add.inputs[1]); height = add
        if scale == 7:
            rays = vor
    fine = n.new("ShaderNodeMath"); fine.operation = "MULTIPLY_ADD"; fine.inputs[1].default_value = 0.25
    L.new(grain.outputs["Fac"], fine.inputs[0]); L.new(height.outputs[0], fine.inputs[2])
    bump = n.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.8; bump.inputs["Distance"].default_value = 0.03
    L.new(fine.outputs[0], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])

    # Young craters are brighter than the ground around them.
    bright = n.new("ShaderNodeMapRange")
    bright.inputs["From Min"].default_value = 0.0; bright.inputs["From Max"].default_value = 0.22
    bright.inputs["To Min"].default_value = 0.35; bright.inputs["To Max"].default_value = 0.0
    L.new(rays.outputs["Distance"], bright.inputs["Value"])
    lift = n.new("ShaderNodeMix"); lift.data_type = "RGBA"; lift.blend_type = "SCREEN"
    lift.inputs["B"].default_value = (0.85, 0.83, 0.8, 1)
    L.new(bright.outputs["Result"], lift.inputs["Factor"]); L.new(tint.outputs["Result"], lift.inputs["A"])
    L.new(lift.outputs["Result"], b.inputs["Base Color"])
    return m


def emissive(color, strength):
    m = bpy.data.materials.new("Star"); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Emission Color"].default_value = (*color, 1)
    b.inputs["Emission Strength"].default_value = strength
    return m


# ---------------------------------------------------------------- scene
def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene

    svg = open(SVG, encoding="utf-8").read()
    paths = dict(re.findall(r'<path id="([^"]+)" d="([^"]+)"', svg))

    rig = bpy.data.objects.new("Logo", None); sc.collection.objects.link(rig)

    moon_c = to_xy(59.7932, 95.9406); moon_r = 28.4137 / S
    # The outer crescents curl gently away from the camera, like a shell around the moon;
    # the inner ribbon lifts over the moon where it crosses it.
    shell = lambda x, y: -0.22 * ((Vector((x, y, 0)) - moon_c).length / 1.1) ** 2
    ribbon = lambda x, y: shell(x, y) + 0.48 * math.exp(-(((Vector((x, y, 0)) - moon_c).length) / 0.5) ** 2)

    cer = ceramic()
    parts = [
        ("Vector 6", 0.07, 0.022, shell, cer),
        ("Vector 4", 0.07, 0.022, shell, cer),
        ("Vector 7", 0.06, 0.02, ribbon, cer),
        ("Vector 8", 0.012, 0.004, lambda x, y: shell(x, y) - 0.2, glass_sheet()),
    ]
    for name, ext, bev, z_of, mat in parts:
        ob = to_mesh(curve_from_loops(name, parse_path(paths[name]), ext, bev), z_of)
        ob.data.materials.append(mat); ob.parent = rig

    bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=moon_r, location=moon_c)
    moon = bpy.context.object; moon.name = "Moon"; moon.data.materials.append(lunar()); moon.parent = rig
    moon.rotation_euler = (0.4, 0.9, 0.2)
    for p in moon.data.polygons:
        p.use_smooth = True

    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=5.25 / S, location=to_xy(136.696, 6.06677))
    star = bpy.context.object; star.name = "Star"; star.data.materials.append(emissive((1.0, 0.86, 0.7), 6)); star.parent = rig
    for p in star.data.polygons:
        p.use_smooth = True

    # Camera: long lens, a little above, looking slightly down.
    cam_data = bpy.data.cameras.new("Cam"); cam_data.lens = 85
    cam = bpy.data.objects.new("Cam", cam_data); sc.collection.objects.link(cam)
    cam.location = (0, 0.9, 7.4)
    cam.rotation_euler = (math.radians(-7), 0, 0)
    sc.camera = cam

    def area(name, loc, power, color, size):
        d = bpy.data.lights.new(name, "AREA"); d.energy = power; d.color = color; d.size = size; d.shape = "DISK"
        o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.location = loc
        o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        return o

    area("Key", (-4.5, 3.5, 5.0), 1500, (1.0, 0.96, 0.9), 4.5)        # sunlight from the upper left
    area("Rim", (4.0, 1.0, -3.5), 900, (1.0, 0.45, 0.3), 2.0)          # brand orange from behind
    area("Fill", (4.5, -2.5, 4.0), 160, (0.7, 0.8, 1.0), 4.0)          # cool night fill

    world = bpy.data.worlds.new("Night"); sc.world = world; world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.012, 0.016, 0.026, 1); bg.inputs["Strength"].default_value = 1.0

    r = sc.render
    r.engine = "CYCLES"
    r.resolution_x = r.resolution_y = RES
    r.film_transparent = True
    sc.cycles.film_transparent_glass = True
    sc.cycles.samples = 160
    sc.cycles.use_denoising = True
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for kind in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
            try:
                prefs.compute_device_type = kind
                prefs.get_devices()
                if any(d.type == kind for d in prefs.devices):
                    for d in prefs.devices:
                        d.use = d.type == kind
                    sc.cycles.device = "GPU"
                    print("Cycles on", kind)
                    break
            except TypeError:
                continue
    except Exception as e:  # CPU is fine, only slower
        print("GPU setup skipped:", e)

    return sc, rig


def main():
    sc, rig = build()
    os.makedirs(OUT, exist_ok=True)
    if "--save" in ARGS:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "moon.blend"))
    if "--preview" in ARGS:
        rig.rotation_euler = (0, math.radians(-14), 0)
        sc.render.image_settings.file_format = "PNG"
        sc.render.filepath = os.path.join(OUT, "preview.png")
        bpy.ops.render.render(write_still=True)
    if "--frames" in ARGS:
        sc.render.image_settings.file_format = "WEBP"
        sc.render.image_settings.color_mode = "RGBA"
        sc.render.image_settings.quality = 84
        for f in range(FRAMES):
            yaw = -YAW + 2 * YAW * f / (FRAMES - 1)
            rig.rotation_euler = (0, math.radians(yaw), 0)
            sc.render.filepath = os.path.join(OUT, f"frame-{f:02d}.webp")
            bpy.ops.render.render(write_still=True)
            print(f"frame {f + 1}/{FRAMES}")


if __name__ == "__main__":  # intro.py imports build() without rendering the turntable
    main()
