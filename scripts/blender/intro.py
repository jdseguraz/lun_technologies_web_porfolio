"""Intro animation for the site: the LUN isotipo assembles itself in 3D.

The star sparks in the dark, the moon rolls in from deep space, the shell crescents and the ribbon whip in
spinning and slam home together; a white-orange flash, two shock rings and a camera punch mark the impact,
then the camera settles.
The last frames are exactly the hero moon (assets/moon/frame-20.webp): same scene, same camera, a wider
16:9 film whose centre square is the hero render, so the page can swap the video for the hero image.

  blender -b -P scripts/blender/intro.py -- --test   # five low-res stills in the scratch folder
  blender -b -P scripts/blender/intro.py -- --frames # RGBA PNG frames in OUT (then scripts/blender/intro.sh)

Scene and materials come from moon.py.
"""
import importlib.util
import math
import os
import random
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("moon_scene", os.path.join(HERE, "moon.py"))
moon = importlib.util.module_from_spec(spec)
spec.loader.exec_module(moon)

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = next((a.split("=", 1)[1] for a in ARGS if a.startswith("--out=")), os.path.join(moon.ROOT, "build", "intro"))
FPS = 30
END = 90           # 3.0 s; the last HOLD frames are the still hero pose
HOLD = 6
W, H = 1600, 900   # the centre 900x900 is the hero render (moon.RES)


# ---------------------------------------------------------------- easing
def clamp01(t):
    return max(0.0, min(1.0, t))


def phase(f, a, b):
    return clamp01((f - a) / (b - a))


def out_expo(t):
    return 1.0 if t >= 1 else 1 - 2 ** (-10 * t)


def out_back(t, k=1.4):
    t -= 1
    return 1 + (k + 1) * t ** 3 + k * t ** 2


def in_slam(t):
    """Fast from the start and still fast at the end: no easing into place, so the landing hits."""
    return t ** 1.6


def in_out(t):
    return t * t * (3 - 2 * t)


def lerp(a, b, t):
    return a + (b - a) * t


# ---------------------------------------------------------------- scene
def recentre(ob):
    """Put the object's origin at its own centre, so it spins around itself while flying in."""
    me = ob.data
    c = sum((v.co for v in me.vertices), Vector()) / len(me.vertices)
    for v in me.vertices:
        v.co -= c
    ob.location += c
    return ob.location.copy()


def setup():
    sc, rig = moon.build()
    # to_mesh() names each mesh after its curve while the curve still exists, so it may carry a ".001" suffix.
    obs = {o.name.split(".")[0]: o for o in rig.children}
    rest = {}
    for name in ("Vector 6", "Vector 4", "Vector 7", "Vector 8"):
        rest[name] = (recentre(obs[name]), obs[name].rotation_euler.copy())
    for name in ("Moon", "Star"):
        rest[name] = (obs[name].location.copy(), obs[name].rotation_euler.copy())

    cam = sc.camera
    # Same pixels per millimetre as the square hero render, on a wider film.
    cam.data.sensor_fit = "HORIZONTAL"
    cam.data.sensor_width = 36 * W / moon.RES
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = 1, END
    sc.render.use_motion_blur = True
    sc.render.motion_blur_shutter = 0.6
    sc.cycles.samples = 96

    # Impact effects: two shock rings and a light burst from the moon. All of them are gone by the last frame.
    centre = rest["Moon"][0]
    rings = []
    for name, minor, color in (("Shock", 0.035, (1.0, 0.36, 0.2)), ("Shock2", 0.015, (1.0, 0.9, 0.8))):
        bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=minor, major_segments=128, minor_segments=12, location=centre)
        ring = bpy.context.object; ring.name = name; ring.parent = rig
        mat = moon.emissive(color, 0); ring.data.materials.append(mat)
        rings.append((ring, mat.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]))
    burst_d = bpy.data.lights.new("Burst", "POINT"); burst_d.energy = 0; burst_d.color = (1.0, 0.7, 0.5); burst_d.shadow_soft_size = 0.3
    burst = bpy.data.objects.new("Burst", burst_d); sc.collection.objects.link(burst)
    burst.parent = rig; burst.location = centre + Vector((0, 0, 0.6))

    lights = {o.name: o for o in sc.objects if o.type == "LIGHT" and o.name != "Burst"}
    star_mat = obs["Star"].active_material.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    return sc, rig, obs, rest, cam, lights, star_mat, rings, burst


def animate(sc, rig, obs, rest, cam, lights, star_mat, rings, burst):
    random.seed(7)
    cam_rest = cam.location.copy()
    cam_rot = cam.rotation_euler.copy()
    energy = {n: l.data.energy for n, l in lights.items()}

    # name: (start offset, start rotation offset (rad), fly from, land on)
    flights = {
        "Moon":     (Vector((0.6, -0.4, -18.0)), Vector((3.0, -3.6, 1.8)), 3, 34),
        "Vector 6": (Vector((-7.5, 1.8, 3.0)), Vector((1.0, 1.8, 4.2)), 25, 48),
        "Vector 4": (Vector((7.8, -2.0, 2.6)), Vector((-0.8, -1.6, -4.4)), 26, 48),
        "Vector 7": (Vector((0.4, 6.5, 3.8)), Vector((2.8, 0.5, 1.2)), 28, 48),
    }
    IMPACT = 48   # everything locks together on the same frame

    for f in range(1, END + 1):
        for name, (d_loc, d_rot, a, b) in flights.items():
            ob = obs[name]
            loc0, rot0 = rest[name]
            # The moon glides in and settles; the other pieces accelerate and slam home on the impact frame.
            t = out_expo(phase(f, a, b)) if name == "Moon" else in_slam(phase(f, a, b))
            ob.location = loc0 + d_loc * (1 - t)
            ob.rotation_euler = (rot0.x + d_rot.x * (1 - t), rot0.y + d_rot.y * (1 - t), rot0.z + d_rot.z * (1 - t))
            ob.scale = (1, 1, 1) if f >= a else (0, 0, 0)
            ob.keyframe_insert("location", frame=f)
            ob.keyframe_insert("rotation_euler", frame=f)
            ob.keyframe_insert("scale", frame=f)

        # The glass veil grows over the moon after the impact.
        veil = obs["Vector 8"]
        s = out_back(phase(f, IMPACT, IMPACT + 10))
        veil.scale = (s, s, s) if f > IMPACT else (0, 0, 0)
        veil.keyframe_insert("scale", frame=f)

        # Star: a spark first, a flare on impact, then its resting glow.
        spark = math.exp(-((f - 6) / 5) ** 2) * 60
        flare = math.exp(-((f - IMPACT - 1) / 3) ** 2) * 160
        star_mat.default_value = 6 * phase(f, 1, 8) + spark + flare
        star_mat.keyframe_insert("default_value", frame=f)
        s = max(0.35, out_back(phase(f, 1, 10), 2.2))
        obs["Star"].scale = (s, s, s)
        obs["Star"].keyframe_insert("scale", frame=f)

        # Lights come up from black; the orange rim and the key flash on impact.
        up = in_out(phase(f, 1, 30))
        hit = math.exp(-((f - IMPACT - 1) / 3) ** 2)
        for n, l in lights.items():
            boost = {"Rim": 40.0, "Key": 5.0, "Fill": 3.0}.get(n, 0.0)
            l.data.energy = energy[n] * (lerp(0.08, 1, up) + boost * hit)
            l.data.keyframe_insert("energy", frame=f)
        burst.data.energy = 9000 * math.exp(-((f - IMPACT) / 2.5) ** 2) if f >= IMPACT - 2 else 0
        burst.data.keyframe_insert("energy", frame=f)

        # Shock rings race out from the moon and burn out.
        for i, (ring, glow) in enumerate(rings):
            t = phase(f, IMPACT + i * 2, IMPACT + i * 2 + 16)
            r = 0.3 + out_expo(t) * (7 + i * 3)
            ring.scale = (r, r, r) if 0 < t < 1 else (0, 0, 0)
            ring.keyframe_insert("scale", frame=f)
            glow.default_value = 60 * (1 - t) ** 2 if 0 < t < 1 else 0
            glow.keyframe_insert("default_value", frame=f)

        # Logo turns to face us; the camera starts close and low, pulls back, and kicks on impact.
        t = in_out(phase(f, 1, END - HOLD))
        rig.rotation_euler = (0, math.radians(lerp(-34, 0, t)), math.radians(lerp(8, 0, t)))
        rig.keyframe_insert("rotation_euler", frame=f)
        kick = math.exp(-(f - IMPACT) / 3.5) if f >= IMPACT else 0
        jitter = Vector((random.uniform(-1, 1), random.uniform(-1, 1), 0)) * 0.16 * kick
        punch = -0.9 * kick  # the camera is shoved forward by the blow, then springs back
        cam.location = cam_rest + Vector((lerp(0.5, 0, t), lerp(-0.6, 0, t), lerp(-2.6, 0, t) + punch)) + jitter
        cam.rotation_euler = (cam_rot.x + math.radians(lerp(6, 0, t)), cam_rot.y, cam_rot.z)
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)

    # Every frame is keyed: no interpolation in between, so the custom easing is exact.
    for a in bpy.data.actions:
        for layer in getattr(a, "layers", []):
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for fc in bag.fcurves:
                        for k in fc.keyframe_points:
                            k.interpolation = "LINEAR"


def main():
    sc, *rest_ = setup()
    animate(sc, *rest_)
    os.makedirs(OUT, exist_ok=True)
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    if "--test" in ARGS:
        sc.render.resolution_percentage = 30
        sc.cycles.samples = 24
        for f in (36, 40, 44, 47):
            sc.frame_set(f)
            sc.render.filepath = os.path.join(OUT, f"test-{f:03d}.png")
            bpy.ops.render.render(write_still=True)
    if "--frames" in ARGS:
        sc.render.filepath = os.path.join(OUT, "f-")
        bpy.ops.render.render(animation=True)


main()
