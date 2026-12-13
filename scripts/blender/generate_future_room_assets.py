r"""
ALPHA 2.0 — FUTURE DESIGN SYSTEM: Sculptural Interior Furniture Pipeline (Blender 5.3)
Exports 5 futuristic architectural furniture GLBs (preserving exact speaker resting heights):
  1. residential_sofa.glb         — Curved wrap-around modular capsule lounge sofa w/ floating titanium cradle
  2. residential_console.glb      — 2.86m cantilevered beveled horizon media console (exact top Z = 0.54m -> glTF Y = 0.54m)
  3. residential_coffee_table.glb — Superellipse stadium-capsule deck + fluted drum & alloy beam (exact top Z = 0.35m)
  4. residential_side_table.glb   — Sculptural fluted column & frost-ceramic side pedestal (exact top Z = 0.52m)
  5. residential_floor_lamp.glb   — Vertical optical halo & twin-blade architectural light totem
"""

import bpy
import bmesh
import math
import os

OUT_DIR = r"D:\spideyy\Software Development\ALPHA-2\public\models\room"
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, metallic=0.0, roughness=0.5, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None and emission_strength > 0 and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def set_smooth(obj, sharp_deg=36.0):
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


def continuous_upholstery_uv(obj, scale_uv=1.8):
    mesh = obj.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    uv_layer = mesh.uv_layers.active.data
    verts = mesh.vertices
    xs = [v.co.x for v in verts]
    ys = [v.co.y for v in verts]
    zs = [v.co.z for v in verts]
    cx, cy, cz = 0.5 * (min(xs) + max(xs)), 0.5 * (min(ys) + max(ys)), 0.5 * (min(zs) + max(zs))
    for poly in mesh.polygons:
        for loop_idx in poly.loop_indices:
            co = verts[mesh.loops[loop_idx].vertex_index].co
            dx, dy, dz = co.x - cx, co.y - cy, co.z - cz
            u = (dx + math.copysign(abs(dz) * 0.42, dx)) * scale_uv
            v = (dy - dz * 0.55) * scale_uv
            uv_layer[loop_idx].uv = (u, v)


def box_uv(obj, scale_uv=1.2):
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
            uv_layer[loop_idx].uv = (u, v)


def create_superellipsoid(name, rx, ry, rz, loc, power_xy=4.0, power_z=3.0, segs_u=40, segs_v=22, arch_curve_y=0.0):
    bm = bmesh.new()
    verts_grid = []
    for iv in range(segs_v + 1):
        phi = -0.5 * math.pi + (iv / segs_v) * math.pi
        sp, cp = math.sin(phi), math.cos(phi)
        z = rz * math.copysign(abs(sp) ** (2.0 / power_z), sp)
        rad_xy = max(0.0, abs(cp)) ** (2.0 / power_z)
        row = []
        for iu in range(segs_u):
            theta = (iu / segs_u) * 2.0 * math.pi
            ct, st = math.cos(theta), math.sin(theta)
            x = rx * rad_xy * math.copysign(abs(ct) ** (2.0 / power_xy), ct)
            y = ry * rad_xy * math.copysign(abs(st) ** (2.0 / power_xy), st)
            # Optional gentle futuristic wrap-around curvature
            y += arch_curve_y * ((x / max(0.01, rx)) ** 2)
            v = bm.verts.new((loc[0] + x, loc[1] + y, loc[2] + z))
            row.append(v)
        verts_grid.append(row)

    for iv in range(segs_v):
        for iu in range(segs_u):
            nu = (iu + 1) % segs_u
            v00 = verts_grid[iv][iu]
            v10 = verts_grid[iv][nu]
            v11 = verts_grid[iv + 1][nu]
            v01 = verts_grid[iv + 1][iu]
            try:
                bm.faces.new((v00, v10, v11, v01))
            except ValueError:
                pass

    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.001)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    set_smooth(obj)
    return obj


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=True,
    )
    print(f"Exported {filename} ({os.path.getsize(path) // 1024} KB)")


# ==============================================================================
# 1. FUTURISTIC CAPSULE LOUNGE SOFA (residential_sofa.glb)
# ==============================================================================
def build_future_sofa():
    clear_scene()
    mat_shell = make_mat("Mat_Sofa_Shell_Polymer", (0.10, 0.13, 0.27), metallic=0.25, roughness=0.42)
    mat_boucle = make_mat("Mat_Upholstery_Boucle", (0.16, 0.21, 0.42), metallic=0.0, roughness=0.88)
    mat_bolster = make_mat("Mat_Cushion_WarmGrey", (0.78, 0.82, 0.91), metallic=0.0, roughness=0.82)
    mat_violet_pill = make_mat("Mat_Cushion_Umber", (0.36, 0.27, 0.72), metallic=0.0, roughness=0.85)
    mat_alloy = make_mat("Mat_Brushed_Titanium", (0.72, 0.76, 0.84), metallic=0.88, roughness=0.28)

    # Floating titanium architectural sled rails
    for sx in (-1.05, 1.05):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 0.0, 0.055))
        rail = bpy.context.active_object
        rail.scale = (0.045, 0.76, 0.09)
        bpy.ops.object.transform_apply(scale=True)
        bpy.ops.object.modifier_add(type='BEVEL')
        rail.modifiers["Bevel"].width = 0.012
        rail.modifiers["Bevel"].segments = 3
        rail.data.materials.append(mat_alloy)
        box_uv(rail)
        set_smooth(rail)

    # Recessed horizontal floating cradle beam
    deck = create_superellipsoid(
        "Capsule_Cradle_Shell", 1.44, 0.48, 0.065, (0.0, 0.0, 0.135),
        power_xy=5.5, power_z=3.8, arch_curve_y=0.04
    )
    deck.data.materials.append(mat_shell)
    continuous_upholstery_uv(deck, 1.2)

    # Low-slung architectural rear shell & titanium datum bar (keeps Nomad Pro & coffee table unobstructed!)
    back_shell = create_superellipsoid(
        "Capsule_Backrest", 1.42, 0.13, 0.21, (0.0, -0.35, 0.39),
        power_xy=5.2, power_z=3.6, arch_curve_y=0.05
    )
    back_shell.rotation_euler = (-0.06, 0.0, 0.0)
    back_shell.data.materials.append(mat_boucle)
    continuous_upholstery_uv(back_shell, 1.6)

    # Precision Brushed Titanium Rear Architectural Spline along Sofa Back
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -0.475, 0.36))
    rear_bar = bpy.context.active_object
    rear_bar.scale = (2.42, 0.022, 0.028)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.modifier_add(type='BEVEL')
    rear_bar.modifiers["Bevel"].width = 0.005
    rear_bar.modifiers["Bevel"].segments = 2
    rear_bar.data.materials.append(mat_alloy)
    box_uv(rear_bar)
    set_smooth(rear_bar)

    # Left & Right Sculpted Capsule Bolster Arms
    for side in (-1, 1):
        arm = create_superellipsoid(
            f"Capsule_Arm_{side}", 0.15, 0.44, 0.17, (side * 1.31, 0.04, 0.33),
            power_xy=4.2, power_z=3.2
        )
        arm.rotation_euler = (0.0, side * -0.06, 0.0)
        arm.data.materials.append(mat_boucle)
        continuous_upholstery_uv(arm, 1.7)

    # 3 Plush Channeled Capsule Seat Cushions
    for idx, cx in enumerate((-0.78, 0.0, 0.78)):
        seat = create_superellipsoid(
            f"Capsule_Seat_{idx}", 0.382, 0.38, 0.085, (cx, 0.08 + abs(cx) * 0.02, 0.265),
            power_xy=4.6, power_z=3.0
        )
        seat.data.materials.append(mat_boucle)
        continuous_upholstery_uv(seat, 1.8)

        # Low-profile lumbar bolster tucked neatly inside backrest
        lumbar = create_superellipsoid(
            f"Capsule_Lumbar_{idx}", 0.32, 0.075, 0.105, (cx, -0.17 + abs(cx) * 0.02, 0.40),
            power_xy=3.8, power_z=2.8
        )
        lumbar.rotation_euler = (-0.14, 0.0, 0.0)
        lumbar.data.materials.append(mat_bolster if idx == 1 else mat_boucle)
        continuous_upholstery_uv(lumbar, 2.0)

    # Asymmetric Future Accent Cushion (Spectral Violet)
    pill = create_superellipsoid(
        "Accent_Capsule_Pillow", 0.19, 0.075, 0.125, (-0.96, -0.04, 0.41),
        power_xy=3.2, power_z=2.6
    )
    pill.rotation_euler = (-0.18, 0.24, -0.12)
    pill.data.materials.append(mat_violet_pill)
    continuous_upholstery_uv(pill, 2.2)

    export_glb("residential_sofa.glb")


# ==============================================================================
# 2. CANTILEVERED ARCHITECTURAL HORIZON CONSOLE (residential_console.glb, top = 0.54m)
# ==============================================================================
def build_future_console():
    clear_scene()
    mat_body = make_mat("Mat_Walnut_Future_Polymer", (0.09, 0.12, 0.25), metallic=0.35, roughness=0.36)
    mat_top = make_mat("Mat_Pietra_Frost_Stone", (0.82, 0.85, 0.92), metallic=0.18, roughness=0.34)
    mat_gap = make_mat("Mat_Joinery_Gap", (0.04, 0.06, 0.14), metallic=0.1, roughness=0.8)
    mat_blade = make_mat("Mat_Gunmetal_Blade", (0.74, 0.79, 0.88), metallic=0.90, roughness=0.26)
    mat_glow = make_mat("Mat_Console_Slit", (0.25, 0.36, 1.0), emission=(0.25, 0.36, 1.0), emission_strength=0.85)

    # Recessed angled titanium wing supports (height 0..0.16m)
    for bx in (-1.06, 0.0, 1.06):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(bx, 0.0, 0.08))
        leg = bpy.context.active_object
        leg.scale = (0.032, 0.44, 0.16)
        bpy.ops.object.transform_apply(scale=True)
        leg.data.materials.append(mat_blade)
        box_uv(leg)

    # Main chamfered horizon carcass (z = 0.16..0.515m)
    carcass = create_superellipsoid(
        "Console_Horizon_Body", 1.43, 0.28, 0.175, (0.0, 0.0, 0.335),
        power_xy=10.0, power_z=8.0, segs_u=48, segs_v=18
    )
    carcass.data.materials.append(mat_body)
    box_uv(carcass, 1.0)

    # 4 Sculpted Front Acoustic Bay Panels w/ Precision Shadow Channels
    for i, px in enumerate((-1.02, -0.34, 0.34, 1.02)):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(px, 0.278, 0.335))
        door = bpy.context.active_object
        door.scale = (0.655, 0.016, 0.31)
        bpy.ops.object.transform_apply(scale=True)
        bpy.ops.object.modifier_add(type='BEVEL')
        door.modifiers["Bevel"].width = 0.006
        door.modifiers["Bevel"].segments = 2
        door.data.materials.append(mat_body)
        box_uv(door)
        set_smooth(door)

    for gx in (-0.68, 0.0, 0.68):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(gx, 0.276, 0.335))
        seam = bpy.context.active_object
        seam.scale = (0.008, 0.02, 0.315)
        bpy.ops.object.transform_apply(scale=True)
        seam.data.materials.append(mat_gap)

    # Subtle Electric-Ultramarine under-lip optical horizon line
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.25, 0.162))
    slit = bpy.context.active_object
    slit.scale = (2.42, 0.012, 0.006)
    bpy.ops.object.transform_apply(scale=True)
    slit.data.materials.append(mat_glow)

    # Flush Ceramic-Frost Top Deck (exact top Z = 0.540m!)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.526))
    top = bpy.context.active_object
    top.scale = (2.84, 0.54, 0.028)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.modifier_add(type='BEVEL')
    top.modifiers["Bevel"].width = 0.004
    top.modifiers["Bevel"].segments = 2
    top.data.materials.append(mat_top)
    box_uv(top)
    set_smooth(top)

    export_glb("residential_console.glb")


# ==============================================================================
# 3. STADIUM-CAPSULE LOW COFFEE TABLE (residential_coffee_table.glb, exact top = 0.35m)
# ==============================================================================
def build_future_coffee_table():
    clear_scene()
    mat_top = make_mat("Mat_Travertine_Frost", (0.16, 0.21, 0.38), metallic=0.28, roughness=0.32)
    mat_drum = make_mat("Mat_Pietra_Drum", (0.76, 0.81, 0.90), metallic=0.35, roughness=0.30)
    mat_beam = make_mat("Mat_Walnut_Ultramarine_Beam", (0.18, 0.26, 0.68), metallic=0.78, roughness=0.32)

    # Fluted sculptural drum anchor on left (z = 0..0.315m)
    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=0.22, depth=0.315, location=(-0.38, 0.0, 0.1575))
    drum = bpy.context.active_object
    bpy.ops.object.modifier_add(type='BEVEL')
    drum.modifiers["Bevel"].width = 0.008
    drum.modifiers["Bevel"].segments = 3
    drum.modifiers["Bevel"].limit_method = 'ANGLE'
    drum.data.materials.append(mat_drum)
    box_uv(drum)
    set_smooth(drum)

    # Interlocking anodized ultramarine monolith block on right (z = 0..0.315m)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.24, 0.0, 0.1575))
    beam = bpy.context.active_object
    beam.scale = (0.72, 0.44, 0.315)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.modifier_add(type='BEVEL')
    beam.modifiers["Bevel"].width = 0.012
    beam.modifiers["Bevel"].segments = 3
    beam.data.materials.append(mat_beam)
    box_uv(beam)
    set_smooth(beam)

    # Stadium-capsule honed stone top slab (z = 0.310..0.350m -> exact top = 0.350m!)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.46, depth=0.040, location=(0.0, 0.0, 0.330))
    slab = bpy.context.active_object
    slab.scale = (1.68, 1.0, 1.0)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.modifier_add(type='BEVEL')
    slab.modifiers["Bevel"].width = 0.006
    slab.modifiers["Bevel"].segments = 3
    slab.data.materials.append(mat_top)
    box_uv(slab)
    set_smooth(slab)

    export_glb("residential_coffee_table.glb")


# ==============================================================================
# 4. SCULPTURAL SIDE PEDESTAL (residential_side_table.glb, exact top = 0.52m)
# ==============================================================================
def build_future_side_table():
    clear_scene()
    mat_base = make_mat("Mat_Pietra_Base", (0.12, 0.16, 0.32), metallic=0.4, roughness=0.35)
    mat_stem = make_mat("Mat_Gunmetal_Stem", (0.76, 0.80, 0.88), metallic=0.88, roughness=0.28)
    mat_top = make_mat("Mat_Pietra_Top", (0.82, 0.86, 0.94), metallic=0.25, roughness=0.32)

    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=0.19, depth=0.05, location=(0.0, 0.0, 0.025))
    base = bpy.context.active_object
    bpy.ops.object.modifier_add(type='BEVEL')
    base.modifiers["Bevel"].width = 0.006
    base.modifiers["Bevel"].segments = 3
    base.modifiers["Bevel"].limit_method = 'ANGLE'
    base.data.materials.append(mat_base)
    box_uv(base)
    set_smooth(base)

    bpy.ops.mesh.primitive_cone_add(vertices=56, radius1=0.095, radius2=0.055, depth=0.44, location=(0.0, 0.0, 0.27))
    stem = bpy.context.active_object
    bpy.ops.object.modifier_add(type='BEVEL')
    stem.modifiers["Bevel"].width = 0.004
    stem.modifiers["Bevel"].segments = 2
    stem.modifiers["Bevel"].limit_method = 'ANGLE'
    stem.data.materials.append(mat_stem)
    box_uv(stem)
    set_smooth(stem)

    # Top disc exact Z = 0.520m!
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.27, depth=0.030, location=(0.0, 0.0, 0.505))
    top = bpy.context.active_object
    bpy.ops.object.modifier_add(type='BEVEL')
    top.modifiers["Bevel"].width = 0.005
    top.modifiers["Bevel"].segments = 3
    top.data.materials.append(mat_top)
    box_uv(top)
    set_smooth(top)

    export_glb("residential_side_table.glb")


# ==============================================================================
# 5. SCULPTURAL ALABASTER & BRUSHED TITANIUM LUMINAIRE (residential_floor_lamp.glb)
# ==============================================================================
def build_future_floor_lamp():
    clear_scene()
    mat_base = make_mat("Mat_Pietra_LampBase", (0.14, 0.13, 0.12), metallic=0.15, roughness=0.48)
    mat_stem = make_mat("Mat_Gunmetal_Spine", (0.62, 0.57, 0.50), metallic=0.88, roughness=0.28)
    mat_halo = make_mat(
        "Mat_Alabaster_Shade",
        (0.94, 0.89, 0.80),
        metallic=0.0,
        roughness=0.58,
        emission=(0.92, 0.74, 0.48),
        emission_strength=0.45,
    )

    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=0.18, depth=0.048, location=(0.0, 0.0, 0.024))
    base = bpy.context.active_object
    bpy.ops.object.modifier_add(type='BEVEL')
    base.modifiers["Bevel"].width = 0.006
    base.modifiers["Bevel"].segments = 3
    base.modifiers["Bevel"].limit_method = 'ANGLE'
    base.data.materials.append(mat_base)
    box_uv(base)
    set_smooth(base)

    # Twin slender brushed titanium architectural stems
    for sx in (-0.024, 0.024):
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.0085, depth=1.58, location=(sx, 0.0, 0.82))
        blade = bpy.context.active_object
        blade.data.materials.append(mat_stem)
        box_uv(blade)
        set_smooth(blade)

    # Sculpted Warm Translucent Honed Alabaster Capsule Diffuser + Brushed Bronze Crown Disc (Flos / Audo style!)
    diffuser = create_superellipsoid(
        "Alabaster_Capsule_Diffuser", 0.145, 0.145, 0.21, (0.0, 0.0, 1.62),
        power_xy=2.4, power_z=2.8, segs_u=48, segs_v=24
    )
    diffuser.data.materials.append(mat_halo)
    continuous_upholstery_uv(diffuser, 1.4)

    bpy.ops.mesh.primitive_cylinder_add(vertices=56, radius=0.21, depth=0.012, location=(0.0, 0.0, 1.838))
    cap = bpy.context.active_object
    bpy.ops.object.modifier_add(type='BEVEL')
    cap.modifiers["Bevel"].width = 0.003
    cap.modifiers["Bevel"].segments = 2
    cap.modifiers["Bevel"].limit_method = 'ANGLE'
    cap.data.materials.append(mat_stem)
    box_uv(cap)
    set_smooth(cap)

    export_glb("residential_floor_lamp.glb")


if __name__ == "__main__":
    build_future_sofa()
    build_future_console()
    build_future_coffee_table()
    build_future_side_table()
    build_future_floor_lamp()
    print("ALL 5 FUTURE FURNITURE ASSETS GENERATED.")
