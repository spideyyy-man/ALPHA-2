import fs from 'node:fs';
import path from 'node:path';

const modelsDir = path.resolve('public/models');

function parseGlbJson(filePath) {
  const buf = fs.readFileSync(filePath);
  const magic = buf.readUInt32LE(0);
  if (magic !== 0x46546c67) throw new Error(`Not GLB: ${filePath}`);
  const chunkLen = buf.readUInt32LE(12);
  const jsonStr = buf.subarray(20, 20 + chunkLen).toString('utf8');
  return JSON.parse(jsonStr);
}

const files = [
  'monolith_01.glb',
  'arc_cinema_bar.glb',
  'terra_sub.glb',
  'nomad_pro.glb',
  'iso_dock.glb',
  'lounge_chair.glb',
  'planter_urn.glb',
];

for (const f of files) {
  const full = path.join(modelsDir, f);
  if (!fs.existsSync(full)) continue;
  const gltf = parseGlbJson(full);
  const kb = Math.round(fs.statSync(full).size / 1024);
  console.log(`\n=== ${f} (${kb} KB) ===`);
  console.log('Materials:');
  (gltf.materials || []).forEach((m, idx) => {
    const pbr = m.pbrMetallicRoughness || {};
    console.log(
      `  [${idx}] ${m.name} | base=${JSON.stringify(pbr.baseColorFactor?.map((n) => Number(n.toFixed(3))))} | metal=${pbr.metallicFactor} | rough=${pbr.roughnessFactor} | emissive=${JSON.stringify(m.emissiveFactor)}`
    );
  });
  console.log('Nodes / Meshes:');
  (gltf.nodes || []).forEach((n) => {
    if (n.mesh === undefined) return;
    const mesh = gltf.meshes[n.mesh];
    const prims = mesh.primitives.map((p) => {
      const matName = p.material !== undefined ? gltf.materials[p.material]?.name : 'none';
      const hasUV = Boolean(p.attributes.TEXCOORD_0 !== undefined);
      const hasNorm = Boolean(p.attributes.NORMAL !== undefined);
      const posAcc = gltf.accessors[p.attributes.POSITION];
      return `${matName}(verts:${posAcc.count},uv:${hasUV},norm:${hasNorm},min:[${posAcc.min?.map((v) => v.toFixed(2))}],max:[${posAcc.max?.map((v) => v.toFixed(2))}])`;
    });
    console.log(`  Node "${n.name}" -> Mesh "${mesh.name}": ${prims.join(' | ')}`);
  });
}
