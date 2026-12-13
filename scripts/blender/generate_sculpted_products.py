r"""
ALPHA 2.0 — Authentic Commercial Speaker Industrial Design Pipeline (Blender 5.3)
Models all 8 ALPHA products directly on iconic real-world speaker engineering from
Marshall (Woburn III / Stanmore III, Heston, Emberton III), JBL (Authentics, Boombox 3,
PartyBox Stage 320, L82), Klipsch (The Sevens), and Sonos (Sub 4, Arc Ultra).

Zero boolean pole artifacts: uses clean manifold 2D rounded-loop extrusions, precision
lathe profiles, knurled rotary dials, woven/perforated grille planes, and recessed baffles.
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
    # Mark hard edges above sharp_deg so flat CNC faces stay optically flat while bevels catch crisp specular streaks
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bm.edges.ensure_lookup_table()
    thresh = math.radians(sharp_deg)
    for edge in bm.edges:
        if len(edge.link_faces) == 2:
            if edge.calc_face_angle(0.0) > thresh:
                edge.smooth = False
            else:
                edge.smooth = True
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    # Apply face-area WeightedNormal modifier so planar baffles never pillow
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
    """Returns CCW 2D points (u, v) for a rounded rectangle of full width w, height h, corner radius r."""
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
    """Creates a clean rounded-rectangle slab/panel oriented along 'Y' (front XZ plane) or 'Z' (horizontal XY plane)."""
    pts = rounded_rect_points(w, h, radius, corner_segs=12)
    n = len(pts)
    bm = bmesh.new()
    ht = thickness * 0.5
    bf = min(bevel_front, ht * 0.45, radius * 0.3)

    # 4 rings along extrusion for crisp chamfered edges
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
    """Creates a manifold rounded-rectangle frame/housing with a clean rounded-rectangle central opening (zero booleans!)."""
    segs = 14
    n = segs * 4
    hd = depth * 0.5
    ch = min(chamfer, hd * 0.35)

    # Slices from front (-hd) to rear (+hd)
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

    # Outer skin & inner tunnel skin
    for ri in range(len(z_slices) - 1):
        or0, or1 = outer_rings[ri], outer_rings[ri + 1]
        ir0, ir1 = inner_rings[ri], inner_rings[ri + 1]
        for i in range(n):
            ni = (i + 1) % n
            bm.faces.new((or0[i], or0[ni], or1[ni], or1[i]))
            bm.faces.new((ir0[ni], ir0[i], ir1[i], ir1[ni]))

    # Front (-hd) and Rear (+hd) annular bridge faces
    for i in range(n):
        ni = (i + 1) % n
        bm.faces.new((outer_rings[0][ni], outer_rings[0][i], inner_rings[0][i], inner_rings[0][ni]))
        bm.faces.new((outer_rings[-1][i], outer_rings[-1][ni], inner_rings[-1][ni], inner_rings[-1][i]))

    return link_mesh_obj(name, bm, location=location, mat=mat, scale_uv=scale_uv)


def add_rounded_piping_loop(name, w, h, r, pipe_r, axis='Y', location=(0, 0, 0), mat=None):
    """Sweeps a circular piping bead around a rounded-rectangle loop (Marshall brass piping!)."""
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
        # Outward in-plane normal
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


def add_knurled_brass_knob(prefix, location, radius=0.068, height=0.052, m_brass=None, m_led=None, m_dark=None):
    """Builds a real Marshall / JBL knurled brass rotary potentiometer dial with LED ring collar & pointer notch."""
    x, y, z = location
    if m_led:
        add_lathe_profile(
            f"{prefix}_led_ring",
            [(radius * 1.24, 0.002), (radius * 1.06, 0.002), (radius * 1.06, -0.002)],
            segments=40, location=(x, y, z), mat=m_led
        )
    if m_dark:
        add_cylinder(f"{prefix}_skirt_base", radius * 1.05, 0.010, vertices=40, location=(x, y, z + 0.005), mat=m_dark)

    # Knurled cylindrical brass body (28 tactile ridges around perimeter!)
    teeth = 28
    bm = bmesh.new()
    rings = []
    for z_off, scale_r in [(0.008, 1.0), (height - 0.008, 0.96)]:
        ring = []
        for i in range(teeth * 2):
            ang = (i / (teeth * 2)) * math.tau
            rr = radius * scale_r * (1.03 if i % 2 == 0 else 0.96)
            ring.append(bm.verts.new((rr * math.cos(ang), rr * math.sin(ang), z_off)))
        rings.append(ring)
    # Smooth chamfered cap
    cap_ring = []
    for i in range(teeth * 2):
        ang = (i / (teeth * 2)) * math.tau
        rr = radius * 0.84
        cap_ring.append(bm.verts.new((rr * math.cos(ang), rr * math.sin(ang), height)))
    rings.append(cap_ring)

    n_v = teeth * 2
    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        for i in range(n_v):
            ni = (i + 1) % n_v
            bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
    bm.faces.new(rings[-1])
    bm.faces.new(list(reversed(rings[0])))
    link_mesh_obj(f"{prefix}_brass_knob", bm, location=(x, y, z), mat=m_brass)

    # Indicator pointer line on top of knob
    if m_dark:
        add_beveled_box(
            f"{prefix}_pointer", (0.008, radius * 0.62, 0.004),
            location=(x, y - radius * 0.22, z + height + 0.001),
            bevel_width=0.001, segments=1, mat=m_dark
        )


def add_alpha_brass_badge(prefix, location, width=0.38, height=0.078, m_brass=None, m_dark=None):
    """Builds a raised brushed-brass Marshall/JBL heritage logo plate with real 3D extruded 'ALPHA' typography."""
    x, y, z = location
    if m_dark:
        add_rounded_panel(f"{prefix}_backing", width, height, 0.014, height * 0.28, axis='Y', location=(x, y, z), bevel_front=0.003, mat=m_dark)
    add_rounded_piping_loop(f"{prefix}_brass_frame", width, height, height * 0.28, 0.0045, axis='Y', location=(x, y - 0.006, z), mat=m_brass)

    # Real 3D extruded & beveled 'ALPHA' lettering converted cleanly to mesh!
    bpy.ops.object.text_add(location=(0, 0, 0), rotation=(math.pi / 2, 0, 0))
    txt_obj = bpy.context.active_object
    txt_obj.name = f"{prefix}_brass_text"
    td = txt_obj.data
    td.body = "ALPHA"
    td.align_x = 'CENTER'
    td.align_y = 'CENTER'
    td.size = height * 0.62
    td.space_character = 1.22
    td.extrude = 0.0055
    td.bevel_depth = 0.0012
    td.bevel_resolution = 1

    bpy.ops.object.select_all(action='DESELECT')
    txt_obj.select_set(True)
    bpy.context.view_layer.objects.active = txt_obj
    bpy.ops.object.convert(target='MESH')
    # Re-center text bounds accurately on (x, y - 0.009, z)
    bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
    txt_obj.location = (x, y - 0.009, z)
    set_smooth(txt_obj)
    box_uv(txt_obj)
    if m_brass:
        txt_obj.data.materials.append(m_brass)


def build_realistic_woofer(prefix, center_loc, radius_outer, depth_cone, m_flange, m_surround, m_cone, m_bolts=None, rotation=(math.pi / 2, 0, 0)):
    """Builds an authentic studio/stage woofer with bolted basket flange, half-roll rubber surround, concave cone & INVERTED concave dust cap (zero peg!)."""
    cx, cy, cz = center_loc
    # Outer cast basket flange
    add_lathe_profile(
        f"{prefix}_flange",
        [
            (radius_outer * 1.11, -0.006),
            (radius_outer * 1.11, 0.010),
            (radius_outer * 1.01, 0.014),
            (radius_outer * 0.98, 0.004),
            (radius_outer * 0.98, -0.010),
        ],
        segments=56, location=(cx, cy, cz), rotation=rotation, mat=m_flange
    )
    if m_bolts and abs(rotation[0] - math.pi / 2) < 0.1 and abs(rotation[2]) < 0.1:
        for bi in range(6):
            ang = (bi / 6) * math.tau + math.pi / 6
            bx = cx + math.cos(ang) * radius_outer * 1.055
            bz = cz + math.sin(ang) * radius_outer * 1.055
            add_cylinder(f"{prefix}_bolt_hex_{bi}", 0.012, 0.010, vertices=6, location=(bx, cy - 0.012, bz), rotation=(math.pi / 2, 0, 0), mat=m_bolts)

    # Half-roll elastomer surround
    r_in = radius_outer * 0.78
    add_lathe_profile(
        f"{prefix}_surround",
        [
            (radius_outer * 0.99, 0.002),
            (radius_outer * 0.94, 0.032),
            (radius_outer * 0.86, 0.036),
            (radius_outer * 0.81, 0.016),
            (r_in, -0.006),
        ],
        segments=56, location=(cx, cy, cz), rotation=rotation, mat=m_surround
    )
    # Concave cone + smooth inverted concave dome dust cap (ordered inner -> outer so normal faces outward!)
    cone_obj = add_lathe_profile(
        f"{prefix}_cone",
        [
            (0.0, -depth_cone * 0.86),
            (r_in * 0.22, -depth_cone * 0.82),
            (r_in * 0.36, -depth_cone * 0.70),
            (r_in * 0.44, -depth_cone * 0.84),
            (r_in * 0.74, -depth_cone * 0.40),
            (r_in + 0.005, -0.004),
        ],
        segments=56, location=(cx, cy, cz), rotation=rotation, mat=m_cone
    )
    # Centered polar UV mapping [0.02..0.98] so concentric spun-aluminum normal maps align dead-center with zero seam!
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
# 1. ALPHA MONOLITH 01 — Marshall Woburn III / Stanmore III × JBL Authentics
# ==============================================================================
def build_monolith_01():
    clear_scene()
    m_tolex = make_mat("alpha_chassis_tolex", (0.10, 0.095, 0.09), metallic=0.04, roughness=0.70)
    m_fret = make_mat("alpha_fret_grille", (0.38, 0.35, 0.31), metallic=0.06, roughness=0.86)
    m_brass = make_mat("alpha_brass", (0.82, 0.67, 0.39), metallic=0.92, roughness=0.24)
    m_baffle = make_mat("alpha_baffle", (0.07, 0.07, 0.075), metallic=0.20, roughness=0.68)
    m_rubber = make_mat("alpha_rubber", (0.08, 0.08, 0.08), metallic=0.03, roughness=0.88)
    m_led = make_mat("alpha_led_jewel", (0.98, 0.72, 0.32), emission=(0.98, 0.68, 0.28), emission_strength=1.5)

    # 4 Classic Marshall Rubber Amplifier Feet + Brushed-Brass Trim Collars (Z = 0..0.06)
    for fx in (-0.78, 0.78):
        for fy in (-0.36, 0.36):
            add_cylinder(f"amp_foot_rubber_{fx}_{fy}", 0.095, 0.042, vertices=36, location=(fx, fy, 0.021), bevel=0.008, mat=m_rubber)
            add_lathe_profile(
                f"amp_foot_brass_{fx}_{fy}",
                [(0.102, 0.040), (0.102, 0.058), (0.088, 0.058)],
                segments=36, location=(fx, fy, 0.0), mat=m_brass
            )

    # Outer Pebbled-Tolex Rounded Amplifier Cabinet Shell (W = 2.04, D = 1.10, H = 1.34, Z = 0.055..1.395)
    add_hollow_rounded_ring(
        "amp_tolex_wrap",
        out_w=2.04, out_h=1.34, out_r=0.16,
        in_w=1.80, in_h=1.10, in_r=0.09,
        depth=1.10, axis='Y', location=(0, 0.0, 0.725), chamfer=0.032, mat=m_tolex, scale_uv=1.8
    )
    # Recessed Inner Baffle Core closing the cabinet cleanly behind the front fret cloth
    add_rounded_panel(
        "amp_inner_core", 1.84, 1.14, 0.96, 0.10,
        axis='Y', location=(0, 0.055, 0.725), bevel_front=0.01, mat=m_baffle
    )

    # Gleaming Brushed-Brass Perimeter Piping framing the recessed front grille (-Y = -0.495)
    add_rounded_piping_loop(
        "amp_brass_piping", 1.79, 1.09, 0.088, 0.013,
        axis='Y', location=(0, -0.498, 0.725), mat=m_brass
    )

    # Salt-and-Pepper Woven Amplifier Fret Grille Cloth (Upper 86% of front opening)
    add_rounded_panel(
        "amp_fret_grille", 1.76, 0.94, 0.036, 0.065,
        axis='Y', location=(0, -0.482, 0.795), bevel_front=0.008, mat=m_fret, scale_uv=1.2
    )

    # Iconic Lower Brushed-Brass Heritage Valence Strip + Rivets + Amber Power Jewel!
    add_rounded_panel(
        "amp_lower_brass_strip", 1.76, 0.125, 0.024, 0.035,
        axis='Y', location=(0, -0.488, 0.248), bevel_front=0.005, mat=m_brass
    )
    add_beveled_box("amp_brass_divider_bar", (1.77, 0.022, 0.016), location=(0, -0.498, 0.316), bevel_width=0.003, segments=2, mat=m_brass)
    add_cylinder("amp_power_jewel_led", 0.016, 0.012, vertices=24, location=(0.74, -0.502, 0.248), rotation=(math.pi / 2, 0, 0), bevel=0.004, mat=m_led)

    # Centered Raised Brushed-Brass 'ALPHA' Script/Block Emblem on the Fret Cloth
    add_alpha_brass_badge("mono_badge", (0, -0.504, 0.83), width=0.48, height=0.098, m_brass=m_brass, m_dark=m_baffle)

    # Top Recessed Brushed-Brass Control Panel (Marshall Woburn III / JBL Authentics Signature!)
    add_rounded_panel(
        "top_control_well", 1.24, 0.38, 0.018, 0.045,
        axis='Z', location=(0, -0.18, 1.392), bevel_front=0.003, mat=m_baffle
    )
    add_rounded_panel(
        "top_brass_deck", 1.20, 0.34, 0.014, 0.040,
        axis='Z', location=(0, -0.18, 1.399), bevel_front=0.003, mat=m_brass
    )

    # 3 Heavy Knurled Brushed-Brass Rotary EQ Dials (VOLUME, BASS, TREBLE) w/ Amber LED Rings
    for idx, kx in enumerate((-0.34, -0.08, 0.18)):
        add_knurled_brass_knob(
            f"top_eq_{idx}", (kx, -0.18, 1.406),
            radius=0.068, height=0.052, m_brass=m_brass, m_led=m_led, m_dark=m_baffle
        )

    # Tactile Brass Source & Play/Pause Buttons + Mechanical Brass Power Toggle Switch!
    for bx in (-0.50, 0.36):
        add_cylinder(f"top_brass_btn_{bx}", 0.026, 0.018, vertices=28, location=(bx, -0.18, 1.410), bevel=0.004, mat=m_brass)

    # Classic Marshall Mechanical Brass Lever Power Toggle at Right of Control Deck (x = 0.49)
    add_cylinder("toggle_brass_nut", 0.032, 0.012, vertices=6, location=(0.49, -0.18, 1.410), mat=m_brass)
    add_cylinder("toggle_brass_collar", 0.020, 0.018, vertices=24, location=(0.49, -0.18, 1.418), mat=m_brass)
    bpy.ops.mesh.primitive_cone_add(
        vertices=24, radius1=0.010, radius2=0.018, depth=0.062,
        location=(0.49, -0.192, 1.448), rotation=(-0.32, 0, 0)
    )
    tog = bpy.context.active_object
    tog.name = "toggle_brass_lever"
    set_smooth(tog)
    box_uv(tog)
    tog.data.materials.append(m_brass)

    # Rear Recessed Amplifier Backplate + Dual Flared SlipStream Bass-Reflex Ports (+Y = +0.54)
    add_rounded_panel(
        "rear_backplate", 1.72, 1.02, 0.02, 0.06,
        axis='Y', location=(0, 0.542, 0.725), bevel_front=0.004, mat=m_baffle
    )
    for px in (-0.48, 0.48):
        add_lathe_profile(
            f"rear_port_flare_{px}",
            [(0.155, 0.008), (0.125, 0.002), (0.105, -0.06), (0.0, -0.06)],
            segments=44, location=(px, 0.550, 0.82), rotation=(-math.pi / 2, 0, 0), mat=m_baffle
        )

    export_glb(os.path.join(MODELS_DIR, "monolith_01.glb"))


# ==============================================================================
# 2. ALPHA REFERENCE DUO — Klipsch The Sevens × JBL L82 Studio Bookshelf Monitor
# ==============================================================================
def build_reference_duo():
    clear_scene()
    m_walnut = make_mat("duo_chassis", (0.34, 0.22, 0.14), metallic=0.05, roughness=0.44)
    m_baffle = make_mat("duo_baffle", (0.08, 0.08, 0.085), metallic=0.16, roughness=0.66)
    m_copper = make_mat("duo_spun_copper", (0.76, 0.52, 0.32), metallic=0.88, roughness=0.28)
    m_brass = make_mat("duo_brass", (0.82, 0.67, 0.39), metallic=0.92, roughness=0.24)
    m_rubber = make_mat("duo_rubber", (0.06, 0.06, 0.065), metallic=0.03, roughness=0.86)
    m_bolts = make_mat("duo_forged_metal", (0.45, 0.43, 0.40), metallic=0.88, roughness=0.30)

    # Studio Isolation Riser Base + Brushed-Brass Front Plinth Lip (Z = 0..0.075)
    add_beveled_box("duo_riser_base", (0.88, 0.68, 0.065), location=(0, 0.02, 0.0325), bevel_width=0.012, segments=3, mat=m_baffle)
    add_beveled_box("duo_riser_brass_lip", (0.88, 0.022, 0.018), location=(0, -0.322, 0.052), bevel_width=0.003, segments=2, mat=m_brass)

    # Sharp Chamfered Oiled-Walnut Studio Monitor Cabinet (0.98 W x 0.78 D x 1.44 H, Z = 0.065..1.505)
    add_hollow_rounded_ring(
        "duo_cabinet_shell",
        out_w=0.98, out_h=1.44, out_r=0.048,
        in_w=0.84, in_h=1.30, in_r=0.030,
        depth=0.78, axis='Y', location=(0, 0.0, 0.785), chamfer=0.022, mat=m_walnut, scale_uv=1.5
    )
    # Rear solid enclosure back behind the deep Tractrix horn & woofer cones (y = -0.16 .. +0.38)
    add_rounded_panel(
        "duo_rear_core", 0.86, 1.32, 0.54, 0.030,
        axis='Y', location=(0, 0.11, 0.785), bevel_front=0.004, mat=m_baffle
    )
    # Thin 0.025 front baffle faceplate at y = -0.328 with clean cutouts for Horn, Woofer & Slot Port!
    baffle_face = add_rounded_panel(
        "duo_front_baffle", 0.86, 1.32, 0.026, 0.030,
        axis='Y', location=(0, -0.322, 0.785), bevel_front=0.004, mat=m_baffle
    )
    # Cut Horn opening, Woofer opening, and Port opening through the flat baffle faceplate
    c_horn = add_rounded_panel("_cut_horn", 0.49, 0.27, 0.12, 0.042, axis='Y', location=(0, -0.322, 1.16))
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

    # 8 Exposed Forged Hex Baffle Screws around Perimeter
    for bx in (-0.37, 0.37):
        for bz in (0.19, 0.58, 0.98, 1.37):
            add_cylinder(f"duo_bolt_hex_{bx}_{bz}", 0.013, 0.010, vertices=6, location=(bx, -0.328, bz), rotation=(math.pi / 2, 0, 0), mat=m_bolts)

    # Upper 90°x90° Sculpted Tractrix Acoustic Horn Waveguide (Klipsch / JBL Studio Monitor Signature!)
    bm = bmesh.new()
    horn_slices = [
        (0.50, 0.28, 0.044, -0.334),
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

    # Brushed-Brass Horn Throat Ring & Titanium Compression Dome inside Horn
    add_rounded_piping_loop("duo_horn_brass_trim", 0.505, 0.285, 0.045, 0.006, axis='Y', location=(0, -0.333, 1.16), mat=m_brass)
    add_lathe_profile(
        "duo_comp_brass_ring",
        [(0.056, 0.006), (0.046, 0.006), (0.046, -0.006)],
        segments=36, location=(0, -0.256, 1.16), rotation=(math.pi / 2, 0, 0), mat=m_brass
    )
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.044, location=(0, -0.252, 1.16))
    dome = bpy.context.active_object
    dome.name = "duo_ti_dome_forged_metal"
    dome.scale = (1.0, 0.55, 1.0)
    bpy.ops.object.transform_apply(scale=True)
    set_smooth(dome)
    box_uv(dome)
    dome.data.materials.append(m_bolts)

    # Lower 6.5" Ribbed Spun-Copper Cerametallic Mid-Bass Woofer w/ Concave Dust Cap!
    build_realistic_woofer(
        "duo_wf", (0, -0.328, 0.62), radius_outer=0.315, depth_cone=0.115,
        m_flange=m_baffle, m_surround=m_rubber, m_cone=m_copper, m_bolts=m_bolts
    )
    add_lathe_profile(
        "duo_wf_brass_trim",
        [(0.354, 0.012), (0.344, 0.012), (0.344, 0.002)],
        segments=56, location=(0, -0.328, 0.62), rotation=(math.pi / 2, 0, 0), mat=m_brass
    )

    # Lower Flared Laminar Rectangular Slot Port + Corner Brass Badge
    add_hollow_rounded_ring(
        "duo_port_flare",
        out_w=0.52, out_h=0.075, out_r=0.028,
        in_w=0.46, in_h=0.036, in_r=0.016,
        depth=0.08, axis='Y', location=(0, -0.295, 0.195), chamfer=0.012, mat=m_baffle
    )
    add_rounded_panel("duo_corner_brass_badge", 0.13, 0.032, 0.010, 0.006, axis='Y', location=(0.28, -0.332, 0.195), bevel_front=0.002, mat=m_brass)

    export_glb(os.path.join(MODELS_DIR, "reference_duo.glb"))


# ==============================================================================
# 3. ALPHA ARC CINEMA BAR — Marshall Heston 120 × Sonos Arc Ultra × JBL Bar 1300X
# ==============================================================================
def build_arc_cinema_bar():
    clear_scene()
    m_chassis = make_mat("arc_chassis", (0.84, 0.81, 0.76), metallic=0.14, roughness=0.36)
    m_perf = make_mat("arc_perf_grille", (0.24, 0.23, 0.22), metallic=0.68, roughness=0.46)
    m_brass = make_mat("arc_brass", (0.82, 0.67, 0.39), metallic=0.92, roughness=0.24)
    m_baffle = make_mat("arc_baffle", (0.08, 0.08, 0.085), metallic=0.18, roughness=0.68)
    m_rubber = make_mat("arc_rubber", (0.07, 0.07, 0.07), metallic=0.03, roughness=0.88)
    m_led = make_mat("arc_led", (0.98, 0.74, 0.36), emission=(0.98, 0.72, 0.32), emission_strength=1.2)

    # Low-Profile Isolation Foot Pad (Z = 0..0.032)
    add_rounded_panel(
        "arc_foot_rubber", 2.48, 0.34, 0.032, 0.12,
        axis='Z', location=(0, 0.02, 0.016), bevel_front=0.005, mat=m_rubber
    )

    # Bottom Architectural Chassis Cap + Brushed-Brass Piping Line (Z = 0.032..0.072)
    add_rounded_panel(
        "arc_bottom_cap", 3.28, 0.52, 0.036, 0.24,
        axis='Z', location=(0, 0.0, 0.050), bevel_front=0.008, mat=m_chassis
    )
    add_rounded_piping_loop(
        "arc_bot_brass_piping", 3.25, 0.50, 0.23, 0.007,
        axis='Z', location=(0, 0.0, 0.070), mat=m_brass
    )

    # Continuous 270° Wrap-Around Micro-Perforated Acoustic Steel Grille Body (Z = 0.072..0.318)
    add_rounded_panel(
        "arc_perf_grille_wrap", 3.26, 0.505, 0.246, 0.235,
        axis='Z', location=(0, 0.0, 0.195), bevel_front=0.012, mat=m_perf, scale_uv=2.2
    )

    # Top Architectural Chassis Deck + Upper Brushed-Brass Piping Line (Z = 0.318..0.362)
    add_rounded_piping_loop(
        "arc_top_brass_piping", 3.25, 0.50, 0.23, 0.007,
        axis='Z', location=(0, 0.0, 0.320), mat=m_brass
    )
    add_rounded_panel(
        "arc_top_cap", 3.28, 0.52, 0.042, 0.24,
        axis='Z', location=(0, 0.0, 0.342), bevel_front=0.010, mat=m_chassis
    )

    # Discreet Front-Center Raised Brushed-Brass 'ALPHA' Badge + Status Micro-LED
    add_alpha_brass_badge("arc_front_badge", (0, -0.258, 0.195), width=0.34, height=0.068, m_brass=m_brass, m_dark=m_baffle)
    add_beveled_box("arc_status_led", (0.09, 0.008, 0.006), location=(0, -0.256, 0.112), bevel_width=0.002, segments=1, mat=m_led)

    # Left & Right Up-Firing Dolby Atmos Micro-Perforated Height Bays on Top Deck!
    for ax in (-0.96, 0.96):
        add_rounded_piping_loop(
            f"arc_atmos_brass_rim_{ax}", 0.56, 0.24, 0.11, 0.005,
            axis='Z', location=(ax, 0.0, 0.364), mat=m_brass
        )
        add_rounded_panel(
            f"arc_atmos_perf_grille_{ax}", 0.55, 0.23, 0.008, 0.105,
            axis='Z', location=(ax, 0.0, 0.363), bevel_front=0.002, mat=m_perf, scale_uv=2.8
        )

    # Center Top Flush Brushed-Brass Control Strip w/ Knurled Roller & Tactile Buttons
    add_rounded_panel(
        "arc_top_brass_strip", 0.62, 0.15, 0.008, 0.045,
        axis='Z', location=(0, -0.04, 0.365), bevel_front=0.002, mat=m_brass
    )
    add_cylinder(
        "arc_brass_vol_roller", 0.026, 0.095, vertices=32,
        location=(-0.14, -0.04, 0.369), rotation=(0, math.pi / 2, 0), bevel=0.004, mat=m_baffle
    )
    for bx in (0.04, 0.13, 0.22):
        add_cylinder(f"arc_top_brass_btn_{bx}", 0.018, 0.008, vertices=24, location=(bx, -0.04, 0.370), bevel=0.002, mat=m_baffle)

    # Rear Recessed HDMI eARC Bay (+Y = +0.25)
    add_rounded_panel("arc_rear_io_bay", 0.72, 0.14, 0.02, 0.03, axis='Y', location=(0, 0.252, 0.16), bevel_front=0.003, mat=m_baffle)

    export_glb(os.path.join(MODELS_DIR, "arc_cinema_bar.glb"))


# ==============================================================================
# 4. ALPHA TERRA SUB — Sonos Sub 4 × JBL Authentics Central-Portal Subwoofer
# ==============================================================================
def build_terra_sub():
    clear_scene()
    m_chassis = make_mat("terra_chassis", (0.09, 0.09, 0.095), metallic=0.16, roughness=0.28, clearcoat=0.30)
    m_brass = make_mat("terra_brass", (0.82, 0.67, 0.39), metallic=0.92, roughness=0.24)
    m_baffle = make_mat("terra_baffle", (0.06, 0.06, 0.065), metallic=0.18, roughness=0.68)
    m_rubber = make_mat("terra_rubber", (0.05, 0.05, 0.055), metallic=0.03, roughness=0.86)
    m_cone = make_mat("terra_cone", (0.12, 0.12, 0.125), metallic=0.20, roughness=0.52)
    m_led = make_mat("terra_led", (0.98, 0.74, 0.36), emission=(0.98, 0.72, 0.32), emission_strength=1.2)

    # Floating Recessed Isolation Base Plinth + Brushed-Brass Plinth Collar (Z = 0..0.075)
    add_rounded_panel(
        "terra_base_rubber", 1.18, 0.62, 0.048, 0.14,
        axis='Z', location=(0, 0, 0.024), bevel_front=0.008, mat=m_rubber
    )
    add_rounded_piping_loop(
        "terra_base_brass_collar", 1.22, 0.65, 0.15, 0.009,
        axis='Z', location=(0, 0, 0.058), mat=m_brass
    )

    # Iconic Sonos Sub 4 Rounded-Rectangle Monolith w/ Open Central Acoustic Slot (Z = 0.068..1.488)
    add_hollow_rounded_ring(
        "terra_monolith_ring",
        out_w=1.42, out_h=1.42, out_r=0.28,
        in_w=0.44, in_h=0.84, in_r=0.17,
        depth=0.76, axis='Y', location=(0, 0, 0.778), chamfer=0.055, mat=m_chassis, scale_uv=1.2
    )

    # Front & Rear Brushed-Brass Inner Portal Bezels framing the Central Acoustic Chamber!
    for py in (-0.345, 0.345):
        add_rounded_piping_loop(
            f"terra_portal_brass_{py}", 0.455, 0.855, 0.175, 0.0085,
            axis='Y', location=(0, py, 0.778), mat=m_brass
        )

    # Dual Inward-Facing Opposing Racetrack Force-Cancelling Woofers inside the Central Slot!
    for sx in (-1, 1):
        wx = sx * 0.222
        # Racetrack elastomer surround on inner slot wall
        add_hollow_rounded_ring(
            f"terra_racetrack_surround_{sx}",
            out_w=0.42, out_h=0.68, out_r=0.16,
            in_w=0.30, in_h=0.56, in_r=0.11,
            depth=0.028, axis='Y', location=(wx, 0, 0.778), chamfer=0.008, mat=m_rubber
        )
        # Rotate surround so it faces inward across X!
        s_obj = bpy.data.objects[f"terra_racetrack_surround_{sx}"]
        s_obj.rotation_euler = (0, 0, math.pi / 2)
        bpy.ops.object.select_all(action='DESELECT')
        s_obj.select_set(True)
        bpy.context.view_layer.objects.active = s_obj
        bpy.ops.object.transform_apply(rotation=True)

        # Inward-facing racetrack woofer cone
        c_obj = add_rounded_panel(
            f"terra_racetrack_cone_{sx}", 0.32, 0.58, 0.022, 0.11,
            axis='Y', location=(wx + sx * 0.018, 0, 0.778), bevel_front=0.006, mat=m_cone
        )
        c_obj.rotation_euler = (0, 0, math.pi / 2)
        bpy.ops.object.select_all(action='DESELECT')
        c_obj.select_set(True)
        bpy.context.view_layer.objects.active = c_obj
        bpy.ops.object.transform_apply(rotation=True)

        # Brushed-brass center dust plaque on each opposing driver
        b_obj = add_rounded_panel(
            f"terra_cone_brass_cap_{sx}", 0.14, 0.30, 0.012, 0.055,
            axis='Y', location=(wx + sx * 0.008, 0, 0.778), bevel_front=0.003, mat=m_brass
        )
        b_obj.rotation_euler = (0, 0, math.pi / 2)
        bpy.ops.object.select_all(action='DESELECT')
        b_obj.select_set(True)
        bpy.context.view_layer.objects.active = b_obj
        bpy.ops.object.transform_apply(rotation=True)

    # Discreet Front Lower-Left Status LED & Brushed-Brass 'ALPHA' Crest
    add_alpha_brass_badge("terra_front_badge", (0, -0.382, 0.205), width=0.30, height=0.062, m_brass=m_brass, m_dark=m_baffle)
    add_cylinder("terra_led_dot", 0.010, 0.008, vertices=20, location=(-0.46, -0.382, 0.778), rotation=(math.pi / 2, 0, 0), mat=m_led)

    export_glb(os.path.join(MODELS_DIR, "terra_sub.glb"))


# ==============================================================================
# 5. ALPHA TITAN 800 — JBL PartyBox Stage 320 / Ultimate × Marshall Stage Tower
# ==============================================================================
def build_titan_800():
    clear_scene()
    m_chassis = make_mat("titan_chassis", (0.11, 0.105, 0.10), metallic=0.14, roughness=0.52)
    m_perf = make_mat("titan_perf_grille", (0.20, 0.195, 0.19), metallic=0.68, roughness=0.46)
    m_brass = make_mat("titan_brass", (0.82, 0.67, 0.39), metallic=0.92, roughness=0.24)
    m_baffle = make_mat("titan_baffle", (0.07, 0.07, 0.075), metallic=0.18, roughness=0.68)
    m_rubber = make_mat("titan_rubber", (0.06, 0.06, 0.06), metallic=0.03, roughness=0.88)
    m_cone = make_mat("titan_cone", (0.13, 0.13, 0.135), metallic=0.22, roughness=0.50)
    m_copper = make_mat("titan_spun_copper", (0.76, 0.52, 0.32), metallic=0.86, roughness=0.30)
    m_light = make_mat("titan_light_guide", (0.98, 0.78, 0.42), emission=(0.96, 0.70, 0.32), emission_strength=1.45)

    # Rugged Molded Rubberized Base Bumper + Rear Transport Wheels (Z = 0..0.08)
    add_rounded_panel(
        "titan_rubber_base", 1.24, 0.92, 0.075, 0.14,
        axis='Z', location=(0, 0, 0.0375), bevel_front=0.015, mat=m_rubber
    )
    for wx in (-0.44, 0.44):
        add_cylinder(f"titan_wheel_rubber_{wx}", 0.085, 0.055, vertices=32, location=(wx, 0.42, 0.085), rotation=(0, math.pi / 2, 0), bevel=0.008, mat=m_rubber)

    # Heavy-Duty Beveled Stage Tower Enclosure (1.22 W x 0.88 D x 2.26 H, Z = 0.07..2.33)
    add_hollow_rounded_ring(
        "titan_tower_shell",
        out_w=1.22, out_h=2.26, out_r=0.14,
        in_w=1.00, in_h=2.04, in_r=0.09,
        depth=0.88, axis='Y', location=(0, 0.02, 1.20), chamfer=0.035, mat=m_chassis, scale_uv=1.4
    )
    add_rounded_panel(
        "titan_rear_core", 1.04, 2.08, 0.56, 0.09,
        axis='Y', location=(0, 0.16, 1.20), bevel_front=0.006, mat=m_baffle
    )
    t_baffle = add_rounded_panel(
        "titan_front_baffle", 1.04, 2.08, 0.028, 0.09,
        axis='Y', location=(0, -0.322, 1.20), bevel_front=0.004, mat=m_baffle
    )
    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=0.332, depth=0.14, location=(0, -0.322, 0.74), rotation=(math.pi / 2, 0, 0))
    tc1 = bpy.context.active_object
    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=0.332, depth=0.14, location=(0, -0.322, 1.48), rotation=(math.pi / 2, 0, 0))
    tc2 = bpy.context.active_object
    tc_horn = add_rounded_panel("_t_cut_horn", 0.48, 0.19, 0.14, 0.05, axis='Y', location=(0, -0.322, 2.00))
    tc_port = add_rounded_panel("_t_cut_port", 0.50, 0.06, 0.14, 0.02, axis='Y', location=(0, -0.322, 0.25))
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

    # Sculpted Side Armor Ribs & Recessed Side Carry Handles
    for sx in (-1, 1):
        add_rounded_panel(
            f"titan_side_handle_well_{sx}", 0.34, 0.14, 0.04, 0.05,
            axis='Y', location=(sx * 0.605, 0.02, 1.82), bevel_front=0.008, mat=m_rubber
        )
        bpy.data.objects[f"titan_side_handle_well_{sx}"].rotation_euler = (0, 0, math.pi / 2)
        for rz in (0.52, 0.86, 1.20, 1.54):
            add_beveled_box(f"titan_side_rib_{sx}_{rz}", (0.024, 0.56, 0.032), location=(sx * 0.612, 0.02, rz), bevel_width=0.006, segments=2, mat=m_rubber)

    # Dual 8-Inch High-Excursion Woofers + Signature JBL PartyBox Figure-8 Illuminated Light-Guide Rings!
    for wz in (0.74, 1.48):
        build_realistic_woofer(
            f"titan_wf_{wz}", (0, -0.325, wz), radius_outer=0.335, depth_cone=0.125,
            m_flange=m_baffle, m_surround=m_rubber, m_cone=m_cone
        )
        # Warm-Amber Illuminated Light-Guide Ring framing each 8" Woofer!
        add_lathe_profile(
            f"titan_light_guide_ring_{wz}",
            [(0.378, 0.018), (0.354, 0.018), (0.354, 0.002)],
            segments=56, location=(0, -0.338, wz), rotation=(math.pi / 2, 0, 0), mat=m_light
        )
        # Spun-copper trim bezel outside light ring
        add_lathe_profile(
            f"titan_brass_ring_{wz}",
            [(0.394, 0.020), (0.380, 0.020), (0.380, -0.006)],
            segments=56, location=(0, -0.338, wz), rotation=(math.pi / 2, 0, 0), mat=m_brass
        )

    # Vertical Side Light-Trail Bars inside Grille Cavity
    for lx in (-0.43, 0.43):
        add_beveled_box(f"titan_light_guide_bar_{lx}", (0.016, 0.016, 1.24), location=(lx, -0.342, 1.11), bevel_width=0.004, segments=2, mat=m_light)

    # Upper Compression Horn Tweeter + Lower SlipStream Bass Port
    add_hollow_rounded_ring(
        "titan_horn_flare",
        out_w=0.52, out_h=0.22, out_r=0.055,
        in_w=0.18, in_h=0.09, in_r=0.03,
        depth=0.08, axis='Y', location=(0, -0.32, 2.00), chamfer=0.016, mat=m_baffle
    )
    add_rounded_piping_loop("titan_horn_brass", 0.53, 0.23, 0.056, 0.006, axis='Y', location=(0, -0.355, 2.00), mat=m_brass)

    add_hollow_rounded_ring(
        "titan_port_flare",
        out_w=0.56, out_h=0.10, out_r=0.04,
        in_w=0.48, in_h=0.05, in_r=0.02,
        depth=0.08, axis='Y', location=(0, -0.32, 0.25), chamfer=0.014, mat=m_baffle
    )

    # Protective Outer Perimeter Perforated Steel Grille Frame + Center 'ALPHA' Brass Badge (-Y = -0.395)
    add_rounded_piping_loop("titan_grille_brass_piping", 0.99, 2.03, 0.088, 0.010, axis='Y', location=(0, -0.395, 1.20), mat=m_brass)
    add_alpha_brass_badge("titan_center_badge", (0, -0.385, 1.11), width=0.38, height=0.075, m_brass=m_brass, m_dark=m_baffle)

    # Top Recessed DJ / Live Performance Control Deck (Z = 2.33)
    add_rounded_panel("titan_top_well", 0.90, 0.42, 0.018, 0.05, axis='Z', location=(0, -0.04, 2.330), bevel_front=0.004, mat=m_baffle)
    add_rounded_panel("titan_top_brass_plate", 0.86, 0.38, 0.012, 0.045, axis='Z', location=(0, -0.04, 2.336), bevel_front=0.003, mat=m_brass)
    for kx in (-0.24, 0.24):
        add_knurled_brass_knob(f"titan_main_dial_{kx}", (kx, -0.06, 2.342), radius=0.078, height=0.046, m_brass=m_brass, m_led=m_light, m_dark=m_baffle)
    for px in (-0.08, 0.0, 0.08):
        add_cylinder(f"titan_dj_pad_{px}", 0.026, 0.014, vertices=24, location=(px, 0.05, 2.344), bevel=0.003, mat=m_rubber)

    export_glb(os.path.join(MODELS_DIR, "titan_800.glb"))


# ==============================================================================
# 6. ALPHA NOMAD PRO — JBL Boombox 3 / Charge 5 × Marshall Middleton Outdoor Boombox
# ==============================================================================
def build_nomad_pro():
    clear_scene()
    m_mesh = make_mat("nomad_chassis", (0.20, 0.27, 0.24), metallic=0.08, roughness=0.82)
    m_rubber = make_mat("nomad_rubber_bumper", (0.08, 0.08, 0.08), metallic=0.03, roughness=0.88)
    m_handle = make_mat("nomad_forged_metal", (0.56, 0.53, 0.49), metallic=0.88, roughness=0.28)
    m_grip = make_mat("nomad_grip_accent", (0.72, 0.35, 0.22), metallic=0.05, roughness=0.68)
    m_brass = make_mat("nomad_brass", (0.82, 0.67, 0.39), metallic=0.92, roughness=0.24)
    m_radiator = make_mat("nomad_spun_copper", (0.76, 0.62, 0.44), metallic=0.88, roughness=0.26)
    m_led = make_mat("nomad_led", (0.98, 0.74, 0.36), emission=(0.98, 0.72, 0.32), emission_strength=1.3)

    # Slatted Grippy Rubberized Base Foot (Z = 0..0.055, sits rock-solid flat at Z = 0!)
    add_rounded_panel(
        "nomad_base_foot", 1.02, 0.38, 0.052, 0.10,
        axis='Z', location=(0, 0, 0.026), bevel_front=0.010, mat=m_rubber
    )
    for sx in range(-4, 5):
        add_beveled_box(f"nomad_foot_slat_{sx}", (0.04, 0.34, 0.012), location=(sx * 0.10, 0, 0.006), bevel_width=0.002, segments=1, mat=m_rubber)

    # Sculpted Tapered-Barrel Woven Ballistic Acoustic Body (JBL Boombox 3 / Charge 5 Silhouette!)
    # Oriented along X (-0.70 .. +0.70), center at Z = 0.365
    barrel_profile = [
        (0.0, -0.70),
        (0.285, -0.70),
        (0.312, -0.52),
        (0.332, -0.24),
        (0.338, 0.0),
        (0.332, 0.24),
        (0.312, 0.52),
        (0.285, 0.70),
        (0.0, 0.70),
    ]
    add_lathe_profile(
        "nomad_chassis_barrel", barrel_profile,
        segments=64, location=(0, 0, 0.365), rotation=(0, math.pi / 2, 0), mat=m_mesh
    )
    # Apply chassis tint to thin end-rings framing the woven barrel!
    for sx in (-0.685, 0.685):
        add_lathe_profile(
            f"nomad_brass_collar_{sx}",
            [(0.296, -0.012), (0.296, 0.012), (0.280, 0.012)],
            segments=56, location=(sx, 0, 0.365), rotation=(0, math.pi / 2, 0), mat=m_brass
        )

    # Left & Right Rugged Silicone Bumper End-Caps + Pulsing Metallic Passive Bass Radiators (X = ±0.73)!
    for sx in (-1, 1):
        # Outer protective bumper ring with 6 notched impact lugs (JBL Boombox / Charge signature!)
        add_lathe_profile(
            f"nomad_bumper_cap_{sx}",
            [
                (0.245, -0.02),
                (0.298, -0.01),
                (0.308, 0.025),
                (0.292, 0.062),
                (0.252, 0.065),
                (0.232, 0.032),
            ],
            segments=56, location=(sx * 0.70, 0, 0.365), rotation=(0, sx * math.pi / 2, 0), mat=m_rubber
        )
        for li in range(6):
            ang = (li / 6) * math.tau
            ly = math.cos(ang) * 0.295
            lz = 0.365 + math.sin(ang) * 0.295
            add_beveled_box(
                f"nomad_bumper_lug_{sx}_{li}", (0.055, 0.048, 0.048),
                location=(sx * 0.735, ly, lz), rotation=(ang, 0, 0),
                bevel_width=0.010, segments=2, mat=m_rubber
            )

        # Deep Half-Roll Elastomer Passive-Radiator Surround + Brushed Spun-Alloy Passive Bass Disc!
        add_lathe_profile(
            f"nomad_pr_surround_{sx}",
            [(0.238, 0.028), (0.212, 0.046), (0.185, 0.022), (0.172, 0.030)],
            segments=48, location=(sx * 0.70, 0, 0.365), rotation=(0, sx * math.pi / 2, 0), mat=m_rubber
        )
        add_cylinder(
            f"nomad_pr_spun_copper_{sx}", 0.174, 0.018, vertices=48,
            location=(sx * 0.732, 0, 0.365), rotation=(0, sx * math.pi / 2, 0), bevel=0.005, mat=m_radiator
        )

    # Prominent Forged Metal Arch Carry Handle + Ribbed Terracotta Silicone Underside Grip (JBL Boombox 3 Icon!)
    bm_h = bmesh.new()
    bm_g = bmesh.new()
    steps = 36
    h_prof = [(-0.048, 0.0), (0.048, 0.0), (0.044, 0.026), (-0.044, 0.026)]
    g_prof = [(-0.042, -0.012), (0.042, -0.012), (0.046, 0.001), (-0.046, 0.001)]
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

    # Shoulder Handle Pylons connecting arch into barrel shoulders
    for sx in (-0.64, 0.64):
        add_beveled_box(
            f"nomad_forged_metal_pylon_{sx}", (0.095, 0.105, 0.14),
            location=(sx, 0, 0.59), rotation=(0, sx * -0.18, 0),
            bevel_width=0.016, segments=3, mat=m_handle
        )

    # Front Centered Bold Brushed-Brass 'ALPHA' Badge + Lower LED Battery Strip!
    add_alpha_brass_badge("nomad_front_badge", (0, -0.340, 0.375), width=0.42, height=0.092, m_brass=m_brass, m_dark=m_rubber)
    add_beveled_box("nomad_battery_led", (0.20, 0.010, 0.010), location=(0, -0.322, 0.145), bevel_width=0.003, segments=1, mat=m_led)

    # Top Waterproof Control Strip + Marshall-Style Knurled Brass Multi-Directional Knob!
    add_rounded_panel("nomad_top_strip", 0.52, 0.11, 0.016, 0.04, axis='Z', location=(0, 0, 0.702), bevel_front=0.004, mat=m_rubber)
    add_knurled_brass_knob("nomad_joystick", (0, 0, 0.708), radius=0.036, height=0.024, m_brass=m_brass, m_dark=m_rubber)
    for bx in (-0.16, -0.09, 0.09, 0.16):
        add_cylinder(f"nomad_top_btn_{bx}", 0.018, 0.010, vertices=20, location=(bx, 0, 0.710), bevel=0.003, mat=m_brass)

    export_glb(os.path.join(MODELS_DIR, "nomad_pro.glb"))


# ==============================================================================
# 7. ALPHA PULSE GO — Marshall Emberton III / Willen II Rugged Pocket Mini-Amp
# ==============================================================================
def build_pulse_go():
    clear_scene()
    m_shell = make_mat("pulse_chassis_tolex", (0.56, 0.24, 0.16), metallic=0.06, roughness=0.68)
    m_perf = make_mat("pulse_perf_grille", (0.22, 0.21, 0.20), metallic=0.68, roughness=0.46)
    m_brass = make_mat("pulse_brass", (0.82, 0.67, 0.39), metallic=0.92, roughness=0.24)
    m_rubber = make_mat("pulse_rubber", (0.08, 0.08, 0.08), metallic=0.03, roughness=0.88)
    m_led = make_mat("pulse_led", (0.98, 0.74, 0.36), emission=(0.98, 0.72, 0.32), emission_strength=1.4)

    # 4 Molded Rubber Mini-Amp Corner Pads (Z = 0..0.025)
    for fx in (-0.50, 0.50):
        for fy in (-0.20, 0.20):
            add_rounded_panel(f"pulse_foot_{fx}_{fy}", 0.18, 0.10, 0.024, 0.03, axis='Z', location=(fx, fy, 0.012), bevel_front=0.004, mat=m_rubber)

    # Thick Armored Pebbled-Silicone / Tolex Mini-Amp Wrap Shell (W = 1.38, D = 0.62, H = 0.66, Z = 0.02..0.68)
    add_hollow_rounded_ring(
        "pulse_silicone_shell",
        out_w=1.38, out_h=0.66, out_r=0.14,
        in_w=1.18, in_h=0.46, in_r=0.075,
        depth=0.62, axis='Y', location=(0, 0, 0.35), chamfer=0.028, mat=m_shell, scale_uv=1.8
    )
    # Inner Acoustic Core + Front & Rear Stereophonic Perforated Steel Mesh Grilles!
    add_rounded_panel("pulse_acoustic_core", 1.22, 0.50, 0.48, 0.075, axis='Y', location=(0, 0, 0.35), bevel_front=0.006, mat=m_rubber)

    for sy in (-1, 1):
        add_rounded_piping_loop(
            f"pulse_brass_piping_{sy}", 1.17, 0.45, 0.072, 0.007,
            axis='Y', location=(0, sy * 0.268, 0.35), mat=m_brass
        )
        add_rounded_panel(
            f"pulse_perf_grille_{sy}", 1.16, 0.44, 0.022, 0.068,
            axis='Y', location=(0, sy * 0.256, 0.35), bevel_front=0.005, mat=m_perf, scale_uv=2.4
        )

    # Centered Raised Brushed-Brass 'ALPHA' Emblem on Front Grille!
    add_alpha_brass_badge("pulse_front_badge", (0, -0.274, 0.35), width=0.38, height=0.082, m_brass=m_brass, m_dark=m_rubber)

    # Top Recessed Control Tray: Multi-Directional Knurled Brass Joystick + 10-Segment Amber Battery Gauge!
    add_rounded_panel("pulse_top_tray", 0.78, 0.22, 0.014, 0.05, axis='Z', location=(0, 0, 0.678), bevel_front=0.003, mat=m_rubber)
    add_knurled_brass_knob("pulse_brass_joystick", (0.0, 0.0, 0.684), radius=0.052, height=0.032, m_brass=m_brass, m_dark=m_rubber)
    add_cylinder("pulse_bt_btn", 0.020, 0.010, vertices=24, location=(-0.22, 0, 0.686), bevel=0.002, mat=m_brass)

    # 8-Segment Glowing Amber Battery Bar on Right of Top Deck (Marshall Emberton Signature!)
    for bi in range(8):
        bx = 0.14 + bi * 0.024
        add_beveled_box(
            f"pulse_led_seg_{bi}", (0.014, 0.034, 0.006),
            location=(bx, 0, 0.686), bevel_width=0.002, segments=1,
            mat=m_led if bi < 6 else m_rubber
        )

    # Right-Shoulder Brushed-Brass Guitar-Strap Button & Rugged Carry Strap Loop!
    add_cylinder(
        "pulse_brass_strap_peg", 0.032, 0.036, vertices=28,
        location=(0.702, 0, 0.52), rotation=(0, math.pi / 2, 0), bevel=0.005, mat=m_brass
    )
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.115, minor_radius=0.022, major_segments=36, minor_segments=16,
        location=(0.80, 0, 0.52), rotation=(math.pi / 2, 0, 0)
    )
    strap = bpy.context.active_object
    strap.name = "pulse_rubber_strap"
    strap.scale = (1.15, 1.0, 0.72)
    bpy.ops.object.transform_apply(scale=True)
    set_smooth(strap)
    box_uv(strap)
    strap.data.materials.append(m_rubber)

    export_glb(os.path.join(MODELS_DIR, "pulse_go.glb"))


# ==============================================================================
# 8. ALPHA MAGNETIC ISO-DOCK & STRAP — Slim Tolex & Brushed-Brass Charging Coaster
# ==============================================================================
def build_iso_dock():
    clear_scene()
    m_tolex = make_mat("dock_chassis_tolex", (0.12, 0.115, 0.11), metallic=0.05, roughness=0.68)
    m_brass = make_mat("dock_brass", (0.82, 0.67, 0.39), metallic=0.92, roughness=0.22)
    m_rubber = make_mat("dock_rubber_pad", (0.07, 0.07, 0.075), metallic=0.03, roughness=0.88)
    m_pin = make_mat("dock_pin_gold", (0.90, 0.76, 0.42), metallic=0.96, roughness=0.16)
    m_led = make_mat("dock_led_jewel", (0.98, 0.74, 0.36), emission=(0.98, 0.72, 0.32), emission_strength=1.3)

    # Ultra-Slim 18mm Real-Proportion Sorbothane Foot + Chamfered Brushed-Brass Outer Rim (Z = 0..0.135)
    add_lathe_profile(
        "dock_sorbothane_rubber",
        [(0.0, 0.0), (0.60, 0.0), (0.62, 0.024), (0.58, 0.028), (0.0, 0.028)],
        segments=64, location=(0, 0, 0), mat=m_rubber
    )
    add_lathe_profile(
        "dock_brass_bezel",
        [
            (0.58, 0.026),
            (0.65, 0.038),
            (0.65, 0.108),
            (0.615, 0.138),
            (0.575, 0.138),
            (0.575, 0.118),
        ],
        segments=72, location=(0, 0, 0), mat=m_brass
    )

    # Flush Pebbled-Tolex Speaker Landing Deck + Center Non-Slip Alignment Ring (Z = 0.122..0.134)
    add_cylinder("dock_tolex_deck", 0.578, 0.104, vertices=64, location=(0, 0, 0.078), mat=m_tolex)
    add_lathe_profile(
        "dock_rubber_align_ring",
        [(0.38, 0.136), (0.35, 0.136), (0.35, 0.128), (0.38, 0.128)],
        segments=56, location=(0, 0, 0), mat=m_rubber
    )
    add_lathe_profile(
        "dock_center_brass_ring",
        [(0.185, 0.135), (0.172, 0.135), (0.172, 0.128)],
        segments=48, location=(0, 0, 0), mat=m_brass
    )

    # 3 Spring-Loaded Gold-Plated Magnetic Pogo Pins + Collars
    for px in (-0.085, 0.0, 0.085):
        add_cylinder(f"dock_pin_brass_collar_{px}", 0.022, 0.010, vertices=24, location=(px, 0, 0.133), mat=m_brass)
        add_cylinder(f"dock_pin_pogo_{px}", 0.013, 0.022, vertices=24, location=(px, 0, 0.141), bevel=0.004, mat=m_pin)

    # Front Warm-Amber Charge Jewel LED embedded in the Brushed-Brass Rim
    add_beveled_box("dock_front_led", (0.14, 0.014, 0.012), location=(0, -0.648, 0.074), bevel_width=0.003, segments=1, mat=m_led)

    # Detachable Guitar-Amp Style Carry Strap w/ Brushed-Brass Clasp & Grommets beside Coaster
    add_rounded_panel(
        "dock_strap_tab", 0.36, 0.12, 0.024, 0.05,
        axis='Z', location=(0.58, 0.48, 0.014), bevel_front=0.005, mat=m_rubber
    )
    bpy.data.objects["dock_strap_tab"].rotation_euler = (0, 0, -0.62)
    add_cylinder("dock_strap_brass_stud", 0.032, 0.032, vertices=28, location=(0.48, 0.41, 0.018), bevel=0.005, mat=m_brass)
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.18, minor_radius=0.020, major_segments=40, minor_segments=14,
        location=(0.72, 0.58, 0.020), rotation=(0, 0, -0.62)
    )
    loop = bpy.context.active_object
    loop.name = "dock_strap_loop"
    loop.scale = (1.15, 0.72, 0.85)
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
    print("ALL 8 AUTHENTIC MARSHALL/JBL/KLIPSCH/SONOS ALPHA SPEAKERS GENERATED SUCCESSFULLY.")
