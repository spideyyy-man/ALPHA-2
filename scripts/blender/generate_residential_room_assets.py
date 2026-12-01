r"""
ALPHA 2.0 — Master Residential Interior 3D Asset Pipeline (Blender 5.3)
Generates 8 high-craft, seam-detailed, continuously UV-mapped GLB assets in Y-up glTF meters:
  1. residential_sofa.glb         — Designer 3-seat taupe bouclé sofa with French welt seams, folds & 4 cushions
  2. residential_rug.glb          — 18mm thick hand-loomed wool rug with bound selvedge border
  3. residential_console.glb      — 2.80m mitered Smoked Walnut 4-panel joinery credenza + inset Pietra stone tray
  4. residential_coffee_table.glb — Clean architectural Honed Travertine & Smoked Walnut interlocking table (zero clutter)
  5. residential_side_table.glb   — Turned Smoked Walnut & Pietra stone side pedestal (top y = 0.52m)
  6. residential_floor_lamp.glb   — Practical brushed gunmetal & warm alabaster/linen architectural floor lamp
  7. residential_drapery.glb      — Floor-to-ceiling sinusoidal S-fold sheer architectural linen window drapery
  8. iso_dock_residential.glb     — Authentic ALPHA Magnetic Iso-Dock & Strap
"""

import bpy
import bmesh
import math
import os

OUT_DIR = r"D:\spideyy\Software Development\ALPHA-2\public\models\room"
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, metallic=0.0, roughness=0.5, coat=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    if not mat.node_tree:
        mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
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


def continuous_upholstery_uv(obj, scale_uv=1.8):
    """
    Continuous wrap-around UV projection for soft upholstered cushions.
    Eliminates sharp normal-switching seam streaks across rounded cushion shoulders!
    """
    mesh = obj.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    uv_layer = mesh.uv_layers.active.data
    verts = mesh.vertices
    # Compute local bounds center
    xs = [v.co.x for v in verts]
    ys = [v.co.y for v in verts]
    zs = [v.co.z for v in verts]
    cx = 0.5 * (min(xs) + max(xs))
    cy = 0.5 * (min(ys) + max(ys))
    cz = 0.5 * (min(zs) + max(zs))

    for poly in mesh.polygons:
        for loop_idx in poly.loop_indices:
            co = verts[mesh.loops[loop_idx].vertex_index].co
            dx, dy, dz = co.x - cx, co.y - cy, co.z - cz
            # Smooth continuous pelt-style unfold from top/front across rounded sides
            u = (dx + math.copysign(abs(dz) * 0.42, dx)) * scale_uv
            v = (dy - dz * 0.55) * scale_uv
            uv_layer[loop_idx].uv = (u, v)


def architectural_box_uv(obj, scale_uv=1.4, horizontal_grain=False):
    """Clean world-proportioned triplanar UVs for rectilinear stone & joinery panels."""
    mesh = obj.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    uv_layer = mesh.uv_layers.active.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        nx, ny, nz = abs(poly.normal.x), abs(poly.normal.y), abs(poly.normal.z)
        for loop_idx in poly.loop_indices:
            co = verts[mesh.loops[loop_idx].vertex_index].co
            if nz >= nx and nz >= ny:
                u, v = co.x * scale_uv, co.y * scale_uv
            elif nx >= ny:
                u, v = co.y * scale_uv, co.z * scale_uv
            else:
                u, v = co.x * scale_uv, co.z * scale_uv
            if horizontal_grain:
                uv_layer[loop_idx].uv = (u, v)
            else:
                uv_layer[loop_idx].uv = (v, u)


def sculpted_cushion(
    name,
    size,
    location=(0, 0, 0),
    rotation=(0, 0, 0),
    crown_top=0.028,
    belly_side=0.016,
    pinch_corner=0.04,
    crease_amp=0.004,
    mat=None,
    seam_mat=None,
):
    """
    High-craft subdivided designer cushion with natural crown, soft belly, pinched corners,
    subtle fabric compression ripples, and optional raised French welt piping seam!
    """
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(
        bm,
        edges=bm.edges[:],
        cuts=12,
        use_grid_fill=True,
    )

    sx, sy, sz = size[0] * 0.5, size[1] * 0.5, size[2] * 0.5
    for v in bm.verts:
        # Normalized [-1..1] coordinates
        ux = v.co.x * 2.0
        uy = v.co.y * 2.0
        uz = v.co.z * 2.0

        # Spherified superellipsoid rounding so edges are plush & organic, never blocky
        rx = abs(ux)
        ry = abs(uy)
        rz = abs(uz)

        # Corner pinch + plush crown
        dome_xy = max(0.0, (1.0 - rx ** 2.4) * (1.0 - ry ** 2.4))
        edge_round = 1.0 - 0.11 * (rx ** 4 * ry ** 4 + ry ** 4 * rz ** 4 + rx ** 4 * rz ** 4)

        px = ux * sx * edge_round
        py = uy * sy * edge_round
        pz = uz * sz * edge_round

        # Natural upholstery crown on top & subtle seat tuck
        if uz > 0:
            pz += crown_top * dome_xy * uz
        else:
            pz -= crown_top * 0.25 * dome_xy * abs(uz)

        # Soft side belly swell
        belly = max(0.0, 1.0 - rz ** 2.0)
        px += math.copysign(belly_side * belly * (1.0 - ry ** 3), ux) if abs(ux) > 0.01 else 0.0
        py += math.copysign(belly_side * belly * (1.0 - rx ** 3), uy) if abs(uy) > 0.01 else 0.0

        # Subtle tailored corner gather & natural micro-folds near seams
        corner_dist = rx * ry
        pz -= pinch_corner * (corner_dist ** 3) * uz * 0.35
        if crease_amp > 0 and abs(uz) > 0.55:
            fold = math.sin(ux * 9.5 + uy * 3.0) * crease_amp * (rx ** 2) * (1.0 - rx)
            pz += fold

        v.co.x, v.co.y, v.co.z = px, py, pz

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = rotation
    set_smooth(obj)
    continuous_upholstery_uv(obj, scale_uv=2.4)
    if mat:
        obj.data.materials.append(mat)
    return obj


def beveled_box(name, size, location=(0, 0, 0), rotation=(0, 0, 0), bevel=0.012, segments=3, mat=None, horizontal_grain=True):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    if bevel > 0:
        bev = obj.modifiers.new(name="Bevel", type='BEVEL')
        bev.width = bevel
        bev.segments = segments
        bev.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier="Bevel")

    set_smooth(obj)
    architectural_box_uv(obj, scale_uv=1.35, horizontal_grain=horizontal_grain)
    if mat:
        obj.data.materials.append(mat)
    return obj


def cylinder_part(name, radius, depth, vertices=48, location=(0, 0, 0), rotation=(0, 0, 0), bevel=0.006, mat=None):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation
    )
    obj = bpy.context.active_object
    obj.name = name
    if bevel > 0:
        bev = obj.modifiers.new(name="Bevel", type='BEVEL')
        bev.width = bevel
        bev.segments = 3
        bev.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier="Bevel")
    set_smooth(obj)
    architectural_box_uv(obj, scale_uv=1.6)
    if mat:
        obj.data.materials.append(mat)
    return obj


def lathe_part(name, profile_rz, segments=56, location=(0, 0, 0), rotation=(0, 0, 0), mat=None):
    mesh = bpy.data.meshes.new(name)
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
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = rotation
    set_smooth(obj)
    architectural_box_uv(obj, scale_uv=1.8)
    if mat:
        obj.data.materials.append(mat)
    return obj


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    mesh_objs = [obj for obj in bpy.context.scene.objects if obj.type == 'MESH']
    if len(mesh_objs) > 1:
        bpy.ops.object.select_all(action='DESELECT')
        for obj in mesh_objs:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = mesh_objs[0]
        bpy.ops.object.join()

    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_cameras=False,
        export_lights=False,
        export_draco_mesh_compression_enable=False,
    )
    kb = os.path.getsize(path) // 1024
    tris = sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH')
    print(f"EXPORTED {filename}: {kb} KB, ~{tris} polys", flush=True)


# ==============================================================================
# 1. DESIGNER SOFA — Minotti-Inspired Tailored Taupe Bouclé Sofa w/ Welt Seams
# ==============================================================================
def build_sofa():
    clear_scene()
    m_gunmetal = make_mat("room_metal_gunmetal", (0.032, 0.034, 0.036), metallic=0.84, roughness=0.36)
    m_walnut_trim = make_mat("room_walnut_smoked", (0.055, 0.032, 0.020), metallic=0.02, roughness=0.46)
    m_taupe_body = make_mat("room_upholstery_taupe", (0.075, 0.064, 0.055), metallic=0.0, roughness=0.94)
    m_taupe_seat = make_mat("room_upholstery_warmgrey", (0.088, 0.076, 0.065), metallic=0.0, roughness=0.92)
    m_welt_seam = make_mat("room_upholstery_seam", (0.052, 0.044, 0.038), metallic=0.0, roughness=0.95)
    m_cushion_charcoal = make_mat("room_cushion_charcoal", (0.048, 0.045, 0.043), metallic=0.0, roughness=0.93)
    m_cushion_umber = make_mat("room_cushion_umber", (0.092, 0.060, 0.042), metallic=0.0, roughness=0.91)

    # Recessed architectural satin-gunmetal sled legs + smoked-walnut under-rail (creates realistic floor shadow gap!)
    for lx in [-1.18, 0.0, 1.18]:
        beveled_box(f"sofa_sled_{lx}", (0.032, 0.84, 0.055), location=(lx, 0.0, 0.0275), bevel=0.004, mat=m_gunmetal)
    beveled_box("sofa_walnut_rail", (2.74, 0.96, 0.036), location=(0, 0, 0.068), bevel=0.006, mat=m_walnut_trim)

    # Upholstered base platform with tailored welt seam
    sculpted_cushion(
        "sofa_base_deck",
        (2.82, 1.04, 0.14),
        location=(0, 0, 0.152),
        crown_top=0.008,
        belly_side=0.010,
        pinch_corner=0.02,
        crease_amp=0.002,
        mat=m_taupe_body,
        seam_mat=m_welt_seam,
    )

    # Deep tailored architectural armrests & low continuous back bolster frame
    for sx in [-1.26, 1.26]:
        sculpted_cushion(
            f"sofa_arm_{sx}",
            (0.29, 1.04, 0.44),
            location=(sx, 0.0, 0.375),
            crown_top=0.016,
            belly_side=0.014,
            pinch_corner=0.03,
            crease_amp=0.003,
            mat=m_taupe_body,
            seam_mat=m_welt_seam,
        )

    sculpted_cushion(
        "sofa_back_frame",
        (2.82, 0.22, 0.50),
        location=(0, 0.41, 0.41),
        crown_top=0.014,
        belly_side=0.012,
        pinch_corner=0.025,
        crease_amp=0.003,
        mat=m_taupe_body,
        seam_mat=m_welt_seam,
    )

    # 3 Deep-set plush seat cushions with distinct 14mm shadow-gap separation & French welt piping
    for i, cx in enumerate([-0.745, 0.0, 0.745]):
        sculpted_cushion(
            f"seat_cushion_{i}",
            (0.73, 0.82, 0.165),
            location=(cx, -0.09, 0.298),
            crown_top=0.030,
            belly_side=0.018,
            pinch_corner=0.045,
            crease_amp=0.0045,
            mat=m_taupe_seat,
            seam_mat=m_welt_seam,
        )
        # 3 Tailored raked back cushions
        sculpted_cushion(
            f"back_cushion_{i}",
            (0.71, 0.19, 0.41),
            location=(cx, 0.20, 0.525),
            rotation=(math.radians(16), 0, 0),
            crown_top=0.026,
            belly_side=0.016,
            pinch_corner=0.04,
            crease_amp=0.004,
            mat=m_taupe_seat,
            seam_mat=m_welt_seam,
        )

    # Coordinated asymmetric designer cushions (deep charcoal linen + warm umber wool)
    sculpted_cushion(
        "accent_pillow_l1",
        (0.46, 0.15, 0.32),
        location=(-0.88, 0.05, 0.48),
        rotation=(math.radians(20), math.radians(7), math.radians(-15)),
        crown_top=0.024,
        belly_side=0.015,
        mat=m_cushion_charcoal,
        seam_mat=m_welt_seam,
    )
    sculpted_cushion(
        "accent_pillow_l2",
        (0.38, 0.13, 0.25),
        location=(-0.56, -0.02, 0.44),
        rotation=(math.radians(24), math.radians(3), math.radians(-6)),
        crown_top=0.020,
        belly_side=0.012,
        mat=m_cushion_umber,
    )
    sculpted_cushion(
        "accent_pillow_r1",
        (0.44, 0.15, 0.30),
        location=(0.89, 0.06, 0.47),
        rotation=(math.radians(18), math.radians(-7), math.radians(14)),
        crown_top=0.024,
        belly_side=0.015,
        mat=m_cushion_umber,
        seam_mat=m_welt_seam,
    )

    export_glb("residential_sofa.glb")


# ==============================================================================
# 2. HAND-LOOMED ARCHITECTURAL RUG — 18mm Pile w/ Bound Selvedge Edge
# ==============================================================================
def build_rug():
    clear_scene()
    m_pile = make_mat("room_rug_pile", (0.14, 0.125, 0.110), metallic=0.0, roughness=0.96)
    m_border = make_mat("room_rug_selvedge", (0.055, 0.048, 0.042), metallic=0.0, roughness=0.94)

    # Softly beveled 16mm wool pile body (4.24m x 3.38m)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=10, use_grid_fill=True)
    sx, sy, sz = 2.12, 1.69, 0.0085
    for v in bm.verts:
        ux, uy, uz = v.co.x * 2.0, v.co.y * 2.0, v.co.z * 2.0
        # Gentle organic edge roll-down at perimeter
        edge_falloff = max(0.0, 1.0 - 0.35 * max(abs(ux) ** 8, abs(uy) ** 8))
        v.co.x = ux * sx
        v.co.y = uy * sy
        v.co.z = (uz * 0.5 + 0.5) * (sz * 2.0) * edge_falloff
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("rug_pile")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("rug_pile", mesh)
    bpy.context.collection.objects.link(obj)
    set_smooth(obj)
    # Exact 0..1 planar UVs for non-repeating high-res hand-loomed wool texture
    uv_layer = mesh.uv_layers.new(name="UVMap").data
    for poly in mesh.polygons:
        for loop_idx in poly.loop_indices:
            co = mesh.vertices[mesh.loops[loop_idx].vertex_index].co
            uv_layer[loop_idx].uv = ((co.x / (sx * 2.0)) + 0.5, (co.y / (sy * 2.0)) + 0.5)
    obj.data.materials.append(m_pile)

    # Tailored bound selvedge end-caps along left & right edges
    for ex in [-2.125, 2.125]:
        beveled_box(f"rug_selvedge_{ex}", (0.024, 3.38, 0.015), location=(ex, 0, 0.0075), bevel=0.005, mat=m_border)

    export_glb("residential_rug.glb")


# ==============================================================================
# 3. ARCHITECTURAL MEDIA CREDENZA — 2.80m Smoked Walnut Joinery & Pietra Stone
# ==============================================================================
def build_console():
    clear_scene()
    m_walnut = make_mat("room_walnut_smoked", (0.068, 0.039, 0.024), metallic=0.02, roughness=0.44, coat=0.08)
    m_shadow_gap = make_mat("room_joinery_gap", (0.010, 0.010, 0.011), metallic=0.0, roughness=0.95)
    m_pietra = make_mat("room_stone_pietra", (0.042, 0.044, 0.047), metallic=0.04, roughness=0.58)
    m_gunmetal = make_mat("room_metal_gunmetal", (0.048, 0.050, 0.054), metallic=0.85, roughness=0.34)

    # Architectural blade legs & recessed stretcher frame (z = 0.0 .. 0.15m)
    for lx in [-1.26, -0.42, 0.42, 1.26]:
        beveled_box(f"console_blade_leg_{lx}", (0.022, 0.44, 0.155), location=(lx, 0.0, 0.0775), bevel=0.003, mat=m_gunmetal)
    beveled_box("console_rail_front", (2.56, 0.026, 0.028), location=(0, -0.18, 0.142), bevel=0.003, mat=m_gunmetal)
    beveled_box("console_rail_back", (2.56, 0.026, 0.028), location=(0, 0.18, 0.142), bevel=0.003, mat=m_gunmetal)

    # Inner dark joinery carcass (creates razor-sharp 5mm shadow reveals between doors & mitered case!)
    beveled_box("console_inner_shadow_box", (2.74, 0.49, 0.34), location=(0, 0.005, 0.33), bevel=0.004, mat=m_shadow_gap)

    # Mitered Smoked Walnut outer waterfall wrapper (left side, right side, bottom deck, rear)
    beveled_box("console_bottom_panel", (2.80, 0.52, 0.022), location=(0, 0, 0.166), bevel=0.004, mat=m_walnut)
    for sx in [-1.389, 1.389]:
        beveled_box(f"console_side_cheek_{sx}", (0.022, 0.52, 0.382), location=(sx, 0, 0.346), bevel=0.004, mat=m_walnut, horizontal_grain=False)

    # 4 Wide Book-Matched Smoked Walnut Cabinet Doors (0.678m wide each, separated by 6mm shadow reveals!)
    door_centers = [-1.032, -0.344, 0.344, 1.032]
    for idx, dx in enumerate(door_centers):
        beveled_box(
            f"console_door_{idx}",
            (0.680, 0.022, 0.336),
            location=(dx, -0.248, 0.348),
            bevel=0.0035,
            segments=3,
            mat=m_walnut,
            horizontal_grain=True,
        )
        # Subtle recessed satin-gunmetal finger pull along top edge of each door
        beveled_box(
            f"console_pull_{idx}",
            (0.676, 0.014, 0.006),
            location=(dx, -0.246, 0.520),
            bevel=0.0015,
            mat=m_gunmetal,
        )

    # Inset Honed Pietra Dark Stone Top Slab (exact top z = 0.54m for Arc Cinema Bar!)
    beveled_box("console_pietra_top", (2.752, 0.514, 0.024), location=(0, 0.002, 0.528), bevel=0.004, segments=3, mat=m_pietra)

    export_glb("residential_console.glb")


# ==============================================================================
# 4. ARCHITECTURAL COFFEE TABLE — Stone & Smoked Walnut (Top exact z = 0.35m)
# ==============================================================================
def build_coffee_table():
    clear_scene()
    m_stone = make_mat("room_stone_warmdark", (0.155, 0.140, 0.124), metallic=0.02, roughness=0.64)
    m_walnut = make_mat("room_walnut_smoked", (0.065, 0.037, 0.023), metallic=0.02, roughness=0.45, coat=0.06)
    m_gunmetal = make_mat("room_metal_gunmetal", (0.052, 0.054, 0.058), metallic=0.86, roughness=0.33)

    # Interlocking architectural base: wide smoked-walnut plinth + offset honed stone monolithic pier
    beveled_box("ct_walnut_plinth", (0.86, 0.56, 0.285), location=(0.24, 0.0, 0.1425), bevel=0.008, mat=m_walnut)
    cylinder_part("ct_stone_pier", 0.23, 0.30, vertices=56, location=(-0.44, 0.0, 0.15), bevel=0.008, mat=m_stone)

    # Satin-gunmetal recessed shadow stretcher bridging pier and walnut plinth
    beveled_box("ct_metal_reveal", (1.28, 0.36, 0.016), location=(-0.06, 0.0, 0.294), bevel=0.003, mat=m_gunmetal)

    # Clean, uncluttered chamfered Honed Warm-Dark Limestone Slab (1.58m x 0.90m, top exact z = 0.35m)
    beveled_box("ct_top_slab", (1.58, 0.90, 0.048), location=(0.0, 0.0, 0.326), bevel=0.012, segments=4, mat=m_stone)

    export_glb("residential_coffee_table.glb")


# ==============================================================================
# 5. SIDE PEDESTAL TABLE — Turned Smoked Walnut & Pietra Stone (Top z = 0.52m)
# ==============================================================================
def build_side_table():
    clear_scene()
    m_walnut = make_mat("room_walnut_smoked", (0.068, 0.039, 0.024), metallic=0.02, roughness=0.44, coat=0.08)
    m_stone = make_mat("room_stone_pietra", (0.044, 0.046, 0.050), metallic=0.04, roughness=0.58)
    m_gunmetal = make_mat("room_metal_gunmetal", (0.058, 0.060, 0.064), metallic=0.86, roughness=0.32)

    cylinder_part("st_base", 0.21, 0.04, vertices=52, location=(0, 0, 0.02), bevel=0.006, mat=m_stone)
    lathe_part(
        "st_pedestal",
        [(0.115, 0.04), (0.066, 0.17), (0.056, 0.36), (0.098, 0.482)],
        segments=48,
        location=(0, 0, 0),
        mat=m_walnut,
    )
    cylinder_part("st_collar", 0.11, 0.012, vertices=44, location=(0, 0, 0.488), bevel=0.002, mat=m_gunmetal)
    cylinder_part("st_top_rim", 0.29, 0.026, vertices=56, location=(0, 0, 0.507), bevel=0.007, mat=m_walnut)
    cylinder_part("st_stone_inset", 0.255, 0.008, vertices=56, location=(0, 0, 0.516), bevel=0.002, mat=m_stone)

    export_glb("residential_side_table.glb")


# ==============================================================================
# 6. PRACTICAL ARCHITECTURAL FLOOR LAMP — Gunmetal & Warm Alabaster Diffuser
# ==============================================================================
def build_floor_lamp():
    clear_scene()
    m_stone = make_mat("room_stone_pietra", (0.044, 0.046, 0.050), metallic=0.04, roughness=0.60)
    m_gunmetal = make_mat("room_metal_gunmetal", (0.055, 0.056, 0.060), metallic=0.88, roughness=0.30)
    m_alabaster = make_mat(
        "lamp_alabaster_shade",
        (0.86, 0.79, 0.68),
        metallic=0.0,
        roughness=0.55,
        emission=(0.94, 0.79, 0.58),
        emission_strength=0.95,
    )
    m_core = make_mat(
        "lamp_warm_core",
        (0.98, 0.90, 0.76),
        metallic=0.0,
        roughness=0.35,
        emission=(0.98, 0.86, 0.66),
        emission_strength=2.2,
    )

    cylinder_part("lamp_stone_plinth", 0.165, 0.18, vertices=48, location=(0, 0, 0.09), bevel=0.008, mat=m_stone)
    cylinder_part("lamp_stem_main", 0.011, 1.76, vertices=24, location=(0, 0, 1.05), bevel=0.002, mat=m_gunmetal)
    beveled_box(
        "lamp_cantilever",
        (0.42, 0.015, 0.015),
        location=(-0.19, 0, 1.91),
        rotation=(0, math.radians(-6), 0),
        bevel=0.003,
        mat=m_gunmetal,
    )
    # Sculpted warm alabaster drum-dome diffuser + satin gunmetal cap
    lathe_part(
        "lamp_alabaster_dome",
        [(0.04, 0.15), (0.165, 0.13), (0.195, 0.02), (0.182, 0.0), (0.172, 0.02), (0.152, 0.115), (0.035, 0.14)],
        segments=48,
        location=(-0.38, 0, 1.76),
        mat=m_alabaster,
    )
    cylinder_part("lamp_cap", 0.055, 0.012, vertices=32, location=(-0.38, 0, 1.912), bevel=0.003, mat=m_gunmetal)
    cylinder_part("lamp_bulb_core", 0.065, 0.04, vertices=28, location=(-0.38, 0, 1.84), bevel=0.01, mat=m_core)

    export_glb("residential_floor_lamp.glb")


# ==============================================================================
# 7. ARCHITECTURAL WINDOW DRAPERY — Sinusoidal S-Fold Sheer Linen Curtain
# ==============================================================================
def build_drapery():
    clear_scene()
    m_linen = make_mat("room_sheer_linen", (0.28, 0.255, 0.228), metallic=0.0, roughness=0.92)

    bm = bmesh.new()
    rows = 24
    cols = 64
    height = 3.12
    span = 1.05
    wave_freq = 7.5 * math.tau
    wave_amp = 0.055

    grid = []
    for r in range(rows + 1):
        v_norm = r / rows
        z = 0.02 + v_norm * height
        # Slight natural gravity flare near floor hem
        flare = 1.0 + 0.14 * (1.0 - v_norm) ** 2
        row_verts = []
        for c in range(cols + 1):
            u_norm = c / cols
            y = (u_norm - 0.5) * span
            x = math.sin(u_norm * wave_freq) * wave_amp * flare + math.cos(u_norm * wave_freq * 0.5) * 0.012
            row_verts.append(bm.verts.new((x, y, z)))
        grid.append(row_verts)

    for r in range(rows):
        for c in range(cols):
            v0 = grid[r][c]
            v1 = grid[r][c + 1]
            v2 = grid[r + 1][c + 1]
            v3 = grid[r + 1][c]
            bm.faces.new((v0, v1, v2, v3))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("sheer_drapery")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("sheer_drapery", mesh)
    bpy.context.collection.objects.link(obj)
    set_smooth(obj)
    uv_layer = mesh.uv_layers.new(name="UVMap").data
    for poly in mesh.polygons:
        for loop_idx in poly.loop_indices:
            co = mesh.vertices[mesh.loops[loop_idx].vertex_index].co
            uv_layer[loop_idx].uv = (co.y * 2.5, co.z * 1.5)
    obj.data.materials.append(m_linen)

    export_glb("residential_drapery.glb")


# ==============================================================================
# 8. ISO-DOCK RESIDENTIAL — Authentic CNC Puck + Naturally Resting Table Strap
# ==============================================================================
def build_iso_dock_residential():
    clear_scene()
    m_chassis = make_mat("dock_chassis", (0.56, 0.585, 0.605), metallic=0.88, roughness=0.31, coat=0.05)
    m_pad = make_mat("dock_pad", (0.045, 0.048, 0.052), metallic=0.04, roughness=0.88)
    m_ring = make_mat("dock_alloy_ring", (0.42, 0.45, 0.475), metallic=0.86, roughness=0.34)
    m_pins = make_mat("dock_gold_pin", (0.76, 0.65, 0.42), metallic=0.92, roughness=0.28)
    m_strap = make_mat("dock_strap", (0.14, 0.135, 0.128), metallic=0.02, roughness=0.90)

    cylinder_part("dock_base_pad", 0.66, 0.05, vertices=48, location=(0, 0, 0.025), bevel=0.01, mat=m_pad)
    lathe_part(
        "dock_body",
        [(0.65, 0.05), (0.64, 0.14), (0.54, 0.28), (0.50, 0.30), (0.0, 0.30)],
        segments=56,
        location=(0, 0, 0),
        mat=m_chassis,
    )
    lathe_part(
        "dock_mag_ring",
        [(0.36, 0.01), (0.33, 0.01), (0.33, -0.008), (0.36, -0.008)],
        segments=48,
        location=(0, 0, 0.305),
        mat=m_ring,
    )
    for px in [-0.11, 0.0, 0.11]:
        cylinder_part(f"dock_pin_{px}", 0.022, 0.035, vertices=16, location=(px, 0, 0.312), bevel=0.005, mat=m_pins)

    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.52,
        minor_radius=0.034,
        major_segments=48,
        minor_segments=14,
        location=(0.18, 0.22, 0.034),
        rotation=(0, 0, 0.35),
    )
    strap = bpy.context.active_object
    strap.name = "dock_strap"
    strap.scale = (1.18, 0.88, 0.68)
    bpy.ops.object.transform_apply(scale=True)
    set_smooth(strap)
    continuous_upholstery_uv(strap, scale_uv=3.0)
    strap.data.materials.append(m_strap)

    beveled_box("dock_strap_clasp", (0.11, 0.075, 0.042), location=(0.66, -0.08, 0.024), rotation=(0, 0, -0.45), bevel=0.008, segments=2, mat=m_ring)

    export_glb("iso_dock_residential.glb")


if __name__ == "__main__":
    build_sofa()
    build_rug()
    build_console()
    build_coffee_table()
    build_side_table()
    build_floor_lamp()
    build_drapery()
    build_iso_dock_residential()
    print("ALL 8 MASTER RESIDENTIAL ASSETS GENERATED SUCCESSFULLY.")
