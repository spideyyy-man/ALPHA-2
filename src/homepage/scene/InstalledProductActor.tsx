import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import {
  FinishId,
  FINISH_SWATCHES,
  RoomProductPlacement,
} from '../../catalog/products';
import { mergeSceneByMaterial } from '../../rendering/mergeModelByMaterial';
import { RoomTextureSet } from '../../rendering/roomTextures';
import {
  evalSculpturalChoreography,
  evalStageProgress,
  liveTimeline,
  scrollToStop,
} from '../timeline/assemblyController';

interface InstalledProductActorProps {
  placement: RoomProductPlacement;
  selectedFinish: FinishId;
  textures: RoomTextureSet;
}

export function InstalledProductActor({
  placement,
  selectedFinish,
  textures,
}: InstalledProductActorProps) {
  const gltf = useGLTF(placement.modelUrl);
  const outerGroupRef = useRef<THREE.Group>(null);
  const sculptGroupRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Calibrate physically believable PBR materials per verified sub-mesh role
  const { clonedScene, chassisMat, baffleMat, trimMat } = useMemo(() => {
    const isLathedAccessory = placement.productId === 'alpha-iso-dock';

    // 1. Bead-blasted / brushed anodized aluminum enclosure
    const chassis = new THREE.MeshStandardMaterial({
      color: '#1d2327',
      normalMap: isLathedAccessory
        ? textures.brushedAlloyNormal
        : textures.anodizedMicroNormal,
      normalScale: new THREE.Vector2(isLathedAccessory ? 0.10 : 0.08, isLathedAccessory ? 0.10 : 0.08),
      roughness: 0.35,
      metalness: 0.85,
      envMapIntensity: 0.92,
    });

    // 2. Matte bead-blasted dark polymer / anodized acoustic front baffle
    const baffle = new THREE.MeshStandardMaterial({
      color: '#13171a',
      normalMap: textures.anodizedMicroNormal,
      normalScale: new THREE.Vector2(0.05, 0.05),
      roughness: 0.66,
      metalness: 0.18,
      envMapIntensity: 0.42,
    });

    // 3. CNC-machined satin stainless / titanium trim rings, waveguides, phase plugs & feet
    const trim = new THREE.MeshStandardMaterial({
      color: '#7d878d',
      normalMap: textures.brushedAlloyNormal,
      normalScale: new THREE.Vector2(0.10, 0.10),
      roughness: 0.33,
      metalness: 0.88,
      envMapIntensity: 0.96,
    });

    // 4. Pressed carbon-mineral transducer cone membrane
    const coneMat = new THREE.MeshStandardMaterial({
      color: '#1d2226',
      normalMap: textures.driverConeNormal,
      normalScale: new THREE.Vector2(0.15, 0.15),
      roughness: 0.54,
      metalness: 0.24,
      envMapIntensity: 0.48,
    });

    // 5. Matte butyl rubber / Sorbothane surround & bumpers
    const rubberMat = new THREE.MeshStandardMaterial({
      color: '#111417',
      roughness: 0.87,
      metalness: 0.03,
      envMapIntensity: 0.25,
    });

    // 6. Kvadrat-grade woven acoustic textile fascia & strap
    const fabricMat = new THREE.MeshStandardMaterial({
      color: isLathedAccessory ? '#262e32' : '#191f22',
      normalMap: textures.fabricNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.91,
      metalness: 0.0,
      envMapIntensity: 0.28,
    });

    // 7. Genuine muted gold-plated electrical contacts (ONLY pogo pins & rear binding posts)
    const electricalGoldMat = new THREE.MeshStandardMaterial({
      color: '#baa170',
      normalMap: textures.brushedAlloyNormal,
      normalScale: new THREE.Vector2(0.07, 0.07),
      roughness: 0.30,
      metalness: 0.91,
      envMapIntensity: 0.95,
    });

    // 8. Restrained porcelain status micro-indicator (zero neon glow)
    const statusIndicatorMat = new THREE.MeshStandardMaterial({
      color: '#DCDAD3',
      emissive: '#CFD6D8',
      emissiveIntensity: 0.12,
      roughness: 0.40,
      metalness: 0.0,
    });

    const merged = mergeSceneByMaterial(gltf.scene, (mesh) => {
      const srcMat = (Array.isArray(mesh.material)
        ? mesh.material[0]
        : mesh.material) as THREE.MeshStandardMaterial;
      const matName = (srcMat?.name ?? '').toLowerCase();
      const meshName = (mesh.name ?? '').toLowerCase();
      const tag = `${matName} ${meshName}`;

      if (tag.includes('led') || tag.includes('status_slit')) {
        return statusIndicatorMat;
      }
      if (tag.includes('dock_gold_pin') || tag.includes('dock_pin') || tag.includes('binding_post')) {
        return electricalGoldMat;
      }
      if (tag.includes('fabric') || tag.includes('fascia') || tag.includes('atmos_0') || tag.includes('atmos_-') || tag.includes('strap')) {
        if (tag.includes('clasp') || tag.includes('ring')) return trim;
        return fabricMat;
      }
      if (tag.includes('surround') || tag.includes('rubber') || tag.includes('bumper') || tag.includes('pad') || tag.includes('btn') || tag.includes('lug')) {
        return rubberMat;
      }
      if (tag.includes('cone') || tag.includes('waveguide') || tag.includes('dustcap')) {
        return coneMat;
      }
      if (tag.includes('baffle') || tag.includes('port') || tag.includes('io_plate') || tag.includes('basket')) {
        return baffle;
      }
      if (
        tag.includes('brass') ||
        tag.includes('copper') ||
        tag.includes('trim') ||
        tag.includes('plug') ||
        tag.includes('dome') ||
        tag.includes('rib') ||
        tag.includes('ring') ||
        tag.includes('foot') ||
        tag.includes('handle')
      ) {
        return trim;
      }

      return chassis;
    });

    return {
      clonedScene: merged,
      chassisMat: chassis,
      baffleMat: baffle,
      trimMat: trim,
    };
  }, [gltf.scene, placement.productId, textures]);

  useEffect(() => {
    const swatch = FINISH_SWATCHES[selectedFinish] ?? FINISH_SWATCHES.carbon;
    chassisMat.color.set(swatch.chassisHex);
    chassisMat.roughness = swatch.roughness;
    chassisMat.metalness = swatch.metalness;
    chassisMat.needsUpdate = true;

    baffleMat.color.set(swatch.baffleHex);
    baffleMat.needsUpdate = true;

    trimMat.color.set(swatch.trimHex);
    trimMat.needsUpdate = true;
  }, [selectedFinish, chassisMat, baffleMat, trimMat]);

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  // Pivot-centered rotation wrapper so X/Y/Z sculptural rotation pivots cleanly around the product's visual center!
  const centerY = placement.centerHeightOffset / placement.scale;

  useFrame((_, delta) => {
    const p = liveTimeline.assemblyProgress;
    const [wStart, wEnd] = placement.assemblyWindow;
    const t = evalStageProgress(p, wStart, wEnd);
    const inv = 1 - t;

    if (outerGroupRef.current) {
      outerGroupRef.current.visible = p >= wStart - 0.02;
      // Deliberate physical arc + subtle contact compression settle on arrival
      const arcLift = Math.sin(t * Math.PI) * 0.14 * inv;
      const contactSettle = t > 0.85 ? -Math.sin(((t - 0.85) / 0.15) * Math.PI) * 0.005 : 0;

      outerGroupRef.current.position.set(
        placement.position[0] + placement.assemblyOffset[0] * inv,
        placement.position[1] + placement.assemblyOffset[1] * inv + arcLift + contactSettle,
        placement.position[2] + placement.assemblyOffset[2] * inv
      );
      outerGroupRef.current.scale.setScalar(placement.scale * (0.92 + 0.08 * t));
    }

    if (shadowRef.current) {
      const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = t * 0.66;
      shadowRef.current.scale.setScalar(0.55 + 0.45 * t);
    }

    // Sculptural 20%/60%/20% 360-degree rotation + subtle X depth + subtle Z slant + manual drag override
    // Driven directly by smoothedScroll's chapterLocalU so 3D pose & camera are 100% frame-accurate!
    if (sculptGroupRef.current) {
      const manualDamp = 1 - Math.exp(-delta * 10.5);
      liveTimeline.manualYawOffset = THREE.MathUtils.lerp(
        liveTimeline.manualYawOffset,
        liveTimeline.targetManualYawOffset,
        manualDamp
      );

      let desiredYaw = placement.rotation[1] + placement.assemblyRotY * inv;
      let desiredPitchX = placement.rotation[0];
      let desiredSlantZ = placement.rotation[2];

      if (p >= 1 && liveTimeline.activeStopIndex === placement.stopIndex) {
        const localU = liveTimeline.chapterLocalU;
        const choreoR = Math.max(0, Math.min(1, (localU - 0.16) / 0.56));
        const exitFade = 1 - Math.max(0, Math.min(1, (localU - 0.88) / 0.12));

        const pose = evalSculpturalChoreography(
          choreoR,
          placement.rotationDirection,
          placement.sculpturalRestYaw,
          placement.maxPitchX,
          placement.maxSlantZ,
          placement.inspectionZoomDepth
        );

        desiredYaw =
          placement.rotation[1] +
          pose.yaw * exitFade +
          liveTimeline.manualYawOffset;
        desiredPitchX =
          placement.rotation[0] +
          pose.pitchX * exitFade +
          liveTimeline.manualPitchOffset * 0.45;
        desiredSlantZ = placement.rotation[2] + pose.slantZ * exitFade;
      }

      sculptGroupRef.current.rotation.set(desiredPitchX, desiredYaw, desiredSlantZ);
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (liveTimeline.phase !== 'ready') return;
    if (liveTimeline.activeStopIndex !== placement.stopIndex) {
      scrollToStop(placement.stopIndex);
    }
  };

  return (
    <group name={`installed-product-${placement.productId}`}>
      <mesh
        ref={shadowRef}
        position={[
          placement.position[0],
          placement.position[1] + 0.003,
          placement.position[2],
        ]}
        rotation={[-Math.PI / 2, 0, placement.rotation[1]]}
      >
        <planeGeometry args={placement.shadowFootprint} />
        <meshBasicMaterial
          map={textures.contactShadowDisc}
          transparent
          opacity={0.66}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
        />
      </mesh>

      <group
        ref={outerGroupRef}
        position={placement.position}
        scale={placement.scale}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        {/* Pivot at visual center height so subtle X/Z sculptural inclination never lifts base unnaturally */}
        <group position={[0, centerY, 0]}>
          <group
            ref={sculptGroupRef}
            rotation={[placement.rotation[0], placement.rotation[1], placement.rotation[2]]}
          >
            <group position={[0, -centerY, 0]}>
              <primitive object={clonedScene} />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

useGLTF.preload('/models/monolith_01.glb');
useGLTF.preload('/models/arc_cinema_bar.glb');
useGLTF.preload('/models/terra_sub.glb');
useGLTF.preload('/models/nomad_pro.glb');
useGLTF.preload('/models/room/iso_dock_residential.glb');
