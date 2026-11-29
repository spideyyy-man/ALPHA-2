r"""
ALPHA 2.0 — V2 Luxury Residential Listening Room 3D Asset Pipeline (Blender 5.3)
Generates 6 high-craft, UV-mapped, beveled GLB assets in Y-up glTF meters:
  1. residential_sofa.glb         — Low-slung 3-seat cashmere-oatmeal bouclé sofa with espresso-cognac pillows
  2. residential_console.glb      — 2.70m fluted oiled dark American walnut & honed travertine media console
  3. residential_coffee_table.glb — Veined Roman travertine plinth + smoked-walnut blade + art monographs & bowl
  4. residential_side_table.glb   — Turned dark American walnut & honed Pietra stone pedestal table
  5. residential_floor_lamp.glb   — Minimalist brushed champagne-bronze & Pietra stone reading floor lamp
  6. iso_dock_residential.glb     — Authentic ALPHA Magnetic Iso-Dock & Strap with naturally resting table strap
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


def fast_box_uv(obj, scale_uv=1.5):
    """Fast O(V) triplanar box UV projection in world-meter proportions."""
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
                uv_layer[loop_idx].uv = (co.x * scale_uv, co.y * scale_uv)
            elif nx >= ny:
                uv_layer[loop_idx].uv = (co.y * scale_uv, co.z * scale_uv)
            else:
                uv_layer[loop_idx].uv = (co.x * scale_uv, co.z * scale_uv)


def beveled_box(name, size, location=(0, 0, 0), rotation=(0, 0, 0), bevel=0.03, segments=4, crown=0.0, mat=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    bev = obj.modifiers.new(name="Bevel", type='BEVEL')
    bev.width = bevel
    bev.segments = segments
    bev.limit_method = 'ANGLE'
    bpy.ops.object.modifier_apply(modifier="Bevel")

    if crown > 0:
        mesh = obj.data
        sx, sy = size[0] * 0.5, size[1] * 0.5
        for v in mesh.vertices:
            nx = max(0.0, 1.0 - (v.co.x / max(0.01, sx)) ** 2)
            ny = max(0.0, 1.0 - (v.co.y / max(0.01, sy)) ** 2)
            if v.co.z > 0:
                v.co.z += crown * nx * ny
        mesh.update()

    set_smooth(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def cylinder_part(name, radius, depth, vertices=48, location=(0, 0, 0), rotation=(0, 0, 0), bevel=0.008, mat=None):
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
    if mat:
        obj.data.materials.append(mat)
    return obj


def lathe_part(name, profile_rz, segments=48, location=(0, 0, 0), rotation=(0, 0, 0), mat=None):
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
    if mat:
        obj.data.materials.append(mat)
    return obj


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    mesh_objs = [obj for obj in bpy.context.scene.objects if obj.type == 'MESH']
    for obj in mesh_objs:
        fast_box_uv(obj)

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
# 1. RESIDENTIAL SOFA — Cashmere-Oatmeal Bouclé Sectional + Espresso Pillows
# ==============================================================================
def build_sofa():
    clear_scene()
    m_walnut = make_mat("room_walnut_dark", (0.065, 0.036, 0.022), metallic=0.02, roughness=0.48, coat=0.06)
    m_boucle = make_mat("room_fabric_oatmeal", (0.195, 0.170, 0.144), metallic=0.0, roughness=0.93)
    m_pillow = make_mat("room_fabric_sand", (0.235, 0.205, 0.174), metallic=0.0, roughness=0.91)
    m_espresso = make_mat("room_fabric_espresso", (0.065, 0.036, 0.024), metallic=0.0, roughness=0.92)

    beveled_box("sofa_plinth", (2.54, 0.94, 0.06), location=(0, 0, 0.03), bevel=0.008, segments=2, mat=m_walnut)
    beveled_box("sofa_deck", (2.68, 1.02, 0.18), location=(0, 0, 0.15), bevel=0.045, segments=4, mat=m_boucle)

    for sx in [-1.20, 1.20]:
        beveled_box(
            f"sofa_arm_{sx}", (0.28, 1.02, 0.48), location=(sx, 0, 0.36), bevel=0.065, segments=5, crown=0.012, mat=m_boucle
        )
    beveled_box("sofa_back_shell", (2.68, 0.24, 0.56), location=(0, 0.39, 0.40), bevel=0.065, segments=5, mat=m_boucle)

    for i, cx in enumerate([-0.71, 0.0, 0.71]):
        beveled_box(
            f"seat_cushion_{i}",
            (0.695, 0.78, 0.17),
            location=(cx, -0.09, 0.315),
            bevel=0.055,
            segments=5,
            crown=0.026,
            mat=m_boucle,
        )
        beveled_box(
            f"back_cushion_{i}",
            (0.68, 0.18, 0.40),
            location=(cx, 0.19, 0.54),
            rotation=(math.radians(14), 0, 0),
            bevel=0.058,
            segments=5,
            crown=0.02,
            mat=m_pillow,
        )

    beveled_box(
        "throw_pillow_left",
        (0.42, 0.14, 0.28),
        location=(-0.86, 0.06, 0.49),
        rotation=(math.radians(18), math.radians(8), math.radians(-16)),
        bevel=0.05,
        segments=4,
        crown=0.018,
        mat=m_espresso,
    )
    beveled_box(
        "throw_pillow_right",
        (0.40, 0.14, 0.26),
        location=(0.88, 0.07, 0.48),
        rotation=(math.radians(16), math.radians(-6), math.radians(14)),
        bevel=0.05,
        segments=4,
        crown=0.018,
        mat=m_espresso,
    )

    export_glb("residential_sofa.glb")


# ==============================================================================
# 2. RESIDENTIAL MEDIA CONSOLE — 2.70m Oiled Dark Walnut & Roman Travertine
# ==============================================================================
def build_console():
    clear_scene()
    m_walnut = make_mat("room_walnut_dark", (0.092, 0.052, 0.032), metallic=0.02, roughness=0.48, coat=0.08)
    m_stone = make_mat("room_stone_travertine", (0.44, 0.385, 0.315), metallic=0.02, roughness=0.70)
    m_bronze = make_mat("room_bronze_brushed", (0.38, 0.31, 0.23), metallic=0.86, roughness=0.33)
    m_steel = make_mat("room_steel_charcoal", (0.028, 0.030, 0.033), metallic=0.78, roughness=0.38)

    for lx in [-1.22, 0.0, 1.22]:
        for ly in [-0.19, 0.19]:
            cylinder_part(f"console_leg_{lx}_{ly}", 0.016, 0.145, vertices=20, location=(lx, ly, 0.072), bevel=0.003, mat=m_steel)
    beveled_box("console_stretcher", (2.48, 0.03, 0.025), location=(0, 0, 0.08), bevel=0.004, segments=2, mat=m_steel)

    beveled_box("console_carcass", (2.68, 0.50, 0.35), location=(0, 0, 0.315), bevel=0.014, segments=3, mat=m_walnut)

    for i in range(38):
        sx = -1.295 + i * 0.07
        beveled_box(
            f"console_slat_{i}",
            (0.036, 0.022, 0.315),
            location=(sx, -0.256, 0.315),
            bevel=0.005,
            segments=2,
            mat=m_walnut,
        )

    beveled_box("console_bronze_reveal", (2.62, 0.46, 0.016), location=(0, 0, 0.498), bevel=0.003, segments=2, mat=m_bronze)
    beveled_box("console_stone_top", (2.72, 0.52, 0.034), location=(0, 0, 0.523), bevel=0.008, segments=3, mat=m_stone)

    export_glb("residential_console.glb")


# ==============================================================================
# 3. RESIDENTIAL COFFEE TABLE — Roman Travertine Slab + Walnut Blade + Monographs
# ==============================================================================
def build_coffee_table():
    clear_scene()
    m_travertine = make_mat("room_stone_travertine", (0.46, 0.405, 0.335), metallic=0.02, roughness=0.70)
    m_walnut = make_mat("room_walnut_dark", (0.088, 0.049, 0.030), metallic=0.02, roughness=0.48, coat=0.06)
    m_linen = make_mat("book_linen", (0.54, 0.49, 0.42), metallic=0.0, roughness=0.88)
    m_charcoal = make_mat("book_charcoal", (0.045, 0.048, 0.052), metallic=0.04, roughness=0.76)
    m_ceramic = make_mat("decor_ceramic_earth", (0.16, 0.105, 0.078), metallic=0.04, roughness=0.58)

    cylinder_part("ct_stone_drum", 0.25, 0.30, vertices=48, location=(-0.34, 0.02, 0.15), bevel=0.012, mat=m_travertine)
    beveled_box("ct_walnut_blade", (0.07, 0.54, 0.30), location=(0.42, -0.02, 0.15), bevel=0.01, segments=2, mat=m_walnut)

    beveled_box("ct_top_slab", (1.42, 0.84, 0.05), location=(0, 0, 0.325), bevel=0.014, segments=3, mat=m_travertine)

    beveled_box("monograph_bottom", (0.31, 0.24, 0.032), location=(0.38, 0.12, 0.366), rotation=(0, 0, 0.06), bevel=0.004, segments=2, mat=m_charcoal)
    beveled_box("monograph_top", (0.27, 0.21, 0.026), location=(0.37, 0.12, 0.395), rotation=(0, 0, -0.08), bevel=0.004, segments=2, mat=m_linen)
    lathe_part(
        "ceramic_vessel",
        [(0.0, 0.0), (0.085, 0.0), (0.115, 0.035), (0.105, 0.065), (0.092, 0.065), (0.095, 0.02), (0.0, 0.02)],
        segments=40,
        location=(0.34, -0.18, 0.35),
        mat=m_ceramic,
    )

    export_glb("residential_coffee_table.glb")


# ==============================================================================
# 4. RESIDENTIAL SIDE TABLE — Turned Dark Walnut & Pietra Stone End Table
# ==============================================================================
def build_side_table():
    clear_scene()
    m_walnut = make_mat("room_walnut_dark", (0.092, 0.052, 0.032), metallic=0.02, roughness=0.47, coat=0.08)
    m_stone = make_mat("room_stone_pietra", (0.050, 0.053, 0.058), metallic=0.04, roughness=0.68)
    m_bronze = make_mat("room_bronze_brushed", (0.38, 0.31, 0.23), metallic=0.86, roughness=0.33)

    cylinder_part("st_base", 0.21, 0.045, vertices=48, location=(0, 0, 0.0225), bevel=0.008, mat=m_stone)
    lathe_part(
        "st_pedestal",
        [(0.11, 0.045), (0.068, 0.18), (0.058, 0.36), (0.095, 0.475)],
        segments=44,
        location=(0, 0, 0),
        mat=m_walnut,
    )
    cylinder_part("st_collar", 0.105, 0.016, vertices=40, location=(0, 0, 0.483), bevel=0.003, mat=m_bronze)
    cylinder_part("st_top", 0.28, 0.03, vertices=56, location=(0, 0, 0.505), bevel=0.008, mat=m_walnut)

    export_glb("residential_side_table.glb")


# ==============================================================================
# 5. RESIDENTIAL FLOOR LAMP — Brushed Champagne-Bronze & Pietra Stone Reading Lamp
# ==============================================================================
def build_floor_lamp():
    clear_scene()
    m_stone = make_mat("room_stone_pietra", (0.055, 0.058, 0.062), metallic=0.04, roughness=0.68)
    m_bronze = make_mat("room_bronze_brushed", (0.32, 0.26, 0.19), metallic=0.84, roughness=0.34)
    m_diffuser = make_mat(
        "lamp_diffuser",
        (0.96, 0.91, 0.82),
        metallic=0.02,
        roughness=0.40,
        emission=(0.98, 0.89, 0.74),
        emission_strength=1.6,
    )

    cylinder_part("lamp_base", 0.17, 0.14, vertices=44, location=(0, 0, 0.07), bevel=0.01, mat=m_stone)
    cylinder_part("lamp_stem", 0.011, 1.82, vertices=20, location=(0, 0, 1.04), bevel=0.002, mat=m_bronze)
    beveled_box(
        "lamp_arm",
        (0.46, 0.016, 0.016),
        location=(-0.21, 0, 1.94),
        rotation=(0, math.radians(-8), 0),
        bevel=0.004,
        segments=2,
        mat=m_bronze,
    )
    lathe_part(
        "lamp_shade",
        [(0.03, 0.09), (0.14, 0.03), (0.175, 0.0), (0.168, 0.0), (0.132, 0.026), (0.025, 0.084)],
        segments=44,
        location=(-0.41, 0, 1.84),
        mat=m_bronze,
    )
    cylinder_part("lamp_glow_disc", 0.11, 0.008, vertices=32, location=(-0.41, 0, 1.865), bevel=0.001, mat=m_diffuser)

    export_glb("residential_floor_lamp.glb")


# ==============================================================================
# 6. ISO-DOCK RESIDENTIAL — Authentic CNC Puck + Naturally Resting Table Strap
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
    strap.data.materials.append(m_strap)

    beveled_box("dock_strap_clasp", (0.11, 0.075, 0.042), location=(0.66, -0.08, 0.024), rotation=(0, 0, -0.45), bevel=0.008, segments=2, mat=m_ring)

    export_glb("iso_dock_residential.glb")


if __name__ == "__main__":
    build_sofa()
    build_console()
    build_coffee_table()
    build_side_table()
    build_floor_lamp()
    build_iso_dock_residential()
    print("ALL 6 LUXURY RESIDENTIAL ROOM ASSETS GENERATED SUCCESSFULLY.")
