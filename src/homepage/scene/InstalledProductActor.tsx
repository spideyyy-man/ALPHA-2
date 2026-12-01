import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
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
  productMotions,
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
  const { camera, size } = useThree();

  const outerGroupRef = useRef<THREE.Group>(null);
  const sculptGroupRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const camForward = useMemo(() => new THREE.Vector3(), []);
  const camRight = useMemo(() => new THREE.Vector3(), []);
  const camUp = useMemo(() => new THREE.Vector3(), []);
  const worldUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const homePosVec = useMemo(() => new THREE.Vector3(...placement.position), [placement.position]);
  const stagePosVec = useMemo(() => new THREE.Vector3(...placement.position), [placement.position]);
  const lastStagePosVec = useMemo(() => new THREE.Vector3(...placement.position), [placement.position]);
  const livePosVec = useMemo(() => new THREE.Vector3(), []);

  // Gate B — Physically Plausible Manufactured Hardware Materials (MeshPhysicalMaterial + High-Res Micro-Maps)
  const { clonedScene, localCenter, chassisMat, baffleMat, trimMat } = useMemo(() => {
    const isLathedAccessory = placement.productId === 'alpha-iso-dock';

    // 1. Bead-blasted / brushed hard-anodized billet aluminum enclosure
    const chassis = new THREE.MeshPhysicalMaterial({
      color: '#262b2f',
      normalMap: isLathedAccessory
        ? textures.brushedAlloyNormal
        : textures.anodizedMicroNormal,
      roughnessMap: isLathedAccessory
        ? textures.brushedAlloyRoughness
        : textures.anodizedRoughness,
      normalScale: new THREE.Vector2(isLathedAccessory ? 0.13 : 0.11, isLathedAccessory ? 0.13 : 0.11),
      roughness: isLathedAccessory ? 0.34 : 0.42,
      metalness: 0.85,
      clearcoat: 0.07,
      clearcoatRoughness: 0.48,
      envMapIntensity: 0.96,
    });

    // 2. Matte bead-blasted polymer / anodized acoustic front baffle
    const baffle = new THREE.MeshPhysicalMaterial({
      color: '#15181b',
      normalMap: textures.anodizedMicroNormal,
      roughnessMap: textures.anodizedRoughness,
      normalScale: new THREE.Vector2(0.07, 0.07),
      roughness: 0.68,
      metalness: 0.15,
      clearcoat: 0.02,
      envMapIntensity: 0.44,
    });

    // 3. CNC-brushed satin titanium / stainless trim rings, waveguides, handles & isolation cones
    const trim = new THREE.MeshPhysicalMaterial({
      color: '#9ea6ac',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      normalScale: new THREE.Vector2(0.13, 0.13),
      roughness: 0.34,
      metalness: 0.90,
      clearcoat: 0.04,
      clearcoatRoughness: 0.36,
      envMapIntensity: 1.06,
    });

    // 4. Pressed woven carbon-mineral transducer cone membrane
    const coneMat = new THREE.MeshPhysicalMaterial({
      color: '#1e2125',
      normalMap: textures.driverConeNormal,
      roughnessMap: textures.driverConeRoughness,
      normalScale: new THREE.Vector2(0.20, 0.20),
      roughness: 0.60,
      metalness: 0.14,
      envMapIntensity: 0.45,
    });

    // 5. Matte vulcanized butyl elastomer surround & bumpers
    const rubberMat = new THREE.MeshStandardMaterial({
      color: '#121416',
      roughnessMap: textures.anodizedRoughness,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.24,
    });

    // 6. Kvadrat-grade woven acoustic textile fascia & strap with realistic cloth sheen
    const fabricMat = new THREE.MeshPhysicalMaterial({
      color: isLathedAccessory ? '#34302c' : '#242527',
      map: textures.acousticTextileColor,
      normalMap: textures.fabricNormal,
      normalScale: new THREE.Vector2(0.54, 0.54),
      roughness: 0.92,
      metalness: 0.0,
      sheen: 0.58,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color('#524d47'),
      envMapIntensity: 0.32,
    });

    // 7. Genuine satin gold-plated electrical contacts (strictly pogo pins & rear binding posts)
    const electricalGoldMat = new THREE.MeshPhysicalMaterial({
      color: '#bca16d',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      normalScale: new THREE.Vector2(0.08, 0.08),
      roughness: 0.32,
      metalness: 0.92,
      envMapIntensity: 1.02,
    });

    // 8. Restrained warm-ivory status micro-indicator (zero neon glow)
    const statusIndicatorMat = new THREE.MeshStandardMaterial({
      color: '#EAE3D8',
      emissive: '#E0D6C6',
      emissiveIntensity: 0.12,
      roughness: 0.42,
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

    merged.traverse((n) => {
      const m = n as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });

    const bbox = new THREE.Box3().setFromObject(merged);
    const ctr = new THREE.Vector3();
    bbox.getCenter(ctr);

    return {
      clonedScene: merged,
      localCenter: [ctr.x, ctr.y, ctr.z] as [number, number, number],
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

  useFrame((_, delta) => {
    const p = liveTimeline.assemblyProgress;
    const [wStart, wEnd] = placement.assemblyWindow;
    const tAsm = evalStageProgress(p, wStart, wEnd);
    const invAsm = 1 - tAsm;

    const motion = productMotions[placement.stopIndex];
    const d = p >= 1 ? motion.departProgress : 0;
    const spin = p >= 1 ? motion.spinProgress : 0;
    const detailZoom = p >= 1 ? motion.detailZoomPulse : 0;

    const isFocusedActor = liveTimeline.visibleEditorialStopIndex === placement.stopIndex;
    const manualDamp = delta > 0.18 ? 1.0 : 1 - Math.exp(-delta * 10.5);

    if (isFocusedActor) {
      liveTimeline.manualYawOffset = THREE.MathUtils.lerp(
        liveTimeline.manualYawOffset,
        liveTimeline.targetManualYawOffset,
        manualDamp
      );
      liveTimeline.manualPitchOffset = THREE.MathUtils.lerp(
        liveTimeline.manualPitchOffset,
        liveTimeline.targetManualPitchOffset,
        manualDamp
      );
      liveTimeline.manualZoomFactor = THREE.MathUtils.lerp(
        liveTimeline.manualZoomFactor,
        liveTimeline.targetManualZoomFactor,
        manualDamp
      );
    }

    if (outerGroupRef.current) {
      outerGroupRef.current.visible = p >= wStart - 0.015;

      if (p < 1) {
        const arcLift = Math.sin(tAsm * Math.PI) * 0.14 * invAsm;
        const contactSettle =
          tAsm > 0.85 ? -Math.sin(((tAsm - 0.85) / 0.15) * Math.PI) * 0.006 : 0;

        outerGroupRef.current.position.set(
          placement.position[0] + placement.assemblyOffset[0] * invAsm,
          placement.position[1] + placement.assemblyOffset[1] * invAsm + arcLift + contactSettle,
          placement.position[2] + placement.assemblyOffset[2] * invAsm
        );
        outerGroupRef.current.scale.setScalar(placement.scale * (0.92 + 0.08 * tAsm));
      } else if (d > 0.0005) {
        const isActivelyStaged =
          motion?.stagePhase !== 'exiting' &&
          liveTimeline.activeStopIndex === placement.stopIndex;

        if (isActivelyStaged) {
          const persp = camera as THREE.PerspectiveCamera;
          persp.getWorldDirection(camForward).normalize();
          camRight.crossVectors(camForward, worldUp).normalize();
          camUp.crossVectors(camRight, camForward).normalize();

          const aspect = size.width / Math.max(1, size.height);
          const isPortrait = aspect < 1.05;

          const zoomFactor =
            (isFocusedActor ? liveTimeline.manualZoomFactor : 1) *
            (1 - detailZoom * placement.inspectionZoomDepth) *
            (isPortrait ? 1.54 : 1.0);

          const effectiveDist = Math.max(0.46, placement.stageDistance * zoomFactor);
          const halfH = effectiveDist * Math.tan(THREE.MathUtils.degToRad(persp.fov * 0.5));
          const halfW = halfH * aspect;

          const horizShift = isPortrait ? 0 : placement.stageHorizontalOffset * halfW;
          const centerWorldH = localCenter[1] * placement.scale;
          const vertShift =
            (isPortrait ? 0.44 * halfH : placement.stageVerticalOffset * halfH) -
            centerWorldH -
            detailZoom * placement.inspectionZoomFocusY;

          stagePosVec
            .copy(persp.position)
            .addScaledVector(camForward, effectiveDist)
            .addScaledVector(camRight, horizShift)
            .addScaledVector(camUp, vertShift);

          lastStagePosVec.copy(stagePosVec);
        } else {
          stagePosVec.copy(lastStagePosVec);
        }

        const arc = Math.sin(d * Math.PI) * placement.departArcLift;
        livePosVec.lerpVectors(homePosVec, stagePosVec, d);
        livePosVec.y += arc;

        outerGroupRef.current.position.copy(livePosVec);
        outerGroupRef.current.scale.setScalar(placement.scale);

        if (isFocusedActor || liveTimeline.activeStopIndex === placement.stopIndex) {
          liveTimeline.activeDepartProgress = d;
          liveTimeline.activeDetailZoomPulse = detailZoom;
          liveTimeline.activeProductWorldPos = [livePosVec.x, livePosVec.y, livePosVec.z];
        }
      } else {
        outerGroupRef.current.position.set(
          placement.position[0],
          placement.position[1],
          placement.position[2]
        );
        outerGroupRef.current.scale.setScalar(placement.scale);

        if (liveTimeline.activeStopIndex === placement.stopIndex) {
          liveTimeline.activeDepartProgress = 0;
          liveTimeline.activeDetailZoomPulse = 0;
          liveTimeline.activeProductWorldPos = [...placement.position];
        }
      }
    }

    if (shadowRef.current) {
      shadowRef.current.visible = p >= wStart;
      const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = tAsm * 0.72 * (1 - d * 0.84);
      shadowRef.current.scale.setScalar((0.55 + 0.45 * tAsm) * (1 + d * 0.38));
    }

    if (sculptGroupRef.current) {
      const homeYaw = placement.rotation[1];
      let desiredYaw = homeYaw + placement.assemblyRotY * invAsm;
      let desiredPitchX = placement.rotation[0];
      let desiredSlantZ = placement.rotation[2];

      if (p >= 1 && (spin > 0.0005 || d > 0.0005)) {
        const refPos = outerGroupRef.current ? outerGroupRef.current.position : homePosVec;
        const facingCamYaw = Math.atan2(
          camera.position.x - refPos.x,
          camera.position.z - refPos.z
        );
        const shortestFaceDelta = Math.atan2(
          Math.sin(facingCamYaw - homeYaw),
          Math.cos(facingCamYaw - homeYaw)
        );

        const pose = evalSculpturalChoreography(
          spin,
          placement.rotationDirection,
          shortestFaceDelta + placement.sculpturalRestYaw,
          placement.maxPitchX,
          placement.maxSlantZ
        );

        const userYaw = isFocusedActor ? liveTimeline.manualYawOffset : 0;
        const userPitch = isFocusedActor ? liveTimeline.manualPitchOffset * 0.55 : 0;

        desiredYaw = homeYaw + pose.yaw + userYaw * d;
        desiredPitchX =
          placement.rotation[0] +
          placement.stageBasePitch * d +
          pose.pitchX +
          userPitch * d;
        desiredSlantZ = placement.rotation[2] + pose.slantZ;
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
          opacity={0.72}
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
        <group position={localCenter}>
          <group
            ref={sculptGroupRef}
            rotation={[placement.rotation[0], placement.rotation[1], placement.rotation[2]]}
          >
            <group position={[-localCenter[0], -localCenter[1], -localCenter[2]]}>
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
