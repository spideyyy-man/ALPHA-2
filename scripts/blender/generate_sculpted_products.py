r"""
ALPHA 2.0 — Sculptural High-End Audio Industrial Design Pipeline (Blender 5.3)
Refines the 3D structural geometry of all 8 ALPHA instruments inspired by
Bang & Olufsen (Beolab 28, Beosound Theatre, Beosound A5, Beolab 19/50),
Devialet (Dione ORB, Phantom), KEF (LS60), and Dieter Rams industrial design.

Preserves exact resting base (Z = 0 -> glTF Y = 0), outer bounding proportions,
and PBR material slot conventions (`chassis`, `walnut`/`lamella`, `baffle`/`fabric`,
`brass`/`trim`, `cone`, `surround`, `copper`/`plug`, `led`/`slit`, `pin`).
"""

import bpy
import bmesh
import math
import os

MODELS_DIR = r"D:\spideyy\Software Development\ALPHA-2\public\models"
ROOM_MODELS_DIR = r"D:\spideyy\Software Development\ALPHA-2\public\models\room"
os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(ROOM_MODELS_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, base_color, metallic=0.0, roughness=0.45, clearcoat=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = clearcoat
    if emission is not None and emission_strength > 0 and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def set_smooth(obj):
    if obj.type != 'MESH':
        return
    mesh = obj.data
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()


def box_uv(obj, scale_uv=1.4):
    if obj.type != 'MESH':
        return
    mesh = obj.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    uv_layer = mesh.uv_layers.active.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for loop_idx in poly.loop_indices:
            co = verts[mesh.loops[loop_idx].vertex_index].co
            if ny >= nx and ny >= nz:
                u, v = co.x * scale_uv, co.z * scale_uv
            elif nx >= ny and nx >= nz:
                u, v = co.y * scale_uv, co.z * scale_uv
            else:
                u, v = co.x * scale_uv, co.y * scale_uv
            uv_layer[loop_idx].uv = (u, v)


def add_beveled_box(name, size, location=(0, 0, 0), rotation=(0, 0, 0), bevel_width=0.03, segments=4, mat=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel_width > 0:
        bev = obj.modifiers.new(name="Bevel", type='BEVEL')
        bev.width = bevel_width
        bev.segments = segments
        bev.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier="Bevel")
    set_smooth(obj)
    box_uv(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def add_cylinder(name, radius, depth, vertices=56, location=(0, 0, 0), rotation=(0, 0, 0), bevel=0.0, mat=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    if bevel > 0:
        bev = obj.modifiers.new(name="Bevel", type='BEVEL')
        bev.width = bevel
        bev.segments = 3
        bev.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier="Bevel")
    set_smooth(obj)
    box_uv(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def add_lathe_profile(name, profile_rz, segments=64, location=(0, 0, 0), rotation=(0, 0, 0), mat=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings = []
    for r, z in profile_rz:
        ring = []
        for s in range(segments):
            ang = (s / segments) * math.tau
            v = bm.verts.new((r * math.cos(ang), r * math.sin(ang), z))
            ring.append(v)
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0 = rings[i]
        r1 = rings[i + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            try:
                bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            except ValueError:
                pass

    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0004)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = rotation
    set_smooth(obj)
    box_uv(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def add_sculpted_superellipse_hull(
    name, rx, ry, rz, location=(0, 0, 0), power_xy=4.8, power_z=6.5,
    taper_rear=0.0, top_crown=0.0, segs_u=64, segs_v=28, mat=None
):
    """Creates a closed, manifold industrial-design enclosure without high-valence pole spikes."""
    bm = bmesh.new()
    grid = []
    for iv in range(segs_v + 1):
        # Clamp phi slightly inside (-pi/2, +pi/2) so top & bottom rings are clean quad-friendly caps
        u_v = 0.006 + 0.988 * (iv / segs_v)
        phi = -0.5 * math.pi + u_v * math.pi
        sp, cp = math.sin(phi), math.cos(phi)
        if iv == 0:
            z = -rz
        elif iv == segs_v:
            z = rz
        else:
            z = rz * math.copysign(abs(sp) ** (2.0 / power_z), sp)
        rad_xy = max(0.02, abs(cp) ** (2.0 / power_z))
        row = []
        for iu in range(segs_u):
            theta = (iu / segs_u) * math.tau
            ct, st = math.cos(theta), math.sin(theta)
            x = rx * rad_xy * math.copysign(abs(ct) ** (2.0 / power_xy), ct)
            y = ry * rad_xy * math.copysign(abs(st) ** (2.0 / power_xy), st)
            if taper_rear != 0.0 and y > 0:
                x *= (1.0 - taper_rear * (y / max(0.01, ry)))
            row.append(bm.verts.new((location[0] + x, location[1] + y, location[2] + z)))
        grid.append(row)

    for iv in range(segs_v):
        for iu in range(segs_u):
            nu = (iu + 1) % segs_u
            bm.faces.new((grid[iv][iu], grid[iv][nu], grid[iv + 1][nu], grid[iv + 1][iu]))

    # Clean flat bottom & top manifold end caps
    bm.faces.new(list(reversed(grid[0])))
    bm.faces.new(grid[segs_v])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    set_smooth(obj)
    box_uv(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def cut_cylinder_pocket(targets, radius, depth, location, rotation=(math.pi / 2, 0, 0), vertices=56):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation)
    cutter = bpy.context.active_object
    cutter.name = "_pocket_cutter"
    for target in targets:
        bpy.context.view_layer.objects.active = target
        mod = target.modifiers.new(name="PocketBool", type='BOOLEAN')
        mod.operation = 'DIFFERENCE'
        mod.solver = 'EXACT'
        mod.object = cutter
        bpy.ops.object.modifier_apply(modifier=mod.name)
        set_smooth(target)
        box_uv(target)
    bpy.data.objects.remove(cutter, do_unlink=True)


def build_precision_driver(
    prefix, center_loc, radius_outer, depth_cone, m_trim, m_surround, m_cone, m_plug,
    is_tweeter=False, rotation=(math.pi / 2, 0, 0)
):
    """Builds a sculpted multi-part transducer (outer CNC bezel, half-roll surround, concave cone/waveguide, phase plug/dome & radial vanes)."""
    cx, cy, cz = center_loc
    # Outer precision chamfered trim ring
    add_lathe_profile(
        f"{prefix}_trim_outer",
        [
            (radius_outer + 0.024, -0.012),
            (radius_outer + 0.024, 0.008),
            (radius_outer + 0.006, 0.016),
            (radius_outer - 0.004, 0.006),
            (radius_outer - 0.004, -0.016),
        ],
        segments=64,
        location=(cx, cy, cz),
        rotation=rotation,
        mat=m_trim,
    )

    if is_tweeter:
        # Deep sculpted acoustic waveguide horn + radial dispersion vanes + suspended dome
        add_lathe_profile(
            f"{prefix}_waveguide_cone",
            [
                (radius_outer, 0.004),
                (radius_outer * 0.84, -depth_cone * 0.25),
                (radius_outer * 0.62, -depth_cone * 0.62),
                (radius_outer * 0.38, -depth_cone * 0.90),
                (radius_outer * 0.28, -depth_cone),
            ],
            segments=64,
            location=(cx, cy, cz),
            rotation=rotation,
            mat=m_cone,
        )
        # 4 ultra-fine radial acoustic dispersion vanes across the tweeter throat
        for i in range(4):
            ang = (i / 4) * math.pi
            vane = add_beveled_box(
                f"{prefix}_vane_{i}",
                (radius_outer * 1.56, 0.008, 0.010),
                location=(cx, cy + depth_cone * 0.35, cz),
                rotation=(0, ang, 0),
                bevel_width=0.002,
                segments=2,
                mat=m_trim,
            )
        add_lathe_profile(
            f"{prefix}_throat_ring",
            [(radius_outer * 0.34, 0.005), (radius_outer * 0.29, 0.005), (radius_outer * 0.29, -0.006)],
            segments=48,
            location=(cx, cy + depth_cone * 0.86, cz),
            rotation=rotation,
            mat=m_trim,
        )
        bpy.ops.mesh.primitive_uv_sphere_add(
            segments=36, ring_count=18, radius=radius_outer * 0.29,
            location=(cx, cy + depth_cone * 0.88, cz)
        )
        dome = bpy.context.active_object
        dome.name = f"{prefix}_tweeter_dome"
        dome.scale = (1.0, 0.72, 1.0)
        bpy.ops.object.transform_apply(scale=True)
        set_smooth(dome)
        box_uv(dome)
        dome.data.materials.append(m_plug)
    else:
        # High-excursion half-roll elastomer surround + parabolic cone + tension ring + billet phase plug
        r_in = radius_outer * 0.77
        add_lathe_profile(
            f"{prefix}_surround",
            [
                (radius_outer, 0.0),
                (radius_outer * 0.95, 0.032),
                (radius_outer * 0.86, 0.038),
                (radius_outer * 0.80, 0.018),
                (r_in, -0.006),
            ],
            segments=64,
            location=(cx, cy, cz),
            rotation=rotation,
            mat=m_surround,
        )
        add_lathe_profile(
            f"{prefix}_cone",
            [
                (r_in + 0.006, -0.004),
                (r_in * 0.78, -depth_cone * 0.36),
                (r_in * 0.52, -depth_cone * 0.74),
                (r_in * 0.28, -depth_cone),
            ],
            segments=64,
            location=(cx, cy, cz),
            rotation=rotation,
            mat=m_cone,
        )
        # Precision concentric tension rib
        add_lathe_profile(
            f"{prefix}_rib_trim",
            [(r_in * 0.64, 0.005), (r_in * 0.61, 0.005), (r_in * 0.61, -0.004)],
            segments=56,
            location=(cx, cy + depth_cone * 0.48, cz),
            rotation=rotation,
            mat=m_trim,
        )
        add_cylinder(
            f"{prefix}_phase_plug",
            radius_outer * 0.18,
            depth_cone * 0.92,
            vertices=40,
            location=(cx, cy + depth_cone * 0.54, cz),
            rotation=rotation,
            bevel=radius_outer * 0.055,
            mat=m_plug,
        )


def export_glb(filepath):
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_cameras=False,
        export_lights=False,
    )
    kb = os.path.getsize(filepath) // 1024
    tris = sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH')
    print(f"Exported {os.path.basename(filepath)} ({kb} KB, {tris} faces)")


# ==============================================================================
# 1. ALPHA MONOLITH 01 — Sculpted Tapered Billet Monolith w/ Side Lamella Vents
# ==============================================================================
def build_monolith_01():
    clear_scene()
    m_chassis = make_mat("alpha_chassis", (0.14, 0.22, 0.42), metallic=0.86, roughness=0.30, clearcoat=0.18)
    m_secondary = make_mat("alpha_walnut_secondary", (0.22, 0.17, 0.13), metallic=0.25, roughness=0.42)
    m_baffle = make_mat("alpha_baffle", (0.08, 0.08, 0.09), metallic=0.55, roughness=0.42)
    m_trim = make_mat("alpha_brass", (0.78, 0.72, 0.62), metallic=0.92, roughness=0.24)
    m_surround = make_mat("alpha_surround", (0.05, 0.05, 0.055), metallic=0.05, roughness=0.72)
    m_cone = make_mat("alpha_cone", (0.14, 0.145, 0.16), metallic=0.38, roughness=0.38)
    m_plug = make_mat("alpha_copper", (0.82, 0.76, 0.66), metallic=0.94, roughness=0.20)
    m_led = make_mat("alpha_led", (0.95, 0.85, 0.68), emission=(0.95, 0.82, 0.60), emission_strength=1.2)

    # Floating Dual-Tier CNC Isolation Plinth + Shadow Neck (Z = 0..0.11)
    add_beveled_box("isolation_plinth_foot", (1.42, 0.78, 0.045), location=(0, 0.02, 0.0225), bevel_width=0.014, segments=3, mat=m_baffle)
    add_beveled_box("isolation_plinth_trim", (1.46, 0.80, 0.016), location=(0, 0.02, 0.052), bevel_width=0.004, segments=2, mat=m_trim)
    add_beveled_box("isolation_neck", (1.16, 0.62, 0.048), location=(0, 0.02, 0.082), bevel_width=0.01, segments=2, mat=m_baffle)

    # Sculpted Boat-Tail Aerodynamic Billet Enclosure (1.62 W x 0.90 D x 2.08 H, Z = 0.10..2.18)
    chassis = add_sculpted_superellipse_hull(
        "chassis_body", rx=0.81, ry=0.45, rz=1.04, location=(0, 0.02, 1.14),
        power_xy=5.2, power_z=8.5, taper_rear=0.05, top_crown=0.0, mat=m_chassis
    )
    # Recessed Precision Front Acoustic Baffle + Outer Machined Bezel Frame
    baffle = add_beveled_box("front_baffle", (1.38, 0.08, 1.90), location=(0, -0.415, 1.14), bevel_width=0.06, segments=4, mat=m_baffle)

    # Cut clean cylindrical driver pockets into chassis & baffle
    cut_cylinder_pocket([chassis, baffle], radius=0.315, depth=0.36, location=(0, -0.43, 1.66), vertices=64)
    cut_cylinder_pocket([chassis, baffle], radius=0.475, depth=0.40, location=(0, -0.43, 0.82), vertices=64)
    add_cylinder("tw_back_cap", 0.318, 0.02, location=(0, -0.27, 1.66), rotation=(math.pi / 2, 0, 0), mat=m_baffle)
    add_cylinder("wf_back_cap", 0.478, 0.02, location=(0, -0.25, 0.82), rotation=(math.pi / 2, 0, 0), mat=m_baffle)

    # Perimeter Machined Chamfered Architectural Bezel Rails
    add_beveled_box("bezel_top_trim", (1.36, 0.024, 0.018), location=(0, -0.455, 2.095), bevel_width=0.005, segments=2, mat=m_trim)
    add_beveled_box("bezel_bot_trim", (1.36, 0.024, 0.018), location=(0, -0.455, 0.185), bevel_width=0.005, segments=2, mat=m_trim)
    for sx in (-0.685, 0.685):
        add_beveled_box(f"bezel_side_trim_{sx}", (0.018, 0.024, 1.92), location=(sx, -0.455, 1.14), bevel_width=0.005, segments=2, mat=m_trim)

    # Precision Upper Waveguide Tweeter + Lower 7-inch High-Excursion Driver
    build_precision_driver("mono_tw", (0, -0.452, 1.66), 0.315, 0.135, m_trim, m_surround, m_cone, m_plug, is_tweeter=True)
    build_precision_driver("mono_wf", (0, -0.452, 0.82), 0.475, 0.165, m_trim, m_surround, m_cone, m_plug, is_tweeter=False)

    # Micro-Horizon Optical Calibration Bar between Tweeter & Woofer
    add_beveled_box("status_slit", (0.46, 0.012, 0.012), location=(0, -0.458, 1.315), bevel_width=0.003, segments=2, mat=m_led)

    # Top Recessed CNC Rotary Crown Dial (flush on upper billet deck!)
    add_lathe_profile(
        "top_crown_well",
        [(0.16, 0.006), (0.14, 0.006), (0.14, -0.012), (0.0, -0.012)],
        segments=48, location=(0, -0.14, 2.192), mat=m_baffle
    )
    add_cylinder("top_rotary_dial", 0.115, 0.026, vertices=48, location=(0, -0.14, 2.198), bevel=0.006, mat=m_trim)

    # Side Force-Cancelling Acoustic Chambers w/ Sculpted Architectural Lamella Fins (seated flush!)
    for sx in (-1, 1):
        add_cylinder(
            f"side_rad_well_{sx}", 0.25, 0.04, vertices=48,
            location=(sx * 0.785, -0.02, 1.04), rotation=(0, sx * math.pi / 2, 0), bevel=0.006, mat=m_surround
        )
        add_lathe_profile(
            f"side_rad_ring_{sx}",
            [(0.272, 0.008), (0.25, 0.008), (0.25, -0.012)],
            segments=48, location=(sx * 0.798, -0.02, 1.04), rotation=(0, sx * math.pi / 2, 0), mat=m_trim
        )
        for li in range(-3, 4):
            ly = -0.02 + li * 0.062
            max_h = 2.0 * math.sqrt(max(0.02, 0.242 ** 2 - (li * 0.062) ** 2))
            add_beveled_box(
                f"side_lamella_{sx}_{li}",
                (0.024, 0.016, max_h),
                location=(sx * 0.802, ly, 1.04),
                bevel_width=0.004, segments=2, mat=m_secondary
            )

    # Rear Extruded CNC Cooling Fins & Recessed I/O Bay
    for i in range(9):
        fx = -0.44 + i * 0.11
        add_beveled_box(f"rear_fin_{i}", (0.018, 0.045, 1.16), location=(fx, 0.45, 1.24), bevel_width=0.004, segments=2, mat=m_chassis)

    export_glb(os.path.join(MODELS_DIR, "monolith_01.glb"))


# ==============================================================================
# 2. ALPHA REFERENCE DUO — Curved Acoustic Lamella Cheek Studio Monitor
# ==============================================================================
def build_reference_duo():
    clear_scene()
    m_chassis = make_mat("duo_chassis", (0.16, 0.15, 0.15), metallic=0.84, roughness=0.30, clearcoat=0.16)
    m_cheek = make_mat("duo_walnut", (0.28, 0.19, 0.13), metallic=0.10, roughness=0.40)
    m_baffle = make_mat("duo_baffle", (0.08, 0.08, 0.09), metallic=0.50, roughness=0.44)
    m_trim = make_mat("duo_brass", (0.80, 0.74, 0.64), metallic=0.92, roughness=0.22)
    m_surround = make_mat("duo_surround", (0.05, 0.05, 0.055), metallic=0.05, roughness=0.72)
    m_cone = make_mat("duo_cone", (0.15, 0.155, 0.17), metallic=0.38, roughness=0.36)
    m_plug = make_mat("duo_copper", (0.84, 0.78, 0.68), metallic=0.94, roughness=0.20)

    # Floating Architectural Stand Base + Angled Neck Strut (Z = 0..0.11)
    add_beveled_box("duo_base_plate", (0.92, 0.66, 0.038), location=(0, 0.02, 0.019), bevel_width=0.012, segments=3, mat=m_trim)
    add_cylinder("duo_stand_neck", 0.13, 0.08, vertices=40, location=(0, 0.04, 0.075), mat=m_baffle)

    # Tapered Boat-Tail Acoustic Core (0.94 W x 0.70 D x 1.32 H, Z = 0.11..1.43)
    duo_body = add_sculpted_superellipse_hull(
        "duo_body", rx=0.47, ry=0.35, rz=0.66, location=(0, 0.02, 0.77),
        power_xy=5.0, power_z=8.0, taper_rear=0.20, mat=m_chassis
    )
    duo_baffle = add_beveled_box("duo_front_baffle", (0.82, 0.06, 1.22), location=(0, -0.325, 0.77), bevel_width=0.04, segments=3, mat=m_baffle)

    cut_cylinder_pocket([duo_body, duo_baffle], radius=0.215, depth=0.28, location=(0, -0.34, 1.10), vertices=56)
    cut_cylinder_pocket([duo_body, duo_baffle], radius=0.325, depth=0.30, location=(0, -0.34, 0.52), vertices=56)
    add_cylinder("duo_tw_back", 0.218, 0.02, location=(0, -0.21, 1.10), rotation=(math.pi / 2, 0, 0), mat=m_baffle)
    add_cylinder("duo_wf_back", 0.328, 0.02, location=(0, -0.20, 0.52), rotation=(math.pi / 2, 0, 0), mat=m_baffle)

    # Sculptural Fluted / Lamella Architectural Side Cheeks (Beolab-inspired vertical slats!)
    for sx in (-1, 1):
        # Backing cheek shell
        add_beveled_box(f"duo_cheek_backing_{sx}", (0.028, 0.58, 1.24), location=(sx * 0.465, 0.01, 0.77), bevel_width=0.008, segments=2, mat=m_cheek)
        # 8 Vertical Sculpted Acoustic Rib Lamellas along each side cheek
        for li in range(8):
            ly = -0.24 + li * 0.072
            h_rib = 1.22 - abs(li - 3.5) * 0.018
            add_beveled_box(
                f"duo_cheek_lamella_{sx}_{li}",
                (0.026, 0.032, h_rib),
                location=(sx * 0.488, ly, 0.77),
                bevel_width=0.007, segments=3, mat=m_cheek
            )

    # Milled Horizontal Datum Bar & Drivers
    add_beveled_box("duo_datum_trim", (0.74, 0.018, 0.014), location=(0, -0.358, 0.865), bevel_width=0.003, segments=2, mat=m_trim)
    build_precision_driver("duo_tw", (0, -0.352, 1.10), 0.215, 0.095, m_trim, m_surround, m_cone, m_plug, is_tweeter=True)
    build_precision_driver("duo_wf", (0, -0.352, 0.52), 0.325, 0.120, m_trim, m_surround, m_cone, m_plug, is_tweeter=False)

    export_glb(os.path.join(MODELS_DIR, "reference_duo.glb"))


# ==============================================================================
# 3. ALPHA ARC CINEMA BAR — Sailboat-Keel Hull + Central ORB Sphere + Lamella Wings
# ==============================================================================
def build_arc_cinema_bar():
    clear_scene()
    m_chassis = make_mat("arc_chassis", (0.82, 0.80, 0.76), metallic=0.55, roughness=0.34, clearcoat=0.18)
    m_lamella = make_mat("arc_walnut_lamella", (0.25, 0.18, 0.13), metallic=0.15, roughness=0.40)
    m_fabric = make_mat("arc_fabric", (0.09, 0.09, 0.10), metallic=0.12, roughness=0.80)
    m_trim = make_mat("arc_brass", (0.80, 0.74, 0.64), metallic=0.92, roughness=0.22)
    m_cone = make_mat("arc_cone", (0.14, 0.145, 0.16), metallic=0.42, roughness=0.34)
    m_surround = make_mat("arc_surround", (0.05, 0.05, 0.055), metallic=0.05, roughness=0.72)

    # Recessed Floating Cantilever Keel Base (Z = 0..0.045)
    add_beveled_box("arc_keel_foot", (2.18, 0.36, 0.042), location=(0, 0.02, 0.021), bevel_width=0.012, segments=3, mat=m_fabric)
    add_beveled_box("arc_keel_trim", (2.46, 0.40, 0.014), location=(0, 0.0, 0.048), bevel_width=0.004, segments=2, mat=m_trim)

    # Swept Aerodynamic Sailboat-Keel Chassis (3.26 W x 0.60 D x 0.41 H, Z = 0.055..0.465)
    arc_body = add_sculpted_superellipse_hull(
        "arc_body", rx=1.63, ry=0.30, rz=0.205, location=(0, 0.0, 0.26),
        power_xy=5.6, power_z=5.5, taper_rear=0.12, mat=m_chassis
    )
    # Cut Central Spherical "ORB" Cradle + Left/Right Mid-Bass Bays
    cut_cylinder_pocket([arc_body], radius=0.195, depth=0.34, location=(0, -0.26, 0.26), vertices=56)
    for dx in (-0.98, 0.98):
        cut_cylinder_pocket([arc_body], radius=0.138, depth=0.24, location=(dx, -0.28, 0.26), vertices=48)

    # Recessed Dark Acoustic Backing Fascia across Front Span
    add_beveled_box("arc_fascia_backing", (2.86, 0.05, 0.28), location=(0, -0.255, 0.26), bevel_width=0.02, segments=2, mat=m_fabric)

    # Signature Central Gyroscopic "ORB" Coaxial Dialogue Sphere + Gimbal Ring (Devialet Dione × B&O Theatre!)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=0.172, location=(0, -0.235, 0.26))
    orb = bpy.context.active_object
    orb.name = "arc_center_orb_chassis"
    set_smooth(orb)
    box_uv(orb)
    orb.data.materials.append(m_chassis)

    # Gimbal orbital ring framing the central sphere
    add_lathe_profile(
        "arc_orb_gimbal_trim",
        [(0.202, 0.012), (0.186, 0.012), (0.186, -0.012), (0.202, -0.012)],
        segments=56, location=(0, -0.295, 0.26), rotation=(math.pi / 2, 0, 0), mat=m_trim
    )
    build_precision_driver("arc_orb_driver", (0, -0.392, 0.26), 0.105, 0.048, m_trim, m_surround, m_cone, m_trim, is_tweeter=True)

    # Left & Right Sculpted Coaxial Cinema Drivers
    for dx in (-0.98, 0.98):
        build_precision_driver(f"arc_side_{dx}", (dx, -0.295, 0.26), 0.135, 0.062, m_trim, m_surround, m_cone, m_trim, is_tweeter=False)

    # Architectural Vertical Lamella Grille Slats flanking the Central Sphere & Outer Wings!
    lamella_xs = (
        [-1.38 + i * 0.062 for i in range(5)]
        + [-0.74 + i * 0.062 for i in range(8)]
        + [0.30 + i * 0.062 for i in range(8)]
        + [1.14 + i * 0.062 for i in range(5)]
    )
    for idx, lx in enumerate(lamella_xs):
        add_beveled_box(
            f"arc_lamella_{idx}",
            (0.018, 0.042, 0.275),
            location=(lx, -0.288, 0.26),
            bevel_width=0.004, segments=2, mat=m_lamella
        )

    # Precision Top Horizon Trim Rail + Flush Louvered Dolby Atmos Height Apertures
    add_beveled_box("arc_top_brass_rail", (2.92, 0.016, 0.010), location=(0, -0.24, 0.464), bevel_width=0.003, segments=2, mat=m_trim)
    for ax in (-0.68, 0.68):
        add_lathe_profile(
            f"arc_atmos_well_{ax}",
            [(0.155, 0.005), (0.138, 0.005), (0.138, -0.015), (0.0, -0.015)],
            segments=44, location=(ax, 0.02, 0.464), mat=m_fabric
        )
        add_lathe_profile(
            f"arc_atmos_trim_{ax}",
            [(0.162, 0.007), (0.148, 0.007), (0.148, -0.004)],
            segments=44, location=(ax, 0.02, 0.465), mat=m_trim
        )
        for li in range(-2, 3):
            add_beveled_box(
                f"arc_atmos_louver_{ax}_{li}",
                (0.22, 0.010, 0.008),
                location=(ax, 0.02 + li * 0.042, 0.463),
                bevel_width=0.002, segments=2, mat=m_trim
            )

    export_glb(os.path.join(MODELS_DIR, "arc_cinema_bar.glb"))


# ==============================================================================
# 4. ALPHA TERRA SUB — Sculpted Force-Cancelling Vessel on CNC Architectural Cradle
# ==============================================================================
def build_terra_sub():
    clear_scene()
    m_chassis = make_mat("terra_chassis", (0.10, 0.10, 0.11), metallic=0.82, roughness=0.26, clearcoat=0.35)
    m_baffle = make_mat("terra_baffle", (0.06, 0.06, 0.065), metallic=0.45, roughness=0.48)
    m_trim = make_mat("terra_brass", (0.78, 0.72, 0.62), metallic=0.92, roughness=0.22)
    m_surround = make_mat("terra_surround", (0.045, 0.045, 0.05), metallic=0.05, roughness=0.72)
    m_cone = make_mat("terra_cone", (0.13, 0.135, 0.145), metallic=0.42, roughness=0.34)

    # Architectural Cross-Beam Billet Cradle + 4 Precision Isolation Spikes (Z = 0..0.18)
    for angle in (math.pi / 4, -math.pi / 4):
        add_beveled_box(
            f"terra_cradle_beam_{angle:.2f}",
            (1.48, 0.11, 0.045),
            location=(0, 0, 0.135),
            rotation=(0, 0, angle),
            bevel_width=0.010, segments=3, mat=m_trim
        )
    for ix in (-0.48, 0.48):
        for iy in (-0.48, 0.48):
            bpy.ops.mesh.primitive_cone_add(
                vertices=32, radius1=0.068, radius2=0.014, depth=0.12,
                location=(ix, iy, 0.06), rotation=(math.pi, 0, 0)
            )
            sp = bpy.context.active_object
            sp.name = f"terra_spike_{ix}_{iy}"
            set_smooth(sp)
            box_uv(sp)
            sp.data.materials.append(m_trim)

    # Sculpted Organic Superellipse Seismic Vessel (1.48 W x 1.44 D x 1.38 H, Z = 0.16..1.54)
    terra_body = add_sculpted_superellipse_hull(
        "terra_body", rx=0.74, ry=0.72, rz=0.69, location=(0, 0, 0.85),
        power_xy=3.8, power_z=4.2, mat=m_chassis
    )
    # Cut Dual Opposing Force-Cancelling Pockets (Front -Y and Rear +Y!)
    cut_cylinder_pocket([terra_body], radius=0.525, depth=0.38, location=(0, -0.68, 0.85), vertices=64)
    cut_cylinder_pocket([terra_body], radius=0.525, depth=0.38, location=(0, 0.68, 0.85), vertices=64)
    add_cylinder("terra_front_back", 0.53, 0.02, location=(0, -0.51, 0.85), rotation=(math.pi / 2, 0, 0), mat=m_baffle)
    add_cylinder("terra_rear_back", 0.53, 0.02, location=(0, 0.51, 0.85), rotation=(math.pi / 2, 0, 0), mat=m_baffle)

    # Equatorial Machined Architectural Belt Inlay along Sides
    for sx in (-0.742, 0.742):
        add_beveled_box(f"terra_side_belt_{sx}", (0.018, 0.78, 0.024), location=(sx, 0, 0.85), bevel_width=0.004, segments=2, mat=m_trim)

    # Front & Rear Opposing 10-Inch Deep Concave Drivers
    build_precision_driver("terra_front_wf", (0, -0.705, 0.85), 0.525, 0.185, m_trim, m_surround, m_cone, m_trim, is_tweeter=False, rotation=(math.pi / 2, 0, 0))
    build_precision_driver("terra_rear_wf", (0, 0.705, 0.85), 0.525, 0.185, m_trim, m_surround, m_cone, m_trim, is_tweeter=False, rotation=(-math.pi / 2, 0, 0))

    export_glb(os.path.join(MODELS_DIR, "terra_sub.glb"))


# ==============================================================================
# 5. ALPHA TITAN 800 — Tapered Architectural Acoustic Tower w/ Top Dispersion Lens
# ==============================================================================
def build_titan_800():
    clear_scene()
    m_chassis = make_mat("titan_chassis", (0.14, 0.13, 0.13), metallic=0.84, roughness=0.28, clearcoat=0.16)
    m_cheek = make_mat("titan_walnut_cheek", (0.26, 0.19, 0.14), metallic=0.18, roughness=0.40)
    m_baffle = make_mat("titan_baffle", (0.07, 0.07, 0.08), metallic=0.52, roughness=0.42)
    m_trim = make_mat("titan_brass", (0.80, 0.74, 0.64), metallic=0.92, roughness=0.22)
    m_surround = make_mat("titan_surround", (0.05, 0.05, 0.055), metallic=0.05, roughness=0.72)
    m_cone = make_mat("titan_cone", (0.14, 0.145, 0.16), metallic=0.40, roughness=0.36)
    m_plug = make_mat("titan_copper", (0.84, 0.78, 0.68), metallic=0.94, roughness=0.20)

    # Monumental Outrigger Base Plinth (Z = 0..0.085)
    add_beveled_box("titan_plinth_base", (1.36, 0.94, 0.055), location=(0, 0.02, 0.0275), bevel_width=0.016, segments=3, mat=m_baffle)
    add_beveled_box("titan_plinth_trim", (1.40, 0.96, 0.016), location=(0, 0.02, 0.062), bevel_width=0.004, segments=2, mat=m_trim)

    # Sculpted Tapered Tower Enclosure (1.34 W x 0.94 D x 2.18 H, Z = 0.07..2.25)
    titan_body = add_sculpted_superellipse_hull(
        "titan_body", rx=0.67, ry=0.47, rz=1.09, location=(0, 0.02, 1.16),
        power_xy=5.2, power_z=9.0, taper_rear=0.22, mat=m_chassis
    )
    titan_baffle = add_beveled_box("titan_front_baffle", (1.08, 0.07, 2.04), location=(0, -0.44, 1.16), bevel_width=0.04, segments=3, mat=m_baffle)

    for wz in (0.72, 1.54):
        cut_cylinder_pocket([titan_body, titan_baffle], radius=0.395, depth=0.34, location=(0, -0.46, wz), vertices=64)
        add_cylinder(f"titan_back_{wz}", 0.398, 0.02, location=(0, -0.31, wz), rotation=(math.pi / 2, 0, 0), mat=m_baffle)

    # Sculpted Side Acoustic Wing Blades (Beolab 50 / KEF Blade inspired!)
    for sx in (-1, 1):
        add_beveled_box(
            f"titan_wing_{sx}", (0.042, 0.64, 1.96),
            location=(sx * 0.665, 0.0, 1.16), rotation=(0, 0, sx * -0.04),
            bevel_width=0.014, segments=3, mat=m_cheek
        )
        add_beveled_box(
            f"titan_wing_trim_{sx}", (0.016, 0.024, 1.96),
            location=(sx * 0.64, -0.33, 1.16), bevel_width=0.004, segments=2, mat=m_trim
        )

    # Dual 8-Inch High-SPL Woofers + Upper Acoustic Dispersion Lens Pod (Z = 2.25..2.44)
    build_precision_driver("titan_wf_low", (0, -0.468, 0.72), 0.395, 0.145, m_trim, m_surround, m_cone, m_plug, is_tweeter=False)
    build_precision_driver("titan_wf_high", (0, -0.468, 1.54), 0.395, 0.145, m_trim, m_surround, m_cone, m_plug, is_tweeter=False)
    add_beveled_box("titan_mid_datum", (0.88, 0.022, 0.018), location=(0, -0.478, 1.13), bevel_width=0.004, segments=2, mat=m_trim)

    # Lower Laminar Acoustic Port Louvers
    for li in range(-3, 4):
        add_beveled_box(f"titan_port_fin_{li}", (0.016, 0.05, 0.12), location=(li * 0.10, -0.465, 0.22), bevel_width=0.003, segments=2, mat=m_trim)

    # Crown Acoustic Dispersion Lens Pod (inspired by B&O Acoustic Lens Technology!)
    add_cylinder("titan_lens_neck", 0.26, 0.06, vertices=48, location=(0, -0.06, 2.27), mat=m_baffle)
    add_lathe_profile(
        "titan_lens_hood",
        [(0.32, 0.0), (0.30, 0.08), (0.20, 0.14), (0.0, 0.15)],
        segments=48, location=(0, -0.06, 2.30), mat=m_trim
    )
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.095, location=(0, -0.14, 2.34))
    lens_core = bpy.context.active_object
    lens_core.name = "titan_lens_core"
    set_smooth(lens_core)
    box_uv(lens_core)
    lens_core.data.materials.append(m_plug)

    export_glb(os.path.join(MODELS_DIR, "titan_800.glb"))


# ==============================================================================
# 6. ALPHA NOMAD PRO — Sculpted Stadium Basket-Capsule w/ Wraparound Lamellas & Arch Handle
# ==============================================================================
def build_nomad_pro():
    clear_scene()
    m_chassis = make_mat("nomad_chassis", (0.28, 0.36, 0.33), metallic=0.78, roughness=0.34, clearcoat=0.14)
    m_lamella = make_mat("nomad_walnut_lamella", (0.32, 0.23, 0.16), metallic=0.12, roughness=0.42)
    m_core = make_mat("nomad_rubber", (0.07, 0.075, 0.08), metallic=0.08, roughness=0.82)
    m_trim = make_mat("nomad_brass", (0.80, 0.74, 0.64), metallic=0.92, roughness=0.22)
    m_cone = make_mat("nomad_cone", (0.14, 0.15, 0.16), metallic=0.38, roughness=0.36)

    # Grounded Elastomer Isolation Foot + Machined Lower Collar (Z = 0..0.08)
    add_sculpted_superellipse_hull(
        "nomad_foot_pad", rx=0.68, ry=0.28, rz=0.032, location=(0, 0, 0.032),
        power_xy=3.2, power_z=4.0, mat=m_core
    )
    add_sculpted_superellipse_hull(
        "nomad_lower_collar", rx=0.78, ry=0.34, rz=0.045, location=(0, 0, 0.085),
        power_xy=3.4, power_z=5.0, mat=m_chassis
    )

    # Inner Dark Acoustic Core Capsule (Z = 0.11..0.67)
    core = add_sculpted_superellipse_hull(
        "nomad_acoustic_core", rx=0.74, ry=0.31, rz=0.28, location=(0, 0, 0.39),
        power_xy=3.2, power_z=6.0, mat=m_core
    )

    # Dual Internal Sculpted Drivers visible behind the Wraparound Acoustic Ribs
    for dx in (-0.34, 0.34):
        build_precision_driver(f"nomad_drv_{dx}", (dx, -0.295, 0.39), 0.185, 0.068, m_trim, m_core, m_cone, m_trim, is_tweeter=False)

    # 48 Arc-Length-Uniform Wraparound Vertical Sculpted Anodized & Walnut Ribs (Beosound A5 craft!)
    sample_n = 720
    curve_pts = []
    cum_len = [0.0]
    for s in range(sample_n + 1):
        ang = (s / sample_n) * math.tau
        ct, st = math.cos(ang), math.sin(ang)
        px = 0.772 * math.copysign(abs(ct) ** (2.0 / 3.4), ct)
        py = 0.336 * math.copysign(abs(st) ** (2.0 / 3.4), st)
        curve_pts.append((px, py))
        if s > 0:
            dx_s = px - curve_pts[s - 1][0]
            dy_s = py - curve_pts[s - 1][1]
            cum_len.append(cum_len[-1] + math.hypot(dx_s, dy_s))
    total_perim = cum_len[-1]
    num_ribs = 48
    for i in range(num_ribs):
        target_s = (i / num_ribs) * total_perim
        idx_s = 0
        while idx_s < sample_n - 1 and cum_len[idx_s + 1] < target_s:
            idx_s += 1
        rx_p, ry_p = curve_pts[idx_s]
        tx = curve_pts[(idx_s + 2) % sample_n][0] - curve_pts[(idx_s - 2) % sample_n][0]
        ty = curve_pts[(idx_s + 2) % sample_n][1] - curve_pts[(idx_s - 2) % sample_n][1]
        tangent_yaw = math.atan2(ty, tx)
        add_beveled_box(
            f"nomad_walnut_rib_{i}" if i % 2 == 1 else f"nomad_chassis_rib_{i}",
            (0.032, 0.024, 0.51),
            location=(rx_p, ry_p, 0.39),
            rotation=(0, 0, tangent_yaw),
            bevel_width=0.006, segments=2,
            mat=m_lamella if i % 2 == 1 else m_chassis
        )

    # Sculpted Upper Anodized Crown Deck + Recessed Tactile Control Tray (Z = 0.65..0.73)
    add_sculpted_superellipse_hull(
        "nomad_upper_crown", rx=0.78, ry=0.34, rz=0.048, location=(0, 0, 0.68),
        power_xy=3.4, power_z=5.0, mat=m_chassis
    )
    add_lathe_profile(
        "nomad_top_ring_inlay",
        [(0.24, 0.004), (0.225, 0.004), (0.225, -0.004)],
        segments=48, location=(0, 0, 0.728), mat=m_trim
    )
    for bx in (-0.11, 0.0, 0.11):
        add_cylinder(f"nomad_tactile_btn_{bx}", 0.026, 0.012, vertices=24, location=(bx, 0, 0.730), bevel=0.003, mat=m_trim)

    # Sweeping Sculpted Pivoting Billet Carry Handle Arch (Hinged into Side Shoulders, Z up to 0.91!)
    for sx in (-0.79, 0.79):
        add_cylinder(
            f"nomad_hinge_pivot_{sx}", 0.068, 0.045, vertices=36,
            location=(sx, 0, 0.66), rotation=(0, math.pi / 2, 0), bevel=0.008, mat=m_trim
        )
    # Build smooth arched strap handle across X = -0.79 .. +0.79
    bm = bmesh.new()
    steps = 36
    prof_pts = [(-0.042, -0.011), (0.042, -0.011), (0.042, 0.011), (-0.042, 0.011)]
    rings = []
    for s in range(steps + 1):
        u = s / steps
        ang = u * math.pi  # 0 .. pi
        hx = -0.79 * math.cos(ang)
        hz = 0.66 + 0.24 * math.sin(ang)
        tx = math.sin(ang)
        tz = 0.24 * math.cos(ang) / 0.79
        tlen = math.hypot(tx, tz)
        nx, nz = -tz / tlen, tx / tlen
        ring = []
        for py, pn in prof_pts:
            ring.append(bm.verts.new((hx + nx * pn, py, hz + nz * pn)))
        rings.append(ring)
    for s in range(steps):
        for p in range(4):
            pn = (p + 1) % 4
            bm.faces.new((rings[s][p], rings[s][pn], rings[s + 1][pn], rings[s + 1][p]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    h_mesh = bpy.data.meshes.new("nomad_arch_handle")
    bm.to_mesh(h_mesh)
    bm.free()
    h_obj = bpy.data.objects.new("nomad_arch_handle", h_mesh)
    bpy.context.collection.objects.link(h_obj)
    bpy.ops.object.select_all(action='DESELECT')
    h_obj.select_set(True)
    bpy.context.view_layer.objects.active = h_obj
    bev = h_obj.modifiers.new("Bevel", 'BEVEL')
    bev.width = 0.005
    bev.segments = 2
    bev.limit_method = 'ANGLE'
    bpy.ops.object.modifier_apply(modifier="Bevel")
    set_smooth(h_obj)
    box_uv(h_obj)
    h_obj.data.materials.append(m_trim)

    export_glb(os.path.join(MODELS_DIR, "nomad_pro.glb"))


# ==============================================================================
# 7. ALPHA PULSE GO — Sculpted Dieter-Rams / B&O Radial-Louver Pebble Monolith
# ==============================================================================
def build_pulse_go():
    clear_scene()
    m_chassis = make_mat("pulse_chassis", (0.64, 0.34, 0.22), metallic=0.68, roughness=0.34, clearcoat=0.18)
    m_core = make_mat("pulse_fabric", (0.07, 0.07, 0.08), metallic=0.08, roughness=0.82)
    m_trim = make_mat("pulse_brass", (0.82, 0.76, 0.66), metallic=0.92, roughness=0.22)
    m_cone = make_mat("pulse_cone", (0.14, 0.145, 0.16), metallic=0.40, roughness=0.36)
    m_strap = make_mat("pulse_rubber", (0.12, 0.11, 0.10), metallic=0.05, roughness=0.85)

    # Low Isolation Base Ring (Z = 0..0.03)
    add_sculpted_superellipse_hull(
        "pulse_foot", rx=0.34, ry=0.18, rz=0.018, location=(0, 0, 0.018),
        power_xy=2.6, power_z=4.0, mat=m_strap
    )

    # Tactile Rounded Pebble-Pillow Billet Body (1.04 W x 0.46 D x 1.04 H, Z = 0.03..1.07)
    pulse_body = add_sculpted_superellipse_hull(
        "pulse_body", rx=0.52, ry=0.23, rz=0.52, location=(0, 0, 0.55),
        power_xy=2.5, power_z=2.5, mat=m_chassis
    )
    cut_cylinder_pocket([pulse_body], radius=0.365, depth=0.20, location=(0, -0.21, 0.55), vertices=64)
    add_cylinder("pulse_well_back", 0.368, 0.02, location=(0, -0.12, 0.55), rotation=(math.pi / 2, 0, 0), mat=m_core)

    # Sculpted Internal Coaxial Transducer + 4 Concentric Architectural Louver Rings!
    build_precision_driver("pulse_coax", (0, -0.175, 0.55), 0.32, 0.095, m_trim, m_core, m_cone, m_trim, is_tweeter=False)

    # Outer Chamfered Bezel + 3 Concentric Acoustic Protection Rings (Dieter Rams / Beosound A1 precision!)
    for r_ring, mat_r in [(0.378, m_trim), (0.285, m_chassis), (0.195, m_chassis), (0.105, m_trim)]:
        add_lathe_profile(
            f"pulse_louver_ring_{r_ring:.3f}",
            [(r_ring + 0.012, 0.010), (r_ring, 0.010), (r_ring, -0.008), (r_ring + 0.012, -0.008)],
            segments=64, location=(0, -0.222, 0.55), rotation=(math.pi / 2, 0, 0), mat=mat_r
        )

    # Machined Billet Strap Eyelet + Woven Cord Loop at Upper Shoulder
    add_cylinder(
        "pulse_eyelet_ferrule", 0.042, 0.055, vertices=28,
        location=(0.40, 0, 0.94), rotation=(0, math.pi / 4, 0), bevel=0.008, mat=m_trim
    )
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.115, minor_radius=0.020, major_segments=36, minor_segments=16,
        location=(0.49, 0, 1.03), rotation=(math.pi / 2, math.pi / 4, 0)
    )
    loop = bpy.context.active_object
    loop.name = "pulse_cord_loop"
    set_smooth(loop)
    box_uv(loop)
    loop.data.materials.append(m_strap)

    export_glb(os.path.join(MODELS_DIR, "pulse_go.glb"))


# ==============================================================================
# 8. ALPHA MAGNETIC ISO-DOCK & STRAP — 3-Tier Fluted CNC Decoupling Plinth
# ==============================================================================
def build_iso_dock():
    clear_scene()
    m_chassis = make_mat("dock_chassis", (0.78, 0.76, 0.72), metallic=0.86, roughness=0.28, clearcoat=0.14)
    m_pad = make_mat("dock_pad", (0.08, 0.08, 0.085), metallic=0.06, roughness=0.86)
    m_trim = make_mat("dock_brass", (0.82, 0.75, 0.62), metallic=0.94, roughness=0.20)
    m_pin = make_mat("dock_pin_gold", (0.88, 0.78, 0.52), metallic=0.96, roughness=0.16)
    m_strap = make_mat("dock_strap", (0.20, 0.18, 0.16), metallic=0.08, roughness=0.80)
    m_led = make_mat("dock_led_slit", (0.95, 0.85, 0.68), emission=(0.95, 0.82, 0.60), emission_strength=1.1)

    # Tier 1: High-Density Sorbothane Decoupling Elastomer Base + Shadow Groove (Z = 0..0.055)
    add_lathe_profile(
        "dock_sorbothane_base",
        [(0.0, 0.0), (0.64, 0.0), (0.66, 0.025), (0.64, 0.052), (0.56, 0.055), (0.0, 0.055)],
        segments=64, location=(0, 0, 0), mat=m_pad
    )

    # Tier 2 & 3: Precision Lathe-Turned Concave Billet Plinth w/ Stepped Magnetic Dish (Z = 0.055..0.28)
    add_lathe_profile(
        "dock_billet_body",
        [
            (0.56, 0.055),
            (0.65, 0.085),
            (0.635, 0.185),
            (0.56, 0.255),
            (0.42, 0.265),
            (0.395, 0.242),
            (0.0, 0.242),
        ],
        segments=72, location=(0, 0, 0), mat=m_chassis
    )

    # 48 Micro-Fluted Knurled Notches around Outer Perimeter Collar
    for i in range(48):
        ang = (i / 48) * math.tau
        add_beveled_box(
            f"dock_flute_{i}",
            (0.012, 0.016, 0.075),
            location=(math.cos(ang) * 0.644, math.sin(ang) * 0.644, 0.135),
            rotation=(0, 0, ang),
            bevel_width=0.003, segments=2, mat=m_chassis
        )

    # Recessed Magnetic Alignment Ring + Inner Pad + 3 Spring-Loaded Pogo Contacts
    add_lathe_profile(
        "dock_mag_inlay",
        [(0.415, 0.268), (0.388, 0.268), (0.388, 0.250), (0.415, 0.250)],
        segments=64, location=(0, 0, 0), mat=m_trim
    )
    add_cylinder("dock_inner_mat", 0.382, 0.012, vertices=56, location=(0, 0, 0.246), mat=m_pad)

    for px in (-0.11, 0.0, 0.11):
        add_cylinder(f"dock_pin_collar_{px}", 0.028, 0.014, vertices=24, location=(px, 0, 0.254), mat=m_trim)
        add_cylinder(f"dock_pin_pogo_{px}", 0.017, 0.032, vertices=24, location=(px, 0, 0.266), bevel=0.005, mat=m_pin)

    # Front Charge Horizon Micro-Slit
    add_beveled_box("dock_front_slit", (0.20, 0.014, 0.010), location=(0, -0.642, 0.135), bevel_width=0.002, segments=2, mat=m_led)

    # Sculpted Flat-Laid Technical Carry Strap Loop & Machined Clasp resting cleanly beside rear edge (Z = 0..0.06)
    add_beveled_box("dock_strap_clasp", (0.14, 0.09, 0.048), location=(0.48, 0.46, 0.032), rotation=(0, 0, -0.65), bevel_width=0.01, segments=2, mat=m_trim)
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.24, minor_radius=0.024, major_segments=48, minor_segments=16,
        location=(0.64, 0.58, 0.024), rotation=(0.0, 0.0, -0.65)
    )
    strap = bpy.context.active_object
    strap.name = "dock_strap_loop"
    strap.scale = (1.15, 0.72, 0.85)
    bpy.ops.object.transform_apply(scale=True)
    set_smooth(strap)
    box_uv(strap)
    strap.data.materials.append(m_strap)

    export_glb(os.path.join(MODELS_DIR, "iso_dock.glb"))
    export_glb(os.path.join(ROOM_MODELS_DIR, "iso_dock_residential.glb"))


if __name__ == "__main__":
    build_monolith_01()
    build_reference_duo()
    build_arc_cinema_bar()
    build_terra_sub()
    build_titan_800()
    build_nomad_pro()
    build_pulse_go()
    build_iso_dock()
    print("ALL 8 SCULPTED ALPHA PRODUCTS GENERATED SUCCESSFULLY.")
