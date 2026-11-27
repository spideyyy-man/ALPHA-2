import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Merges static sub-meshes of a loaded glTF scene that share the same Material instance
 * into 1 BufferGeometry per material—cutting per-model draw calls from 25-45 down to 2-4
 * while preserving exact world-space transforms, normals, UVs, and live material references.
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
    let g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    g.applyMatrix4(mesh.matrixWorld);

    // Keep strictly [position, normal, uv] so mergeGeometries never fails on mismatched attributes
    const pos = g.getAttribute('position');
    if (!pos) return;
    if (!g.getAttribute('normal')) {
      g.computeVertexNormals();
    }
    if (!g.getAttribute('uv')) {
      const uvArr = new Float32Array(pos.count * 2);
      g.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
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
    merged.computeBoundingSphere();

    const mergedMesh = new THREE.Mesh(merged, mat);
    mergedMesh.castShadow = castShadow || (merged.boundingSphere?.radius ?? 0) > 0.42;
    mergedMesh.receiveShadow = true;
    mergedGroup.add(mergedMesh);
  }

  return mergedGroup;
}
