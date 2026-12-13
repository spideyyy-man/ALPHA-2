import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Generates analytical vertex tangents for non-indexed triangle meshes so
 * MeshPhysicalMaterial.anisotropy (brushed titanium, spun cerametallic cones,
 * anodized aluminum) works on every single Blender mesh regardless of n-gon caps.
 */
function ensureNonIndexedTangents(geom: THREE.BufferGeometry): void {
  const pos = geom.getAttribute('position');
  const norm = geom.getAttribute('normal');
  const uv = geom.getAttribute('uv');
  if (!pos || !norm || !uv) return;

  const count = pos.count;
  const tangents = new Float32Array(count * 4);
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const n = new THREE.Vector3();
  const t = new THREE.Vector3();
  const b = new THREE.Vector3();
  const cross = new THREE.Vector3();

  for (let i = 0; i < count; i += 3) {
    if (i + 2 >= count) break;
    p0.fromBufferAttribute(pos, i);
    p1.fromBufferAttribute(pos, i + 1);
    p2.fromBufferAttribute(pos, i + 2);
    e1.subVectors(p1, p0);
    e2.subVectors(p2, p0);

    const du1 = uv.getX(i + 1) - uv.getX(i);
    const dv1 = uv.getY(i + 1) - uv.getY(i);
    const du2 = uv.getX(i + 2) - uv.getX(i);
    const dv2 = uv.getY(i + 2) - uv.getY(i);
    const det = du1 * dv2 - du2 * dv1;

    if (Math.abs(det) > 1e-8) {
      const invDet = 1.0 / det;
      t.set(
        (e1.x * dv2 - e2.x * dv1) * invDet,
        (e1.y * dv2 - e2.y * dv1) * invDet,
        (e1.z * dv2 - e2.z * dv1) * invDet
      ).normalize();
      b.set(
        (e2.x * du1 - e1.x * du2) * invDet,
        (e2.y * du1 - e1.y * du2) * invDet,
        (e2.z * du1 - e1.z * du2) * invDet
      ).normalize();
    } else {
      n.fromBufferAttribute(norm, i);
      if (Math.abs(n.y) < 0.95) {
        t.set(0, 1, 0).cross(n).normalize();
      } else {
        t.set(1, 0, 0).cross(n).normalize();
      }
      b.crossVectors(n, t).normalize();
    }

    for (let k = 0; k < 3; k++) {
      const idx = i + k;
      n.fromBufferAttribute(norm, idx);
      // Gram-Schmidt orthogonalize tangent to vertex normal
      const dot = n.dot(t);
      const tx = t.x - n.x * dot;
      const ty = t.y - n.y * dot;
      const tz = t.z - n.z * dot;
      const len = Math.hypot(tx, ty, tz) || 1;
      const ox = tx / len;
      const oy = ty / len;
      const oz = tz / len;
      cross.set(n.y * oz - n.z * oy, n.z * ox - n.x * oz, n.x * oy - n.y * ox);
      const handedness = cross.dot(b) < 0 ? -1 : 1;

      const base = idx * 4;
      tangents[base] = ox;
      tangents[base + 1] = oy;
      tangents[base + 2] = oz;
      tangents[base + 3] = handedness;
    }
  }

  geom.setAttribute('tangent', new THREE.BufferAttribute(tangents, 4));
}

/**
 * Merges static sub-meshes of a loaded glTF scene that share the same Material instance
 * into 1 BufferGeometry per material—cutting per-model draw calls from 25-45 down to 2-4
 * while preserving exact world-space transforms, normals, UVs, and orthonormal tangents.
 */
export function mergeSceneByMaterial(
  sourceRoot: THREE.Object3D,
  prepareMeshMaterial: (mesh: THREE.Mesh) => THREE.Material
): THREE.Group {
  const root = sourceRoot.clone(true);
  root.position.set(0, 0, 0);
  root.rotation.set(0, 0, 0);
  root.scale.set(1, 1, 1);
  root.updateMatrixWorld(true);

  const buckets = new Map<
    THREE.Material,
    { geoms: THREE.BufferGeometry[]; castShadow: boolean }
  >();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;

    const mat = prepareMeshMaterial(mesh);
    const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    g.applyMatrix4(mesh.matrixWorld);

    const pos = g.getAttribute('position');
    if (!pos) return;
    if (!g.getAttribute('normal')) {
      g.computeVertexNormals();
    }
    if (!g.getAttribute('uv')) {
      const uvArr = new Float32Array(pos.count * 2);
      g.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
    }

    // Belt-and-suspenders normalization for driver cone UVs so ClampToEdge maps stay centered
    const lowerName = (mesh.name ?? '').toLowerCase();
    if (lowerName.includes('_cone')) {
      const uvAttr = g.getAttribute('uv');
      let minU = Infinity;
      let maxU = -Infinity;
      let minV = Infinity;
      let maxV = -Infinity;
      for (let i = 0; i < uvAttr.count; i++) {
        const u = uvAttr.getX(i);
        const v = uvAttr.getY(i);
        if (u < minU) minU = u;
        if (u > maxU) maxU = u;
        if (v < minV) minV = v;
        if (v > maxV) maxV = v;
      }
      if (minU < 0 || maxU > 1 || minV < 0 || maxV > 1) {
        const spanU = Math.max(1e-4, maxU - minU);
        const spanV = Math.max(1e-4, maxV - minV);
        for (let i = 0; i < uvAttr.count; i++) {
          const nu = 0.02 + 0.96 * ((uvAttr.getX(i) - minU) / spanU);
          const nv = 0.02 + 0.96 * ((uvAttr.getY(i) - minV) / spanV);
          uvAttr.setXY(i, nu, nv);
        }
        uvAttr.needsUpdate = true;
      }
    }

    for (const attrName of Object.keys(g.attributes)) {
      if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv') {
        g.deleteAttribute(attrName);
      }
    }
    g.morphAttributes = {};

    let entry = buckets.get(mat);
    if (!entry) {
      entry = { geoms: [], castShadow: false };
      buckets.set(mat, entry);
    }
    entry.geoms.push(g);
    if (mesh.castShadow) entry.castShadow = true;
  });

  const mergedGroup = new THREE.Group();
  for (const [mat, { geoms, castShadow }] of buckets.entries()) {
    const merged = geoms.length === 1 ? geoms[0] : mergeGeometries(geoms, false);
    if (geoms.length > 1) {
      geoms.forEach((part) => part.dispose());
    }
    if (!merged) continue;

    // Compute tangents once per merged material bucket for anisotropic metallic highlights
    ensureNonIndexedTangents(merged);
    merged.computeBoundingSphere();

    const mergedMesh = new THREE.Mesh(merged, mat);
    mergedMesh.castShadow = castShadow || (merged.boundingSphere?.radius ?? 0) > 0.42;
    mergedMesh.receiveShadow = true;
    mergedGroup.add(mergedMesh);
  }

  return mergedGroup;
}
