import React, { useMemo, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { MaterialFinish } from '../../types';
import { FINISH_CONFIGS } from '../../data/productData';
import { getCoastalGraniteMaps, getStoneConcreteMaps, getWoodGrainMaps } from '../../world/materials/acousticTextures';

// Lazy-load Blender 5.3 GLB assets on demand per station (no Frame-1 11-model preload stampede)
// Three.js caches each GLB permanently after first load.

interface BlenderProductProps {
  finish?: MaterialFinish;
  scale?: number | [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
}

function applyFinishToClone(root: THREE.Object3D, finish?: MaterialFinish) {
  if (!finish) return;
  const cfg = FINISH_CONFIGS.find((f) => f.id === finish);
  if (!cfg) return;
  const chassisCol = new THREE.Color(cfg.chassisColor);
  const ringCol = new THREE.Color(cfg.ringColor);

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !obj.material) return;
    const srcMat = obj.material as THREE.MeshStandardMaterial;
    const mat = srcMat.clone();
    const mName = (mat.name || '').toLowerCase();
    const oName = (obj.name || '').toLowerCase();
    if (mName.includes('chassis')) {
      mat.color.copy(chassisCol);
      mat.metalness = cfg.metalness;
      mat.roughness = cfg.roughness;
    } else if (mName.includes('brass')) {
      mat.color.copy(ringCol);
      mat.metalness = 0.94;
      mat.roughness = 0.22;
      mat.emissive.setHex(0x000000);
      mat.emissiveIntensity = 0;
    }
    if (oName.includes('cone') || oName.includes('waveguide') || oName.includes('horn') || oName.includes('surround')) {
      mat.side = THREE.DoubleSide;
    }
    mat.envMapIntensity = 1.1;
    obj.material = mat;
  });
}

function disposeClonedMaterials(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
}

export const BlenderMonolith: React.FC<BlenderProductProps> = ({
  finish,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const { scene } = useGLTF('/models/monolith_01.glb');
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    applyFinishToClone(c, finish);
    return c;
  }, [scene, finish]);

  useEffect(() => {
    return () => disposeClonedMaterials(cloned);
  }, [cloned]);

  return <primitive object={cloned} scale={scale} position={position} rotation={rotation} />;
};

export const BlenderReferenceDuo: React.FC<BlenderProductProps> = ({
  finish,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const { scene } = useGLTF('/models/reference_duo.glb');
  const woodMaps = useMemo(() => getWoodGrainMaps(), []);
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    applyFinishToClone(c, finish);
    c.traverse((obj: THREE.Object3D) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        if ((obj.material.name || '').toLowerCase().includes('walnut')) {
          obj.material.map = woodMaps.map;
          obj.material.roughnessMap = woodMaps.roughnessMap;
          obj.material.normalMap = woodMaps.normalMap;
          obj.material.needsUpdate = true;
        }
      }
    });
    return c;
  }, [scene, finish, woodMaps]);

  useEffect(() => {
    return () => disposeClonedMaterials(cloned);
  }, [cloned]);

  return <primitive object={cloned} scale={scale} position={position} rotation={rotation} />;
};

export const BlenderArcBar: React.FC<BlenderProductProps> = ({
  finish,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const { scene } = useGLTF('/models/arc_cinema_bar.glb');
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    applyFinishToClone(c, finish);
    return c;
  }, [scene, finish]);

  useEffect(() => {
    return () => disposeClonedMaterials(cloned);
  }, [cloned]);

  return <primitive object={cloned} scale={scale} position={position} rotation={rotation} />;
};

const createProductAsset = (modelPath: string): React.FC<BlenderProductProps> => {
  return ({ finish, scale = 1, position = [0, 0, 0], rotation = [0, 0, 0] }) => {
    const { scene } = useGLTF(modelPath);
    const cloned = useMemo(() => {
      const c = scene.clone(true);
      applyFinishToClone(c, finish);
      return c;
    }, [scene, finish]);

    useEffect(() => {
      return () => disposeClonedMaterials(cloned);
    }, [cloned]);

    return <primitive object={cloned} scale={scale} position={position} rotation={rotation} />;
  };
};

export const BlenderNomadPro = createProductAsset('/models/nomad_pro.glb');
export const BlenderPulseGo = createProductAsset('/models/pulse_go.glb');
export const BlenderTitan800 = createProductAsset('/models/titan_800.glb');
export const BlenderTerraSub = createProductAsset('/models/terra_sub.glb');
export const BlenderIsoDock = createProductAsset('/models/iso_dock.glb');

interface BlenderPropProps {
  scale?: number | [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
}

export const BlenderLoungeChair: React.FC<BlenderPropProps> = ({
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const { scene } = useGLTF('/models/lounge_chair.glb');
  const woodMaps = useMemo(() => getWoodGrainMaps(), []);
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj: THREE.Object3D) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        const m = obj.material.clone();
        if ((m.name || '').toLowerCase().includes('walnut')) {
          m.map = woodMaps.map;
          m.roughnessMap = woodMaps.roughnessMap;
          m.normalMap = woodMaps.normalMap;
          m.color.set('#4c3120');
          m.roughness = 0.62;
        } else if ((m.name || '').toLowerCase().includes('boucle')) {
          m.color.set('#8d8478');
          m.roughness = 0.94;
          m.metalness = 0.0;
        }
        obj.material = m;
      }
    });
    return c;
  }, [scene, woodMaps]);

  useEffect(() => {
    return () => disposeClonedMaterials(cloned);
  }, [cloned]);

  return <primitive object={cloned} scale={scale} position={position} rotation={rotation} />;
};

export const BlenderBasaltCluster: React.FC<BlenderPropProps> = ({
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const { scene } = useGLTF('/models/basalt_cluster.glb');
  const graniteMaps = useMemo(() => getCoastalGraniteMaps(), []);
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj: THREE.Object3D) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        const m = obj.material.clone();
        m.map = graniteMaps.map;
        m.roughnessMap = graniteMaps.roughnessMap;
        m.normalMap = graniteMaps.normalMap;
        m.color.set('#3d434d');
        m.roughness = 0.82;
        m.metalness = 0.06;
        obj.material = m;
      }
    });
    return c;
  }, [scene, graniteMaps]);

  useEffect(() => {
    return () => disposeClonedMaterials(cloned);
  }, [cloned]);

  return <primitive object={cloned} scale={scale} position={position} rotation={rotation} />;
};

export const BlenderPlanterUrn: React.FC<BlenderPropProps> = ({
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}) => {
  const { scene } = useGLTF('/models/planter_urn.glb');
  const stoneMaps = useMemo(() => getStoneConcreteMaps(), []);
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj: THREE.Object3D) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        const m = obj.material.clone();
        if ((m.name || '').toLowerCase().includes('travertine')) {
          m.map = stoneMaps.map;
          m.roughnessMap = stoneMaps.roughnessMap;
          m.normalMap = stoneMaps.normalMap;
          m.color.set('#4c4842');
          m.roughness = 0.78;
        }
        obj.material = m;
      }
    });
    return c;
  }, [scene, stoneMaps]);

  useEffect(() => {
    return () => disposeClonedMaterials(cloned);
  }, [cloned]);

  return <primitive object={cloned} scale={scale} position={position} rotation={rotation} />;
};
