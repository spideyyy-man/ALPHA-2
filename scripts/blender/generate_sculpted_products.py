r"""
ALPHA 2.0 — Museum-Grade Industrial Audio Design Pipeline (Blender 5.3)
Sculptural architectural acoustics inspired by Bang & Olufsen, Bowers & Wilkins,
Teenage Engineering, Braun/Dieter Rams, Leica, and Sonos Era/Arc architecture.

Zero cheesy party-box RGB rings, zero boxy primitives, zero boolean pole artifacts:
- Manifold rounded extrusions, precision lathe profiles, WeightedNormal + 34° sharp edges
- Real CNC vertical acoustic lamella fins, angled 3D Atmos louvered waveguides,
  solid machined woofer phase plugs, 12-flute forged radial end-bells, and billet chamfers.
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


def make_mat(name, base_color, metallic=0.0, roughness=0.5, clearcoat=0.0, emission=None, emission_strength=0.0):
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


def set_smooth(obj, sharp_deg=34.0):
    if obj.type != 'MESH':
        return
    mesh = obj.data
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.edges.ensure_lookup_table()
    thresh = math.radians(sharp_deg)
    for edge in bm.edges:
        if len(edge.link_faces) == 2:
            edge.smooth = edge.calc_face_angle(0.0) <= thresh
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    if not any(m.type == 'WEIGHTED_NORMAL' for m in obj.modifiers):
        wn = obj.modifiers.new(name="WeightedNormal", type='WEIGHTED_NORMAL')
        wn.mode = 'FACE_AREA'
        wn.weight = 50
        wn.keep_sharp = True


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


def link_mesh_obj(name, bm, location=(0, 0, 0), rotation=(0, 0, 0), mat=None, scale_uv=1.4):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = rotation
    set_smooth(obj)
    box_uv(obj, scale_uv=scale_uv)
    if mat:
        obj.data.materials.append(mat)
    return obj


def add_beveled_box(name, size, location=(0, 0, 0), rotation=(0, 0, 0), bevel_width=0.025, segments=4, mat=None, scale_uv=1.4):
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
    box_uv(obj, scale_uv=scale_uv)
    if mat:
        obj.data.materials.append(mat)
    return obj


def add_cylinder(name, radius, depth, vertices=48, location=(0, 0, 0), rotation=(0, 0, 0), bevel=0.0, mat=None):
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
    bm = bmesh.new()
    rings = []
    for r, z in profile_rz:
        ring = []
        for s in range(segments):
            ang = (s / segments) * math.tau
            ring.append(bm.verts.new((r * math.cos(ang), r * math.sin(ang), z)))
        rings.append(ring)
    for i in range(len(rings) - 1):
        r0, r1 = rings[i], rings[i + 1]
        for s in range(segments):
            sn = (s + 1) % segments
            try:
                bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            except ValueError:
                pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0003)
    return link_mesh_obj(name, bm, location=location, rotation=rotation, mat=mat)


def rounded_rect_points(w, h, r, corner_segs=10):
    r = min(r, w * 0.49, h * 0.49)
    hw, hh = w * 0.5 - r, h * 0.5 - r
    corners = [
        (hw, hh, 0.0),
        (-hw, hh, math.pi * 0.5),
        (-hw, -hh, math.pi),
        (hw, -hh, math.pi * 1.5),
    ]
    pts = []
    for cx, cy, start_a in corners:
        for i in range(corner_segs):
            a = start_a + (i / corner_segs) * (math.pi * 0.5)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def add_rounded_panel(name, w, h, thickness, radius, axis='Y', location=(0, 0, 0), bevel_front=0.008, mat=None, scale_uv=1.4):
    pts = rounded_rect_points(w, h, radius, corner_segs=12)
    n = len(pts)
    bm = bmesh.new()
    ht = thickness * 0.5
    bf = min(bevel_front, ht * 0.45, radius * 0.3)

    profiles = [
        (-ht, -bf),
        (-ht + bf, 0.0),
        (ht - bf, 0.0),
        (ht, -bf),
    ]
    rings = []
    for pos_t, inset in profiles:
        pts_i = rounded_rect_points(w + inset * 2, h + inset * 2, max(0.002, radius + inset), corner_segs=12)
        ring = []
        for u, v in pts_i:
            if axis == 'Y':
                ring.append(bm.verts.new((u, pos_t, v)))
            else:
                ring.append(bm.verts.new((u, v, pos_t)))
        rings.append(ring)

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for i in range(n):
            ni = (i + 1) % n
            bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))

    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    return link_mesh_obj(name, bm, location=location, mat=mat, scale_uv=scale_uv)


def add_hollow_rounded_ring(name, out_w, out_h, out_r, in_w, in_h, in_r, depth, axis='Y', location=(0, 0, 0), chamfer=0.02, mat=None, scale_uv=1.4):
    segs = 14
    n = segs * 4
    hd = depth * 0.5
    ch = min(chamfer, hd * 0.35)

    z_slices = [
        (-hd, -ch, ch),
        (-hd + ch, 0.0, 0.0),
        (hd - ch, 0.0, 0.0),
        (hd, -ch, ch),
    ]
    bm = bmesh.new()
    outer_rings = []
    inner_rings = []

    for y_pos, out_ins, in_ins in z_slices:
        o_pts = rounded_rect_points(out_w + out_ins * 2, out_h + out_ins * 2, max(0.005, out_r + out_ins), corner_segs=segs)
        i_pts = rounded_rect_points(in_w + in_ins * 2, in_h + in_ins * 2, max(0.004, in_r + in_ins), corner_segs=segs)
        o_ring, i_ring = [], []
        for (ou, ov), (iu, iv) in zip(o_pts, i_pts):
            if axis == 'Y':
                o_ring.append(bm.verts.new((ou, y_pos, ov)))
                i_ring.append(bm.verts.new((iu, y_pos, iv)))
            else:
                o_ring.append(bm.verts.new((ou, ov, y_pos)))
                i_ring.append(bm.verts.new((iu, iv, y_pos)))
        outer_rings.append(o_ring)
        inner_rings.append(i_ring)

    for ri in range(len(z_slices) - 1):
        or0, or1 = outer_rings[ri], outer_rings[ri + 1]
        ir0, ir1 = inner_rings[ri], inner_rings[ri + 1]
        for i in range(n):
            ni = (i + 1) % n
            bm.faces.new((or0[i], or0[ni], or1[ni], or1[i]))
            bm.faces.new((ir0[ni], ir0[i], ir1[i], ir1[ni]))

    for i in range(n):
        ni = (i + 1) % n
        bm.faces.new((outer_rings[0][ni], outer_rings[0][i], inner_rings[0][i], inner_rings[0][ni]))
        bm.faces.new((outer_rings[-1][i], outer_rings[-1][ni], inner_rings[-1][ni], inner_rings[-1][i]))

    return link_mesh_obj(name, bm, location=location, mat=mat, scale_uv=scale_uv)


def add_rounded_piping_loop(name, w, h, r, pipe_r, axis='Y', location=(0, 0, 0), mat=None):
    pts = rounded_rect_points(w, h, r, corner_segs=12)
    n = len(pts)
    p_segs = 12
    bm = bmesh.new()
    rings = []
    for i in range(n):
        u, v = pts[i]
        pu, pv = pts[(i - 1) % n]
        nu, nv = pts[(i + 1) % n]
        tu, tv = nu - pu, nv - pv
        tlen = max(1e-5, math.hypot(tu, tv))
        ou, ov = tv / tlen, -tu / tlen
        ring = []
        for s in range(p_segs):
            ang = (s / p_segs) * math.tau
            ca, sa = math.cos(ang), math.sin(ang)
            du = ou * ca * pipe_r
            dv = ov * ca * pipe_r
            dw = sa * pipe_r
            if axis == 'Y':
                ring.append(bm.verts.new((u + du, dw, v + dv)))
            else:
                ring.append(bm.verts.new((u + du, v + dv, dw)))
        rings.append(ring)

    for i in range(n):
        ni = (i + 1) % n
        for s in range(p_segs):
            ns = (s + 1) % p_segs
            bm.faces.new((rings[i][s], rings[i][ns], rings[ni][ns], rings[ni][s]))

    return link_mesh_obj(name, bm, location=location, mat=mat)


def add_knurled_dial(prefix, location, radius=0.078, height=0.062, m_trim=None, m_collar=None, m_dark=None):
    """Leica / Bang & Olufsen precision CNC stepped diamond-knurled rotary dial (zero cheesy glowing LED halos!)."""
    x, y, z = location
    if m_collar:
        # Machined brushed chamfer collar ring at base
        add_lathe_profile(
            f"{prefix}_machined_collar",
            [(radius * 1.24, 0.0), (radius * 1.24, 0.005), (radius * 1.12, 0.010), (radius * 1.04, 0.010)],
            segments=48, location=(x, y, z), mat=m_collar
        )
    if m_dark:
        add_cylinder(f"{prefix}_skirt_base", radius * 1.04, 0.014, vertices=48, location=(x, y, z + 0.007), mat=m_dark)

    # 36 fine CNC axial knurl flutes + stepped top bevel
    teeth = 36
    bm = bmesh.new()
    rings = []
    for z_off, scale_r in [(0.012, 1.0), (height - 0.012, 0.97)]:
        ring = []
        for i in range(teeth * 2):
            ang = (i / (teeth * 2)) * math.tau
            rr = radius * scale_r * (1.028 if i % 2 == 0 else 0.968)
            ring.append(bm.verts.new((rr * math.cos(ang), rr * math.sin(ang), z_off)))
        rings.append(ring)
    # Crisp 45° diamond-cut chamfer shoulder + recessed concave finger dish
    for z_off, scale_r in [(height - 0.003, 0.89), (height, 0.82), (height - 0.005, 0.42), (height - 0.006, 0.02)]:
        ring = []
        for i in range(teeth * 2):
            ang = (i / (teeth * 2)) * math.tau
            rr = radius * scale_r
            ring.append(bm.verts.new((rr * math.cos(ang), rr * math.sin(ang), z_off)))
        rings.append(ring)

    n_v = teeth * 2
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for i in range(n_v):
            ni = (i + 1) % n_v
            bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
    bm.faces.new(rings[-1])
    bm.faces.new(list(reversed(rings[0])))
    link_mesh_obj(f"{prefix}_brass_knob", bm, location=(x, y, z), mat=m_trim)

    # Precision engraved index notch on top rim
    if m_dark:
        add_beveled_box(
            f"{prefix}_pointer", (0.007, radius * 0.44, 0.004),
            location=(x, y - radius * 0.56, z + height - 0.001),
            bevel_width=0.001, segments=1, mat=m_dark
        )


def add_alpha_monolith_badge(prefix, location, width=0.36, height=0.072, m_trim=None, m_dark=None):
    """Restrained architectural billet nameplate with real 3D chamfered 'ALPHA' typography."""
    x, y, z = location
    if m_dark:
        add_rounded_panel(f"{prefix}_backing", width, height, 0.014, height * 0.22, axis='Y', location=(x, y, z), bevel_front=0.003, mat=m_dark)
    add_rounded_piping_loop(f"{prefix}_brass_frame", width, height, height * 0.22, 0.0038, axis='Y', location=(x, y - 0.006, z), mat=m_trim)

    bpy.ops.object.text_add(location=(0, 0, 0), rotation=(math.pi / 2, 0, 0))
    txt_obj = bpy.context.active_object
    txt_obj.name = f"{prefix}_brass_text"
    td = txt_obj.data
    td.body = "ALPHA"
    td.align_x = 'CENTER'
    td.align_y = 'CENTER'
    td.size = height * 0.56
    td.space_character = 1.28
    td.extrude = 0.0048
    td.bevel_depth = 0.001
    td.bevel_resolution = 1

    bpy.ops.object.select_all(action='DESELECT')
    txt_obj.select_set(True)
    bpy.context.view_layer.objects.active = txt_obj
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
    txt_obj.location = (x, y - 0.0085, z)
    set_smooth(txt_obj)
    box_uv(txt_obj)
    if m_trim:
        txt_obj.data.materials.append(m_trim)


def build_reference_woofer(
    prefix,
    center_loc,
    radius_outer,
    depth_cone,
    m_flange,
    m_surround,
    m_cone,
    m_bolts=None,
    m_phase_plug=None,
    bolt_count=6,
    rotation=(math.pi / 2, 0, 0),
):
    """Flagship Bowers & Wilkins / Focal / KEF woofer: cast bolted flange, half-roll elastomer surround,
    ribbed spun-alloy cone with centered polar UVs, and solid machined billet acoustic phase plug."""
    cx, cy, cz = center_loc
    add_lathe_profile(
        f"{prefix}_flange",
        [
            (radius_outer * 1.12, -0.006),
            (radius_outer * 1.12, 0.011),
            (radius_outer * 1.02, 0.015),
            (radius_outer * 0.98, 0.004),
            (radius_outer * 0.98, -0.010),
        ],
        segments=60, location=(cx, cy, cz), rotation=rotation, mat=m_flange
    )
    if m_bolts and abs(rotation[0] - math.pi / 2) < 0.1 and abs(rotation[2]) < 0.1:
        for bi in range(bolt_count):
            ang = (bi / bolt_count) * math.tau + math.pi / bolt_count
            bx = cx + math.cos(ang) * radius_outer * 1.06
            bz = cz + math.sin(ang) * radius_outer * 1.06
            add_cylinder(
                f"{prefix}_bolt_hex_{bi}", 0.013, 0.012, vertices=6,
                location=(bx, cy - 0.012, bz), rotation=(math.pi / 2, 0, 0), bevel=0.002, mat=m_bolts
            )

    # Half-roll elastomer surround
    r_in = radius_outer * 0.78
    add_lathe_profile(
        f"{prefix}_surround",
        [
            (radius_outer * 0.99, 0.002),
            (radius_outer * 0.94, 0.030),
            (radius_outer * 0.86, 0.034),
            (radius_outer * 0.81, 0.015),
            (r_in, -0.006),
        ],
        segments=60, location=(cx, cy, cz), rotation=rotation, mat=m_surround
    )

    # Ribbed acoustic cone (centered polar UVs for real radial anisotropy!)
    cone_obj = add_lathe_profile(
        f"{prefix}_cone",
        [
            (r_in * 0.24, -depth_cone * 0.92),
            (r_in * 0.34, -depth_cone * 0.78),
            (r_in * 0.56, -depth_cone * 0.54),
            (r_in * 0.60, -depth_cone * 0.50),
            (r_in * 0.80, -depth_cone * 0.24),
            (r_in + 0.005, -0.004),
        ],
        segments=60, location=(cx, cy, cz), rotation=rotation, mat=m_cone
    )
    c_mesh = cone_obj.data
    if not c_mesh.uv_layers:
        c_mesh.uv_layers.new(name="UVMap")
    uv_data = c_mesh.uv_layers.active.data
    verts = c_mesh.vertices
    max_r = max(1e-4, r_in + 0.005)
    for poly in c_mesh.polygons:
        for li in poly.loop_indices:
            co = verts[c_mesh.loops[li].vertex_index].co
            uv_data[li].uv = (0.5 + 0.48 * (co.x / max_r), 0.5 + 0.48 * (co.y / max_r))

    # Solid CNC-turned aluminum acoustic phase plug bullet (signature flagship hi-fi hardware detail!)
    plug_mat = m_phase_plug or m_bolts or m_cone
    add_lathe_profile(
        f"{prefix}_phase_plug_forged_metal",
        [
            (0.0, -depth_cone * 0.14),
            (r_in * 0.09, -depth_cone * 0.18),
            (r_in * 0.17, -depth_cone * 0.36),
            (r_in * 0.23, -depth_cone * 0.66),
            (r_in * 0.25, -depth_cone * 0.94),
        ],
        segments=40, location=(cx, cy, cz), rotation=rotation, mat=plug_mat
    )


def export_glb(filepath):
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=True,
        export_materials='EXPORT',
        export_cameras=False,
        export_lights=False,
    )
    kb = os.path.getsize(filepath) // 1024
    tris = sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH')
    print(f"Exported {os.path.basename(filepath)} ({kb} KB, {tris} faces)")


# ==============================================================================
# 1. ALPHA MONOLITH 01 — Bang & Olufsen Beosound × Braun Atelier × Marshall Reference
# ==============================================================================
def build_monolith_01():
    clear_scene()
    m_chassis = make_mat("alpha_chassis_tolex", (0.11, 0.12, 0.14), metallic=0.85, roughness=0.28)
    m_fret = make_mat("alpha_fret_grille", (0.30, 0.31, 0.33), metallic=0.0, roughness=0.86)
    m_trim = make_mat("alpha_brass", (0.78, 0.68, 0.52), metallic=0.94, roughness=0.22)
    m_forged = make_mat("alpha_forged_metal", (0.58, 0.60, 0.64), metallic=0.90, roughness=0.28)
    m_baffle = make_mat("alpha_baffle", (0.06, 0.07, 0.08), metallic=0.28, roughness=0.58)
    m_rubber = make_mat("alpha_rubber", (0.07, 0.07, 0.08), metallic=0.0, roughness=0.88)
    m_led = make_mat("alpha_led_jewel", (0.94, 0.88, 0.78), emission=(0.94, 0.88, 0.78), emission_strength=1.2)

    # Architectural Floating Shadow-Gap Isolation Plinth (Z = 0..0.075)
    add_rounded_panel(
        "mono_plinth_base", 1.72, 0.84, 0.044, 0.10,
        axis='Z', location=(0, 0.02, 0.022), bevel_front=0.008, mat=m_baffle
    )
    add_rounded_piping_loop(
        "mono_plinth_brass_reveal", 1.74, 0.86, 0.105, 0.006,
        axis='Z', location=(0, 0.02, 0.048), mat=m_trim
    )
    for fx in (-0.72, 0.72):
        for fy in (-0.30, 0.32):
            add_cylinder(f"amp_foot_rubber_{fx}_{fy}", 0.068, 0.016, vertices=32, location=(fx, fy, 0.008), bevel=0.003, mat=m_rubber)

    # Outer CNC-Anodized Monolith Shell w/ Crisp Architectural Chamfers (W = 2.04, D = 1.06, H = 1.32, Z = 0.068..1.388)
    add_hollow_rounded_ring(
        "amp_tolex_wrap",
        out_w=2.04, out_h=1.32, out_r=0.14,
        in_w=1.80, in_h=1.08, in_r=0.072,
        depth=1.06, axis='Y', location=(0, 0.0, 0.728), chamfer=0.036, mat=m_chassis, scale_uv=1.8
    )
    # Recessed Precision Perimeter Architectural Shadow Groove splitting front/rear halves (Leica / B&O detail!)
    add_rounded_piping_loop(
        "mono_body_seam_baffle", 2.042, 1.322, 0.141, 0.0055,
        axis='Y', location=(0, 0.16, 0.728), mat=m_baffle
    )
    # Recessed Inner Acoustic Enclosure Core
    add_rounded_panel(
        "amp_inner_core", 1.84, 1.12, 0.92, 0.08,
        axis='Y', location=(0, 0.06, 0.728), bevel_front=0.01, mat=m_baffle
    )

    # Precision Brushed-Champagne / Titanium Inner Aperture Frame (-Y = -0.492)
    add_rounded_piping_loop(
        "amp_brass_piping", 1.80, 1.08, 0.072, 0.010,
        axis='Y', location=(0, -0.492, 0.728), mat=m_trim
    )

    # Acoustic Woven Kvadrat Cloth Substrate behind the Sculpted Vertical Lamella Fins!
    add_rounded_panel(
        "amp_fret_grille", 1.76, 0.90, 0.024, 0.055,
        axis='Y', location=(0, -0.464, 0.80), bevel_front=0.006, mat=m_fret, scale_uv=1.35
    )

    # 21 Precision-Milled Vertical Architectural Acoustic Lamella Fins (Signature Bang & Olufsen / Braun Craft!)
    num_fins = 21
    span_x = 1.62
    for i in range(num_fins):
        fx = -span_x * 0.5 + (i / (num_fins - 1)) * span_x
        # Subtle recessed cutout zone around centered ALPHA monolith badge
        if abs(fx) < 0.25:
            # Upper & lower split fins framing the suspended center emblem cleanly
            add_beveled_box(
                f"mono_lamella_top_forged_metal_{i}", (0.016, 0.032, 0.30),
                location=(fx, -0.478, 1.08), bevel_width=0.0025, segments=2, mat=m_forged
            )
            add_beveled_box(
                f"mono_lamella_bot_forged_metal_{i}", (0.016, 0.032, 0.34),
                location=(fx, -0.478, 0.54), bevel_width=0.0025, segments=2, mat=m_forged
            )
        else:
            add_beveled_box(
                f"mono_lamella_forged_metal_{i}", (0.016, 0.032, 0.86),
                location=(fx, -0.478, 0.80), bevel_width=0.0025, segments=2, mat=m_forged
            )

    # Lower Brushed-Metal Acoustic Valence Bar + Hairline Pinpoint Optical Indicator (Zero Clutter!)
    add_rounded_panel(
        "amp_lower_baffle_strip", 1.76, 0.125, 0.026, 0.032,
        axis='Y', location=(0, -0.482, 0.262), bevel_front=0.005, mat=m_baffle
    )
    add_beveled_box(
        "amp_brass_divider_bar", (1.76, 0.024, 0.012),
        location=(0, -0.494, 0.332), bevel_width=0.0025, segments=2, mat=m_trim
    )
    add_beveled_box(
        "amp_power_slit_led", (0.048, 0.008, 0.006),
        location=(0.74, -0.496, 0.262), bevel_width=0.0015, segments=1, mat=m_led
    )

    # Centered Architectural Billet 'ALPHA' Plaque suspended cleanly across the vertical lamellae
    add_alpha_monolith_badge("mono_badge", (0, -0.494, 0.82), width=0.46, height=0.088, m_trim=m_trim, m_dark=m_baffle)

    # Deeply Recessed Top Machined Control Terrace (Signature Macro Detail Frame!)
    add_rounded_panel(
        "top_control_well", 1.32, 0.38, 0.022, 0.048,
        axis='Z', location=(0, -0.16, 1.384), bevel_front=0.004, mat=m_baffle
    )
    add_rounded_piping_loop(
        "top_well_brass_rim", 1.32, 0.38, 0.048, 0.005,
        axis='Z', location=(0, -0.16, 1.394), mat=m_trim
    )

    # 3 Tall Stepped Diamond-Knurled Billet Rotary Dials (VOLUME, ROOM EQ, TREBLE — Zero Neon Halos!)
    for idx, kx in enumerate((-0.36, -0.08, 0.20)):
        add_knurled_dial(
            f"top_eq_{idx}", (kx, -0.16, 1.394),
            radius=0.082, height=0.068, m_trim=m_trim, m_collar=m_forged, m_dark=m_baffle
        )

    # Tactile Chamfered Source & Pair Keys + Precision Billet Toggle Switch!
    add_cylinder("top_brass_btn_src", 0.028, 0.020, vertices=32, location=(-0.54, -0.16, 1.402), bevel=0.004, mat=m_trim)
    add_cylinder("top_brass_btn_pair", 0.028, 0.020, vertices=32, location=(0.38, -0.16, 1.402), bevel=0.004, mat=m_trim)

    # Precision Machined Billet Power Toggle Switch at Right (x = 0.53)
    add_cylinder("toggle_brass_nut", 0.036, 0.014, vertices=6, location=(0.53, -0.16, 1.400), bevel=0.002, mat=m_trim)
    add_cylinder("toggle_brass_collar", 0.022, 0.022, vertices=28, location=(0.53, -0.16, 1.410), mat=m_forged)
    bpy.ops.mesh.primitive_cone_add(
        vertices=28, radius1=0.011, radius2=0.021, depth=0.072,
        location=(0.53, -0.174, 1.448), rotation=(-0.30, 0, 0)
    )
    tog = bpy.context.active_object
    tog.name = "toggle_brass_lever"
    set_smooth(tog)
    box_uv(tog)
    tog.data.materials.append(m_trim)

    # Rear Recessed Amplifier Heatsink Plate + Dual Flared Laminar Bass Ports
    add_rounded_panel(
        "rear_backplate", 1.72, 1.00, 0.02, 0.06,
        axis='Y', location=(0, 0.525, 0.728), bevel_front=0.004, mat=m_baffle
    )
    for px in (-0.48, 0.48):
        add_lathe_profile(
            f"rear_port_flare_{px}",
            [(0.155, 0.008), (0.125, 0.002), (0.105, -0.06), (0.0, -0.06)],
            segments=44, location=(px, 0.532, 0.82), rotation=(-math.pi / 2, 0, 0), mat=m_baffle
        )

    export_glb(os.path.join(MODELS_DIR, "monolith_01.glb"))


# ==============================================================================
# 2. ALPHA REFERENCE DUO — Bowers & Wilkins 805 D4 × KEF LS50 × Studio Reference Monitor
# ==============================================================================
def build_reference_duo():
    clear_scene()
    m_chassis = make_mat("duo_chassis", (0.18, 0.20, 0.24), metallic=0.88, roughness=0.26)
    m_baffle = make_mat("duo_baffle", (0.06, 0.07, 0.08), metallic=0.24, roughness=0.58)
    m_cone_ti = make_mat("duo_spun_copper", (0.80, 0.82, 0.86), metallic=0.94, roughness=0.22)
    m_trim = make_mat("duo_brass", (0.80, 0.72, 0.58), metallic=0.94, roughness=0.22)
    m_rubber = make_mat("duo_rubber", (0.06, 0.06, 0.07), metallic=0.0, roughness=0.88)
    m_bolts = make_mat("duo_forged_metal", (0.68, 0.70, 0.74), metallic=0.92, roughness=0.24)

    # Time-Aligned Machined Billet Isolation Stand + Brushed Front Acoustic Wedge Lip (Z = 0..0.08)
    add_beveled_box("duo_riser_base", (0.86, 0.68, 0.062), location=(0, 0.02, 0.036), bevel_width=0.012, segments=3, mat=m_baffle)
    add_beveled_box("duo_riser_brass_lip", (0.88, 0.028, 0.022), location=(0, -0.324, 0.056), bevel_width=0.004, segments=2, mat=m_trim)
    for fx in (-0.34, 0.34):
        for fy in (-0.24, 0.28):
            add_cylinder(f"duo_foot_rubber_{fx}_{fy}", 0.042, 0.014, vertices=24, location=(fx, fy, 0.007), bevel=0.002, mat=m_rubber)

    # Chamfered Architectural Studio Monitor Cabinet (0.98 W x 0.78 D x 1.44 H, Z = 0.068..1.508)
    add_hollow_rounded_ring(
        "duo_cabinet_shell",
        out_w=0.98, out_h=1.44, out_r=0.052,
        in_w=0.84, in_h=1.30, in_r=0.032,
        depth=0.78, axis='Y', location=(0, 0.0, 0.788), chamfer=0.028, mat=m_chassis, scale_uv=1.5
    )
    # Subtle side acoustic reveal groove so flanks catch crisp architectural specular reflections
    add_rounded_piping_loop(
        "duo_perimeter_seam_baffle", 0.982, 1.442, 0.053, 0.0045,
        axis='Y', location=(0, -0.18, 0.788), mat=m_baffle
    )
    add_rounded_panel(
        "duo_rear_core", 0.86, 1.32, 0.54, 0.032,
        axis='Y', location=(0, 0.11, 0.788), bevel_front=0.004, mat=m_baffle
    )
    baffle_face = add_rounded_panel(
        "duo_front_baffle", 0.86, 1.32, 0.026, 0.032,
        axis='Y', location=(0, -0.322, 0.788), bevel_front=0.004, mat=m_baffle
    )
    c_horn = add_rounded_panel("_cut_horn", 0.50, 0.28, 0.12, 0.044, axis='Y', location=(0, -0.322, 1.16))
    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=0.312, depth=0.12, location=(0, -0.322, 0.62), rotation=(math.pi / 2, 0, 0))
    c_wf = bpy.context.active_object
    c_port = add_rounded_panel("_cut_port", 0.48, 0.048, 0.12, 0.018, axis='Y', location=(0, -0.322, 0.195))
    for cutter in (c_horn, c_wf, c_port):
        bpy.context.view_layer.objects.active = baffle_face
        mod = baffle_face.modifiers.new(name="CutBaffle", type='BOOLEAN')
        mod.operation = 'DIFFERENCE'
        mod.solver = 'EXACT'
        mod.object = cutter
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.data.objects.remove(cutter, do_unlink=True)
    baffle_face.data.polygons.foreach_set("use_smooth", [False] * len(baffle_face.data.polygons))
    baffle_face.data.update()
    box_uv(baffle_face)

    # 8 Machined Hex Baffle Fasteners
    for bx in (-0.37, 0.37):
        for bz in (0.19, 0.58, 0.98, 1.37):
            add_cylinder(f"duo_bolt_hex_{bx}_{bz}", 0.013, 0.011, vertices=6, location=(bx, -0.328, bz), rotation=(math.pi / 2, 0, 0), bevel=0.002, mat=m_bolts)

    # Deep Sculpted Constant-Directivity Acoustic Waveguide Horn
    bm = bmesh.new()
    horn_slices = [
        (0.51, 0.29, 0.046, -0.335),
        (0.47, 0.255, 0.044, -0.326),
        (0.32, 0.185, 0.055, -0.295),
        (0.18, 0.130, 0.052, -0.268),
        (0.11, 0.110, 0.048, -0.252),
    ]
    h_rings = []
    for hw, hh, hr, hy in horn_slices:
        pts = rounded_rect_points(hw, hh, hr, corner_segs=10)
        h_rings.append([bm.verts.new((u, hy, 1.16 + v)) for u, v in pts])
    n_h = len(h_rings[0])
    for ri in range(len(h_rings) - 1):
        r0, r1 = h_rings[ri], h_rings[ri + 1]
        for i in range(n_h):
            ni = (i + 1) % n_h
            bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
    bm.faces.new(h_rings[-1])
    link_mesh_obj("duo_horn_flare", bm, mat=m_baffle)

    # Machined Champagne-Titanium Waveguide Bezel + 3 Acoustic Phase-Diffuser Vanes + Compression Dome!
    add_rounded_piping_loop("duo_horn_brass_trim", 0.515, 0.295, 0.046, 0.0065, axis='Y', location=(0, -0.334, 1.16), mat=m_trim)
    for vx in (-0.075, 0.0, 0.075):
        add_beveled_box(
            f"duo_waveguide_vane_forged_metal_{vx}", (0.009, 0.068, 0.14),
            location=(vx, -0.292, 1.16), bevel_width=0.002, segments=2, mat=m_bolts
        )
    add_lathe_profile(
        "duo_comp_brass_ring",
        [(0.060, 0.006), (0.048, 0.006), (0.048, -0.006)],
        segments=36, location=(0, -0.256, 1.16), rotation=(math.pi / 2, 0, 0), mat=m_trim
    )
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.046, location=(0, -0.252, 1.16))
    dome = bpy.context.active_object
    dome.name = "duo_ti_dome_forged_metal"
    dome.scale = (1.0, 0.55, 1.0)
    bpy.ops.object.transform_apply(scale=True)
    set_smooth(dome)
    box_uv(dome)
    dome.data.materials.append(m_bolts)

    # 6.5" Spun-Titanium Reference Mid-Bass Driver + Solid Machined Phase Plug + Brushed Collar
    build_reference_woofer(
        "duo_wf", (0, -0.328, 0.62), radius_outer=0.315, depth_cone=0.118,
        m_flange=m_baffle, m_surround=m_rubber, m_cone=m_cone_ti, m_bolts=m_bolts, m_phase_plug=m_trim, bolt_count=6
    )
    add_lathe_profile(
        "duo_wf_brass_trim",
        [(0.358, 0.013), (0.344, 0.013), (0.344, 0.002)],
        segments=60, location=(0, -0.328, 0.62), rotation=(math.pi / 2, 0, 0), mat=m_trim
    )

    # Flared Laminar Slot Port w/ Twin Center Airflow Divider Vanes + Machined Corner Crest
    add_hollow_rounded_ring(
        "duo_port_flare",
        out_w=0.52, out_h=0.075, out_r=0.028,
        in_w=0.46, in_h=0.036, in_r=0.016,
        depth=0.08, axis='Y', location=(0, -0.295, 0.195), chamfer=0.012, mat=m_baffle
    )
    for px in (-0.08, 0.08):
        add_beveled_box(
            f"duo_port_vane_forged_metal_{px}", (0.008, 0.07, 0.036),
            location=(px, -0.30, 0.195), bevel_width=0.0015, segments=1, mat=m_bolts
        )
    add_rounded_panel("duo_corner_brass_badge", 0.135, 0.030, 0.010, 0.005, axis='Y', location=(0.285, -0.332, 0.195), bevel_front=0.002, mat=m_trim)

    export_glb(os.path.join(MODELS_DIR, "reference_duo.glb"))


# ==============================================================================
# 3. ALPHA ARC CINEMA BAR — Bang & Olufsen Beosound Theatre × Sonos Arc Ultra Blade
# ==============================================================================
def build_arc_cinema_bar():
    clear_scene()
    m_chassis = make_mat("arc_chassis", (0.86, 0.85, 0.82), metallic=0.0, roughness=0.44)
    m_perf = make_mat("arc_perf_grille", (0.20, 0.21, 0.23), metallic=0.72, roughness=0.40)
    m_trim = make_mat("arc_brass", (0.82, 0.84, 0.88), metallic=0.94, roughness=0.20)
    m_forged = make_mat("arc_forged_metal", (0.70, 0.72, 0.76), metallic=0.92, roughness=0.24)
    m_baffle = make_mat("arc_baffle", (0.07, 0.08, 0.09), metallic=0.22, roughness=0.60)
    m_rubber = make_mat("arc_rubber", (0.06, 0.06, 0.07), metallic=0.0, roughness=0.88)
    m_led = make_mat("arc_led", (0.94, 0.96, 0.99), emission=(0.94, 0.96, 0.99), emission_strength=1.15)

    # Recessed Floating Knife-Edge Acoustic Foot Plinth (Z = 0..0.034)
    add_rounded_panel(
        "arc_foot_rubber", 2.60, 0.30, 0.034, 0.11,
        axis='Z', location=(0, 0.03, 0.017), bevel_front=0.006, mat=m_rubber
    )

    # Sculpted Lower Architectural Blade Cap + Precision Brushed Trim (Z = 0.034..0.076)
    add_rounded_panel(
        "arc_bottom_cap", 3.34, 0.54, 0.038, 0.25,
        axis='Z', location=(0, 0.0, 0.053), bevel_front=0.010, mat=m_chassis
    )
    add_rounded_piping_loop(
        "arc_bot_brass_piping", 3.30, 0.52, 0.24, 0.0065,
        axis='Z', location=(0, 0.0, 0.074), mat=m_trim
    )

    # Continuous 270° Micro-Perforated Acoustic Mesh Wrap + Crisp Horizontal Machined Datum Line!
    add_rounded_panel(
        "arc_perf_grille_wrap", 3.31, 0.52, 0.246, 0.242,
        axis='Z', location=(0, 0.0, 0.197), bevel_front=0.012, mat=m_perf, scale_uv=2.4
    )
    add_rounded_piping_loop(
        "arc_mid_datum_brass", 3.32, 0.528, 0.245, 0.0038,
        axis='Z', location=(0, 0.0, 0.197), mat=m_trim
    )

    # Upper Architectural Extruded Cap + Precision Chamfer Rim (Z = 0.320..0.368)
    add_rounded_piping_loop(
        "arc_top_brass_piping", 3.30, 0.52, 0.24, 0.0065,
        axis='Z', location=(0, 0.0, 0.322), mat=m_trim
    )
    add_rounded_panel(
        "arc_top_cap", 3.34, 0.54, 0.044, 0.25,
        axis='Z', location=(0, 0.0, 0.345), bevel_front=0.012, mat=m_chassis
    )

    # Front Flush Machined 'ALPHA' Plaque + Surgical Hairline Status Diffuser
    add_alpha_monolith_badge("arc_front_badge", (0, -0.268, 0.197), width=0.34, height=0.066, m_trim=m_trim, m_dark=m_baffle)
    add_beveled_box("arc_status_led", (0.075, 0.008, 0.005), location=(0, -0.264, 0.114), bevel_width=0.0015, segments=1, mat=m_led)

    # Left & Right Up-Firing Dolby Atmos 3D Louvered Aluminum Waveguide Arrays (9 Real Angled Fins Each!)
    for ax in (-0.98, 0.98):
        add_rounded_panel(
            f"arc_atmos_well_baffle_{ax}", 0.62, 0.25, 0.012, 0.11,
            axis='Z', location=(ax, 0.0, 0.365), bevel_front=0.003, mat=m_baffle
        )
        add_rounded_piping_loop(
            f"arc_atmos_brass_rim_{ax}", 0.625, 0.255, 0.112, 0.0055,
            axis='Z', location=(ax, 0.0, 0.369), mat=m_trim
        )
        # 9 precision angled aluminum waveguide louvers directing height energy cleanly upward!
        for li in range(9):
            lx = ax - 0.22 + (li / 8.0) * 0.44
            fin_len = 0.195 if 1 <= li <= 7 else 0.14
            add_beveled_box(
                f"arc_atmos_louver_forged_metal_{ax}_{li}", (0.012, fin_len, 0.016),
                location=(lx, 0.0, 0.371), rotation=(0, 0.34 * (1 if ax > 0 else -1), 0),
                bevel_width=0.002, segments=2, mat=m_forged
            )

    # Center Top Machined Control Trough w/ Fluted Volume Cylinder & Chamfered Micro-Keys
    add_rounded_panel(
        "arc_top_ctrl_baffle", 0.66, 0.16, 0.010, 0.048,
        axis='Z', location=(0, -0.04, 0.367), bevel_front=0.002, mat=m_baffle
    )
    add_rounded_piping_loop(
        "arc_top_ctrl_brass_rim", 0.66, 0.16, 0.048, 0.004,
        axis='Z', location=(0, -0.04, 0.370), mat=m_trim
    )
    # Fluted precision machined aluminum roller cylinder
    add_cylinder(
        "arc_brass_vol_roller", 0.028, 0.135, vertices=36,
        location=(-0.13, -0.04, 0.373), rotation=(0, math.pi / 2, 0), bevel=0.004, mat=m_trim
    )
    for ri in range(7):
        rx = -0.18 + ri * 0.0165
        add_cylinder(
            f"arc_roller_ring_baffle_{ri}", 0.0295, 0.003, vertices=32,
            location=(rx, -0.04, 0.373), rotation=(0, math.pi / 2, 0), mat=m_baffle
        )
    for bx in (0.05, 0.14, 0.23):
        add_cylinder(f"arc_top_brass_btn_{bx}", 0.019, 0.010, vertices=28, location=(bx, -0.04, 0.373), bevel=0.0025, mat=m_trim)

    # Rear Recessed HDMI eARC Bay
    add_rounded_panel("arc_rear_io_bay", 0.72, 0.14, 0.02, 0.03, axis='Y', location=(0, 0.262, 0.16), bevel_front=0.003, mat=m_baffle)

    export_glb(os.path.join(MODELS_DIR, "arc_cinema_bar.glb"))


# ==============================================================================
# 4. ALPHA TERRA SUB — Sculpted Architectural Force-Cancelling Acoustic Monolith
# ==============================================================================
def build_terra_sub():
    clear_scene()
    m_chassis = make_mat("terra_chassis", (0.12, 0.13, 0.16), metallic=0.14, roughness=0.22, clearcoat=0.85)
    m_trim = make_mat("terra_brass", (0.80, 0.72, 0.58), metallic=0.94, roughness=0.20)
    m_forged = make_mat("terra_forged_metal", (0.68, 0.70, 0.74), metallic=0.92, roughness=0.26)
    m_baffle = make_mat("terra_baffle", (0.06, 0.065, 0.075), metallic=0.22, roughness=0.60)
    m_rubber = make_mat("terra_rubber", (0.05, 0.055, 0.06), metallic=0.0, roughness=0.88)
    m_cone = make_mat("terra_spun_copper", (0.76, 0.78, 0.82), metallic=0.92, roughness=0.24)
    m_led = make_mat("terra_led", (0.94, 0.90, 0.82), emission=(0.94, 0.90, 0.82), emission_strength=1.15)

    # Weighted Billet Decoupling Base w/ 14mm Architectural Shadow Gap (Z = 0..0.088)
    add_rounded_panel(
        "terra_base_rubber", 1.16, 0.60, 0.036, 0.14,
        axis='Z', location=(0, 0, 0.018), bevel_front=0.008, mat=m_rubber
    )
    add_rounded_panel(
        "terra_base_billet_baffle", 1.06, 0.52, 0.044, 0.12,
        axis='Z', location=(0, 0, 0.056), bevel_front=0.006, mat=m_baffle
    )
    add_rounded_piping_loop(
        "terra_base_brass_collar", 1.20, 0.63, 0.15, 0.0085,
        axis='Z', location=(0, 0, 0.044), mat=m_trim
    )

    # Sculpted Double-Chamfered Acoustic Monolith w/ Open Through-Portal (Z = 0.078..1.508)
    add_hollow_rounded_ring(
        "terra_monolith_ring",
        out_w=1.44, out_h=1.43, out_r=0.29,
        in_w=0.46, in_h=0.86, in_r=0.18,
        depth=0.78, axis='Y', location=(0, 0, 0.793), chamfer=0.064, mat=m_chassis, scale_uv=1.2
    )
    # Architectural Mid-Depth Perimeter Seam catching crisp grazing rim light along flanks & top!
    add_rounded_piping_loop(
        "terra_side_reveal_brass", 1.442, 1.432, 0.291, 0.0055,
        axis='Y', location=(0, 0.0, 0.793), mat=m_trim
    )

    # Front & Rear Stepped Machined Brushed-Alloy Portal Collars framing the Central Acoustic Raceway!
    for py in (-0.348, 0.348):
        add_rounded_piping_loop(
            f"terra_portal_brass_outer_{py}", 0.485, 0.885, 0.188, 0.011,
            axis='Y', location=(0, py, 0.793), mat=m_trim
        )
        add_rounded_piping_loop(
            f"terra_portal_forged_metal_inner_{py}", 0.452, 0.852, 0.175, 0.006,
            axis='Y', location=(0, py * 0.90, 0.793), mat=m_forged
        )

    # Dual Inward-Facing Opposing Sculpted Ribbed Spun-Alloy Racetrack Woofers inside the Central Slot!
    for sx in (-1, 1):
        wx = sx * 0.232
        add_hollow_rounded_ring(
            f"terra_racetrack_surround_{sx}",
            out_w=0.44, out_h=0.70, out_r=0.17,
            in_w=0.31, in_h=0.58, in_r=0.115,
            depth=0.032, axis='Y', location=(wx, 0, 0.793), chamfer=0.009, mat=m_rubber
        )
        s_obj = bpy.data.objects[f"terra_racetrack_surround_{sx}"]
        s_obj.rotation_euler = (0, 0, math.pi / 2)
        bpy.ops.object.select_all(action='DESELECT')
        s_obj.select_set(True)
        bpy.context.view_layer.objects.active = s_obj
        bpy.ops.object.transform_apply(rotation=True)

        # Spun-alloy opposing racetrack diaphragm visible inside the slot
        c_obj = add_rounded_panel(
            f"terra_racetrack_spun_copper_{sx}", 0.33, 0.60, 0.022, 0.115,
            axis='Y', location=(wx + sx * 0.016, 0, 0.793), bevel_front=0.006, mat=m_cone
        )
        c_obj.rotation_euler = (0, 0, math.pi / 2)
        bpy.ops.object.select_all(action='DESELECT')
        c_obj.select_set(True)
        bpy.context.view_layer.objects.active = c_obj
        bpy.ops.object.transform_apply(rotation=True)

        # 5 Precision Horizontal Acoustic Stiffening Ribs across each opposing woofer diaphragm!
        for ri in range(-2, 3):
            add_beveled_box(
                f"terra_rib_forged_metal_{sx}_{ri}", (0.012, 0.22, 0.014),
                location=(wx + sx * 0.002, 0.0, 0.793 + ri * 0.088),
                bevel_width=0.002, segments=2, mat=m_forged
            )

        # Vertical Brushed-Champagne Center Acoustic Spine Blade on each opposing driver
        b_obj = add_rounded_panel(
            f"terra_cone_brass_cap_{sx}", 0.11, 0.34, 0.016, 0.045,
            axis='Y', location=(wx - sx * 0.004, 0, 0.793), bevel_front=0.004, mat=m_trim
        )
        b_obj.rotation_euler = (0, 0, math.pi / 2)
        bpy.ops.object.select_all(action='DESELECT')
        b_obj.select_set(True)
        bpy.context.view_layer.objects.active = b_obj
        bpy.ops.object.transform_apply(rotation=True)

    # Discreet Front Lower Crest & Pinpoint Optical Slit
    add_alpha_monolith_badge("terra_front_badge", (0, -0.392, 0.215), width=0.30, height=0.060, m_trim=m_trim, m_dark=m_baffle)
    add_beveled_box("terra_led_slit", (0.007, 0.008, 0.036), location=(-0.47, -0.392, 0.793), bevel_width=0.0015, segments=1, mat=m_led)

    export_glb(os.path.join(MODELS_DIR, "terra_sub.glb"))


# ==============================================================================
# 5. ALPHA TITAN 800 — Monumental Architectural Pro-Audio Tower (ZERO RGB Karaoke Rings!)
# ==============================================================================
def build_titan_800():
    clear_scene()
    m_chassis = make_mat("titan_chassis", (0.17, 0.19, 0.23), metallic=0.88, roughness=0.26)
    m_trim = make_mat("titan_brass", (0.80, 0.72, 0.58), metallic=0.94, roughness=0.22)
    m_forged = make_mat("titan_forged_metal", (0.70, 0.73, 0.78), metallic=0.92, roughness=0.24)
    m_baffle = make_mat("titan_baffle", (0.06, 0.07, 0.08), metallic=0.24, roughness=0.58)
    m_rubber = make_mat("titan_rubber", (0.06, 0.06, 0.07), metallic=0.0, roughness=0.88)
    m_cone = make_mat("titan_cone", (0.12, 0.13, 0.15), metallic=0.26, roughness=0.46)
    m_spun = make_mat("titan_spun_copper", (0.78, 0.80, 0.85), metallic=0.94, roughness=0.22)
    m_led = make_mat("titan_led", (0.94, 0.90, 0.82), emission=(0.94, 0.90, 0.82), emission_strength=1.15)

    # Heavy Architectural Cast Plinth Base + Recessed Rear Transport Wheels (Z = 0..0.085)
    add_rounded_panel(
        "titan_rubber_base", 1.24, 0.92, 0.068, 0.13,
        axis='Z', location=(0, 0, 0.034), bevel_front=0.014, mat=m_rubber
    )
    add_rounded_piping_loop(
        "titan_base_brass_collar", 1.23, 0.91, 0.13, 0.008,
        axis='Z', location=(0, 0, 0.072), mat=m_trim
    )
    for wx in (-0.44, 0.44):
        add_cylinder(f"titan_wheel_rubber_{wx}", 0.082, 0.052, vertices=32, location=(wx, 0.42, 0.082), rotation=(0, math.pi / 2, 0), bevel=0.008, mat=m_rubber)

    # Monumental Chamfered Extruded-Aluminum Stage Monolith (1.22 W x 0.88 D x 2.26 H, Z = 0.074..2.334)
    add_hollow_rounded_ring(
        "titan_tower_shell",
        out_w=1.22, out_h=2.26, out_r=0.12,
        in_w=1.00, in_h=2.04, in_r=0.075,
        depth=0.88, axis='Y', location=(0, 0.02, 1.204), chamfer=0.038, mat=m_chassis, scale_uv=1.4
    )
    add_rounded_panel(
        "titan_rear_core", 1.04, 2.08, 0.56, 0.08,
        axis='Y', location=(0, 0.16, 1.204), bevel_front=0.006, mat=m_baffle
    )
    t_baffle = add_rounded_panel(
        "titan_front_baffle", 1.04, 2.08, 0.028, 0.08,
        axis='Y', location=(0, -0.322, 1.204), bevel_front=0.004, mat=m_baffle
    )
    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=0.332, depth=0.14, location=(0, -0.322, 0.74), rotation=(math.pi / 2, 0, 0))
    tc1 = bpy.context.active_object
    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=0.332, depth=0.14, location=(0, -0.322, 1.48), rotation=(math.pi / 2, 0, 0))
    tc2 = bpy.context.active_object
    tc_horn = add_rounded_panel("_t_cut_horn", 0.50, 0.22, 0.14, 0.048, axis='Y', location=(0, -0.322, 2.01))
    tc_port = add_rounded_panel("_t_cut_port", 0.52, 0.068, 0.14, 0.022, axis='Y', location=(0, -0.322, 0.25))
    for cutter in (tc1, tc2, tc_horn, tc_port):
        bpy.context.view_layer.objects.active = t_baffle
        mod = t_baffle.modifiers.new(name="CutTBaffle", type='BOOLEAN')
        mod.operation = 'DIFFERENCE'
        mod.solver = 'EXACT'
        mod.object = cutter
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.data.objects.remove(cutter, do_unlink=True)
    t_baffle.data.polygons.foreach_set("use_smooth", [False] * len(t_baffle.data.polygons))
    t_baffle.data.update()
    box_uv(t_baffle)

    # Architectural Machined Side Cooling Spine Fins & Deep Cast-Aluminum Carry Handles (Zero Clunky Rubber Bars!)
    for sx in (-1, 1):
        # Vertical machined structural spine channel
        add_beveled_box(
            f"titan_side_spine_baffle_{sx}", (0.022, 0.24, 1.88),
            location=(sx * 0.608, 0.02, 1.20), bevel_width=0.005, segments=2, mat=m_baffle
        )
        # 5 Precision machined aluminum vertical heatsink fins along each side flank
        for fi in range(-2, 3):
            add_beveled_box(
                f"titan_side_fin_forged_metal_{sx}_{fi}", (0.016, 0.018, 1.42),
                location=(sx * 0.618, 0.02 + fi * 0.046, 1.06), bevel_width=0.003, segments=2, mat=m_forged
            )
        # Cast billet recessed upper carry handle bar
        add_beveled_box(
            f"titan_handle_forged_metal_{sx}", (0.032, 0.26, 0.036),
            location=(sx * 0.616, 0.02, 1.92), bevel_width=0.008, segments=3, mat=m_forged
        )

    # Dual 8-Inch Flagship Long-Throw Woofers w/ 8-Bolt Machined Alloy Trim Rings & Solid Phase Plugs!
    # (100% ZERO cheap glowing karaoke rings!)
    for idx_w, wz in enumerate((0.74, 1.48)):
        build_reference_woofer(
            f"titan_wf_{idx_w}", (0, -0.325, wz), radius_outer=0.335, depth_cone=0.132,
            m_flange=m_baffle, m_surround=m_rubber, m_cone=m_spun, m_bolts=m_forged, m_phase_plug=m_trim, bolt_count=8
        )
        # Precision stepped CNC machined outer trim bezel
        add_lathe_profile(
            f"titan_brass_ring_{idx_w}",
            [(0.394, 0.020), (0.376, 0.020), (0.370, 0.012), (0.370, -0.006)],
            segments=64, location=(0, -0.336, wz), rotation=(math.pi / 2, 0, 0), mat=m_trim
        )

    # Twin Machined Vertical Structural Side Rails inside Baffle Aperture (Non-Glowing Forged Alloy!)
    for lx in (-0.435, 0.435):
        add_beveled_box(
            f"titan_baffle_rail_forged_metal_{lx}", (0.014, 0.022, 1.62),
            location=(lx, -0.342, 1.12), bevel_width=0.003, segments=2, mat=m_forged
        )

    # Upper Bi-Radial Constant-Directivity Compression Horn w/ 5 Acoustic Diffraction Vanes!
    add_hollow_rounded_ring(
        "titan_horn_flare",
        out_w=0.56, out_h=0.25, out_r=0.056,
        in_w=0.22, in_h=0.10, in_r=0.032,
        depth=0.095, axis='Y', location=(0, -0.322, 2.01), chamfer=0.018, mat=m_baffle
    )
    add_rounded_piping_loop("titan_horn_brass", 0.565, 0.255, 0.057, 0.0065, axis='Y', location=(0, -0.365, 2.01), mat=m_trim)
    for vx in (-0.12, -0.06, 0.0, 0.06, 0.12):
        add_beveled_box(
            f"titan_horn_vane_forged_metal_{vx}", (0.009, 0.075, 0.155),
            location=(vx, -0.330, 2.01), bevel_width=0.002, segments=2, mat=m_forged
        )

    # Lower Triple-Vane Laminar Bass-Reflex Port + Surgical Hairline Status Indicator
    add_hollow_rounded_ring(
        "titan_port_flare",
        out_w=0.58, out_h=0.105, out_r=0.038,
        in_w=0.50, in_h=0.056, in_r=0.020,
        depth=0.085, axis='Y', location=(0, -0.322, 0.25), chamfer=0.014, mat=m_baffle
    )
    for vx in (-0.13, 0.0, 0.13):
        add_beveled_box(
            f"titan_port_vane_forged_metal_{vx}", (0.009, 0.075, 0.056),
            location=(vx, -0.325, 0.25), bevel_width=0.002, segments=1, mat=m_forged
        )
    add_beveled_box("titan_status_led", (0.058, 0.008, 0.006), location=(0, -0.382, 1.035), bevel_width=0.0015, segments=1, mat=m_led)

    # Outer Perimeter Machined Frame Trim + Center 'ALPHA' Monolith Crest
    add_rounded_piping_loop("titan_grille_brass_piping", 1.00, 2.04, 0.076, 0.009, axis='Y', location=(0, -0.398, 1.204), mat=m_trim)
    add_alpha_monolith_badge("titan_center_badge", (0, -0.388, 1.11), width=0.38, height=0.074, m_trim=m_trim, m_dark=m_baffle)

    # Top Recessed Pro-Audio Control Console w/ Twin Large Knurled Billet Master Dials
    add_rounded_panel("titan_top_well", 0.94, 0.44, 0.020, 0.052, axis='Z', location=(0, -0.04, 2.332), bevel_front=0.004, mat=m_baffle)
    add_rounded_piping_loop("titan_top_brass_rim", 0.94, 0.44, 0.052, 0.005, axis='Z', location=(0, -0.04, 2.342), mat=m_trim)
    for kx in (-0.25, 0.25):
        add_knurled_dial(f"titan_main_dial_{kx}", (kx, -0.06, 2.342), radius=0.088, height=0.058, m_trim=m_trim, m_collar=m_forged, m_dark=m_baffle)
    for px in (-0.09, 0.0, 0.09):
        add_beveled_box(f"titan_fader_forged_metal_{px}", (0.042, 0.14, 0.016), location=(px, 0.04, 2.346), bevel_width=0.003, segments=2, mat=m_forged)

    export_glb(os.path.join(MODELS_DIR, "titan_800.glb"))


# ==============================================================================
# 6. ALPHA NOMAD PRO — Nordic Field Monolith (B&O Beosound × JBL Boombox Architecture)
# ==============================================================================
def build_nomad_pro():
    clear_scene()
    m_mesh = make_mat("nomad_chassis", (0.28, 0.36, 0.40), metallic=0.08, roughness=0.72)
    m_rubber = make_mat("nomad_rubber_bumper", (0.08, 0.085, 0.095), metallic=0.0, roughness=0.86)
    m_handle = make_mat("nomad_forged_metal", (0.74, 0.76, 0.80), metallic=0.92, roughness=0.24)
    m_grip = make_mat("nomad_grip_accent", (0.14, 0.15, 0.18), metallic=0.04, roughness=0.68)
    m_trim = make_mat("nomad_brass", (0.80, 0.83, 0.88), metallic=0.94, roughness=0.22)
    m_radiator = make_mat("nomad_spun_copper", (0.80, 0.82, 0.86), metallic=0.94, roughness=0.22)
    m_led = make_mat("nomad_led", (0.94, 0.96, 0.99), emission=(0.94, 0.96, 0.99), emission_strength=1.1)

    # Sculpted Acoustic Decoupling Base Foot (Z = 0..0.054)
    add_rounded_panel(
        "nomad_base_foot", 1.04, 0.36, 0.050, 0.11,
        axis='Z', location=(0, 0, 0.025), bevel_front=0.010, mat=m_rubber
    )
    add_rounded_piping_loop(
        "nomad_foot_brass_trim", 1.00, 0.33, 0.10, 0.005,
        axis='Z', location=(0, 0, 0.050), mat=m_trim
    )

    # Sculpted Tapered-Barrel Woven Acoustic Body (X = -0.70..+0.70, Z = 0.365)
    barrel_profile = [
        (0.0, -0.70),
        (0.286, -0.70),
        (0.314, -0.52),
        (0.334, -0.24),
        (0.340, 0.0),
        (0.334, 0.24),
        (0.314, 0.52),
        (0.286, 0.70),
        (0.0, 0.70),
    ]
    add_lathe_profile(
        "nomad_chassis_barrel", barrel_profile,
        segments=64, location=(0, 0, 0.365), rotation=(0, math.pi / 2, 0), mat=m_mesh
    )
    for sx in (-0.688, 0.688):
        add_lathe_profile(
            f"nomad_brass_collar_{sx}",
            [(0.298, -0.014), (0.298, 0.014), (0.282, 0.014)],
            segments=60, location=(sx, 0, 0.365), rotation=(0, math.pi / 2, 0), mat=m_trim
        )

    # Precision 12-Flute Machined Forged-Aluminum End-Bells + Concentric Spun Passive Bass Radiators!
    # (Replaces blocky rubber lugs with Leica lens-barrel radial architecture!)
    for sx in (-1, 1):
        add_lathe_profile(
            f"nomad_endbell_forged_metal_{sx}",
            [
                (0.242, -0.018),
                (0.302, -0.008),
                (0.310, 0.022),
                (0.296, 0.058),
                (0.258, 0.062),
                (0.236, 0.032),
            ],
            segments=60, location=(sx * 0.70, 0, 0.365), rotation=(0, sx * math.pi / 2, 0), mat=m_handle
        )
        # 12 fine precision-milled radial protective armor flutes
        for li in range(12):
            ang = (li / 12) * math.tau
            ly = math.cos(ang) * 0.298
            lz = 0.365 + math.sin(ang) * 0.298
            add_beveled_box(
                f"nomad_flute_rubber_{sx}_{li}", (0.048, 0.022, 0.024),
                location=(sx * 0.728, ly, lz), rotation=(ang, 0, 0),
                bevel_width=0.005, segments=2, mat=m_rubber
            )

        # Deep Half-Roll Elastomer Passive Radiator Surround + Stepped Concentric Spun-Alloy Disc!
        add_lathe_profile(
            f"nomad_pr_surround_{sx}",
            [(0.238, 0.028), (0.212, 0.048), (0.184, 0.022), (0.172, 0.030)],
            segments=52, location=(sx * 0.70, 0, 0.365), rotation=(0, sx * math.pi / 2, 0), mat=m_rubber
        )
        add_lathe_profile(
            f"nomad_pr_spun_copper_{sx}",
            [
                (0.0, 0.046),
                (0.072, 0.046),
                (0.082, 0.036),
                (0.140, 0.036),
                (0.152, 0.042),
                (0.174, 0.040),
                (0.174, 0.026),
            ],
            segments=56, location=(sx * 0.70, 0, 0.365), rotation=(0, sx * math.pi / 2, 0), mat=m_radiator
        )

    # Sculpted Forged-Aluminum Ergonomic Carry Arch + Stitched Soft-Touch Underside Grip
    bm_h = bmesh.new()
    bm_g = bmesh.new()
    steps = 40
    h_prof = [(-0.046, 0.0), (0.046, 0.0), (0.040, 0.028), (-0.040, 0.028)]
    g_prof = [(-0.040, -0.011), (0.040, -0.011), (0.044, 0.001), (-0.044, 0.001)]
    h_rings, g_rings = [], []

    for s in range(steps + 1):
        u = s / steps
        ang = u * math.pi
        hx = -0.64 * math.cos(ang)
        hz = 0.62 + 0.24 * math.sin(ang)
        tx = 0.64 * math.sin(ang)
        tz = 0.24 * math.cos(ang)
        tlen = max(1e-5, math.hypot(tx, tz))
        nx, nz = -tz / tlen, tx / tlen
        h_rings.append([bm_h.verts.new((hx + nx * pn, py, hz + nz * pn)) for py, pn in h_prof])
        if 5 <= s <= steps - 5:
            g_rings.append([bm_g.verts.new((hx + nx * pn, py, hz + nz * pn)) for py, pn in g_prof])

    for s in range(len(h_rings) - 1):
        for p in range(4):
            pn = (p + 1) % 4
            bm_h.faces.new((h_rings[s][p], h_rings[s][pn], h_rings[s + 1][pn], h_rings[s + 1][p]))
    bm_h.faces.new(list(reversed(h_rings[0])))
    bm_h.faces.new(h_rings[-1])
    h_obj = link_mesh_obj("nomad_forged_metal_handle", bm_h, mat=m_handle)
    bpy.ops.object.select_all(action='DESELECT')
    h_obj.select_set(True)
    bpy.context.view_layer.objects.active = h_obj
    bev = h_obj.modifiers.new("Bevel", 'BEVEL')
    bev.width = 0.006
    bev.segments = 2
    bev.limit_method = 'ANGLE'
    bpy.ops.object.modifier_apply(modifier="Bevel")

    for s in range(len(g_rings) - 1):
        for p in range(4):
            pn = (p + 1) % 4
            bm_g.faces.new((g_rings[s][p], g_rings[s][pn], g_rings[s + 1][pn], g_rings[s + 1][p]))
    bm_g.faces.new(list(reversed(g_rings[0])))
    bm_g.faces.new(g_rings[-1])
    link_mesh_obj("nomad_grip_accent_pad", bm_g, mat=m_grip)

    for sx in (-0.64, 0.64):
        add_beveled_box(
            f"nomad_forged_metal_pylon_{sx}", (0.090, 0.100, 0.145),
            location=(sx, 0, 0.59), rotation=(0, sx * -0.18, 0),
            bevel_width=0.016, segments=3, mat=m_handle
        )

    # Flush Machined Front 'ALPHA' Monolith Crest + Surgical Hairline Battery Slit
    add_alpha_monolith_badge("nomad_front_badge", (0, -0.342, 0.375), width=0.40, height=0.084, m_trim=m_trim, m_dark=m_rubber)
    add_beveled_box("nomad_battery_led", (0.14, 0.009, 0.006), location=(0, -0.324, 0.148), bevel_width=0.002, segments=1, mat=m_led)

    # Top Recessed Machined Control Terrace + Knurled Rotary Wheel + Tactile Pill Keys
    add_rounded_panel("nomad_top_strip", 0.54, 0.115, 0.016, 0.042, axis='Z', location=(0, 0, 0.704), bevel_front=0.004, mat=m_rubber)
    add_knurled_dial("nomad_joystick", (0, 0, 0.710), radius=0.044, height=0.032, m_trim=m_trim, m_collar=m_handle, m_dark=m_rubber)
    for bx in (-0.17, -0.10, 0.10, 0.17):
        add_cylinder(f"nomad_top_btn_{bx}", 0.018, 0.011, vertices=24, location=(bx, 0, 0.712), bevel=0.003, mat=m_trim)

    export_glb(os.path.join(MODELS_DIR, "nomad_pro.glb"))


# ==============================================================================
# 7. ALPHA PULSE GO — Precision CNC Pocket Instrument (Leica × B&O Beosound A1)
# ==============================================================================
def build_pulse_go():
    clear_scene()
    m_shell = make_mat("pulse_chassis", (0.36, 0.41, 0.34), metallic=0.45, roughness=0.40)
    m_perf = make_mat("pulse_perf_grille", (0.16, 0.17, 0.19), metallic=0.72, roughness=0.38)
    m_trim = make_mat("pulse_brass", (0.80, 0.70, 0.52), metallic=0.94, roughness=0.22)
    m_forged = make_mat("pulse_forged_metal", (0.72, 0.74, 0.78), metallic=0.92, roughness=0.24)
    m_rubber = make_mat("pulse_rubber", (0.07, 0.075, 0.08), metallic=0.0, roughness=0.88)
    m_led = make_mat("pulse_led", (0.94, 0.90, 0.80), emission=(0.94, 0.90, 0.80), emission_strength=1.2)

    # Low-Profile Decoupled Corner Pads (Z = 0..0.020)
    for fx in (-0.52, 0.52):
        for fy in (-0.16, 0.16):
            add_rounded_panel(f"pulse_foot_{fx}_{fy}", 0.16, 0.085, 0.020, 0.028, axis='Z', location=(fx, fy, 0.010), bevel_front=0.004, mat=m_rubber)

    # Slimmer, Sharper CNC-Milled Pocket Monolith Frame (W = 1.44, D = 0.50, H = 0.58, Z = 0.018..0.598)
    add_hollow_rounded_ring(
        "pulse_cnc_shell",
        out_w=1.44, out_h=0.58, out_r=0.13,
        in_w=1.26, in_h=0.41, in_r=0.068,
        depth=0.50, axis='Y', location=(0, 0, 0.308), chamfer=0.028, mat=m_shell, scale_uv=1.8
    )
    # Crisp CNC horizontal body parting seam catching specular rim along sides!
    add_rounded_piping_loop(
        "pulse_body_seam_forged_metal", 1.442, 0.582, 0.131, 0.0045,
        axis='Y', location=(0, 0.0, 0.308), mat=m_forged
    )
    add_rounded_panel("pulse_acoustic_core", 1.28, 0.43, 0.38, 0.068, axis='Y', location=(0, 0, 0.308), bevel_front=0.006, mat=m_rubber)

    # Front & Rear Micro-Perforated CNC Steel Grilles framed by Brushed Champagne Titanium Collars
    for sy in (-1, 1):
        add_rounded_piping_loop(
            f"pulse_brass_piping_{sy}", 1.25, 0.405, 0.066, 0.007,
            axis='Y', location=(0, sy * 0.214, 0.308), mat=m_trim
        )
        add_rounded_panel(
            f"pulse_perf_grille_{sy}", 1.24, 0.395, 0.022, 0.062,
            axis='Y', location=(0, sy * 0.204, 0.308), bevel_front=0.005, mat=m_perf, scale_uv=2.6
        )

    # Flush Machined 'ALPHA' Emblem on Front Perforated Grille
    add_alpha_monolith_badge("pulse_front_badge", (0, -0.220, 0.308), width=0.36, height=0.074, m_trim=m_trim, m_dark=m_rubber)

    # Top Recessed Machined Control Terrace: Larger Stepped Knurled Crown Wheel + Micro-Dot Charge Gauge
    add_rounded_panel("pulse_top_tray", 0.80, 0.20, 0.014, 0.048, axis='Z', location=(0, 0, 0.596), bevel_front=0.003, mat=m_rubber)
    add_rounded_piping_loop("pulse_top_tray_brass", 0.80, 0.20, 0.048, 0.0035, axis='Z', location=(0, 0, 0.602), mat=m_trim)
    add_knurled_dial("pulse_brass_joystick", (0.0, 0.0, 0.602), radius=0.058, height=0.036, m_trim=m_trim, m_collar=m_forged, m_dark=m_rubber)
    add_cylinder("pulse_bt_btn", 0.022, 0.012, vertices=28, location=(-0.24, 0, 0.604), bevel=0.003, mat=m_trim)

    # 6 Precision Recessed Warm-White Micro-Dot Battery Indicators
    for bi in range(6):
        bx = 0.15 + bi * 0.032
        add_cylinder(
            f"pulse_led_dot_{bi}", 0.008, 0.005, vertices=18,
            location=(bx, 0, 0.604), mat=m_led if bi < 5 else m_rubber
        )

    # Right-Shoulder CNC Billet Carabiner Lug + Woven Field Lanyard Loop w/ Brushed Crimp Clasp!
    add_cylinder(
        "pulse_brass_strap_peg", 0.034, 0.040, vertices=32,
        location=(0.732, 0, 0.445), rotation=(0, math.pi / 2, 0), bevel=0.005, mat=m_trim
    )
    add_cylinder(
        "pulse_crimp_forged_metal", 0.026, 0.058, vertices=24,
        location=(0.79, 0, 0.445), rotation=(0, math.pi / 2, 0), bevel=0.004, mat=m_forged
    )
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.115, minor_radius=0.020, major_segments=40, minor_segments=16,
        location=(0.85, 0, 0.445), rotation=(math.pi / 2, 0, 0)
    )
    strap = bpy.context.active_object
    strap.name = "pulse_rubber_strap"
    strap.scale = (1.20, 1.0, 0.68)
    bpy.ops.object.transform_apply(scale=True)
    set_smooth(strap)
    box_uv(strap)
    strap.data.materials.append(m_rubber)

    export_glb(os.path.join(MODELS_DIR, "pulse_go.glb"))


# ==============================================================================
# 8. ALPHA MAGNETIC ISO-DOCK & STRAP — CNC Solid-Billet Acoustic Pedestal & Field Strap
# ==============================================================================
def build_iso_dock():
    clear_scene()
    m_chassis = make_mat("dock_chassis", (0.12, 0.13, 0.16), metallic=0.88, roughness=0.26)
    m_trim = make_mat("dock_brass", (0.80, 0.72, 0.56), metallic=0.94, roughness=0.20)
    m_forged = make_mat("dock_forged_metal", (0.72, 0.74, 0.78), metallic=0.92, roughness=0.22)
    m_rubber = make_mat("dock_rubber_pad", (0.06, 0.065, 0.072), metallic=0.0, roughness=0.88)
    m_pin = make_mat("dock_pin_gold", (0.92, 0.78, 0.44), metallic=0.96, roughness=0.16)
    m_led = make_mat("dock_led_jewel", (0.94, 0.90, 0.80), emission=(0.94, 0.90, 0.80), emission_strength=1.2)

    # Undercut Floating Sorbothane Isolation Foot (Z = 0..0.032)
    add_lathe_profile(
        "dock_sorbothane_rubber",
        [(0.0, 0.0), (0.58, 0.0), (0.60, 0.026), (0.56, 0.032), (0.0, 0.032)],
        segments=72, location=(0, 0, 0), mat=m_rubber
    )
    # Heavy Stepped Billet Aluminum Body w/ Dramatic 45° Diamond-Cut Chamfer Crown (Z = 0.030..0.156)
    add_lathe_profile(
        "dock_billet_chassis",
        [
            (0.56, 0.030),
            (0.66, 0.044),
            (0.66, 0.116),
            (0.618, 0.156),
            (0.568, 0.156),
            (0.568, 0.138),
        ],
        segments=72, location=(0, 0, 0), mat=m_chassis
    )
    # Razor-Thin Brushed-Champagne Chamfer Accent Ring around Upper Crown
    add_lathe_profile(
        "dock_brass_crown_ring",
        [(0.662, 0.114), (0.620, 0.157), (0.606, 0.157), (0.648, 0.114)],
        segments=72, location=(0, 0, 0), mat=m_trim
    )

    # Flush Satin Landing Deck + 2 Precision Concentric Milled Sorbothane Damping Rings!
    add_cylinder("dock_top_deck", 0.572, 0.116, vertices=72, location=(0, 0, 0.088), mat=m_chassis)
    for r_out, r_in in [(0.48, 0.44), (0.31, 0.275)]:
        add_lathe_profile(
            f"dock_sorbothane_ring_rubber_{r_out}",
            [(r_out, 0.151), (r_in, 0.151), (r_in, 0.142), (r_out, 0.142)],
            segments=64, location=(0, 0, 0), mat=m_rubber
        )

    # Recessed Brushed-Alloy Magnetic Contact Island + 3 Spring-Loaded Gold Pogo Pins!
    add_lathe_profile(
        "dock_center_forged_metal_well",
        [(0.195, 0.150), (0.178, 0.150), (0.172, 0.144), (0.0, 0.144)],
        segments=56, location=(0, 0, 0), mat=m_forged
    )
    for px in (-0.088, 0.0, 0.088):
        add_cylinder(f"dock_pin_insulator_rubber_{px}", 0.028, 0.008, vertices=28, location=(px, 0, 0.148), mat=m_rubber)
        add_cylinder(f"dock_pin_brass_collar_{px}", 0.020, 0.012, vertices=28, location=(px, 0, 0.151), mat=m_trim)
        add_cylinder(f"dock_pin_pogo_{px}", 0.013, 0.026, vertices=28, location=(px, 0, 0.160), bevel=0.004, mat=m_pin)

    # Rear Precision Machined USB-C 45W PD Shroud + Front Pinpoint Charge Slit
    add_rounded_panel("dock_usbc_shroud_forged_metal", 0.16, 0.068, 0.06, 0.022, axis='Y', location=(0, 0.655, 0.078), bevel_front=0.004, mat=m_forged)
    add_beveled_box("dock_front_led", (0.11, 0.014, 0.009), location=(0, -0.660, 0.080), bevel_width=0.0025, segments=1, mat=m_led)

    # Sculpted Woven Carry Strap w/ CNC Machined Magnetic Quick-Release Clasp & Dual Hex Grommets!
    add_rounded_panel(
        "dock_strap_tab", 0.42, 0.135, 0.026, 0.055,
        axis='Z', location=(0.56, 0.50, 0.016), bevel_front=0.006, mat=m_rubber
    )
    bpy.data.objects["dock_strap_tab"].rotation_euler = (0, 0, -0.62)
    add_beveled_box(
        "dock_buckle_forged_metal", (0.15, 0.145, 0.036),
        location=(0.48, 0.43, 0.022), rotation=(0, 0, -0.62),
        bevel_width=0.006, segments=3, mat=m_forged
    )
    add_cylinder("dock_strap_brass_stud_a", 0.024, 0.042, vertices=28, location=(0.44, 0.40, 0.024), bevel=0.004, mat=m_trim)
    add_cylinder("dock_strap_brass_stud_b", 0.024, 0.042, vertices=28, location=(0.52, 0.46, 0.024), bevel=0.004, mat=m_trim)
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.19, minor_radius=0.022, major_segments=44, minor_segments=16,
        location=(0.74, 0.61, 0.022), rotation=(0, 0, -0.62)
    )
    loop = bpy.context.active_object
    loop.name = "dock_strap_loop"
    loop.scale = (1.16, 0.72, 0.85)
    bpy.ops.object.transform_apply(scale=True)
    set_smooth(loop)
    box_uv(loop)
    loop.data.materials.append(m_rubber)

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
    print("ALL 8 REDESIGNED MUSEUM-GRADE ALPHA INDUSTRIAL INSTRUMENTS GENERATED SUCCESSFULLY.")
