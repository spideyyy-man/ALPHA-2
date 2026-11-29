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

  // Reusable zero-allocation vectors for 60-120fps foreground departure & pivot math
  const camForward = useMemo(() => new THREE.Vector3(), []);
  const camRight = useMemo(() => new THREE.Vector3(), []);
  const camUp = useMemo(() => new THREE.Vector3(), []);
  const worldUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const homePosVec = useMemo(() => new THREE.Vector3(...placement.position), [placement.position]);
  const stagePosVec = useMemo(() => new THREE.Vector3(), []);
  const livePosVec = useMemo(() => new THREE.Vector3(), []);

  // Calibrate physically believable PBR materials & compute exact 3D Box3 geometric center pivot
  const { clonedScene, localCenter, chassisMat, baffleMat, trimMat } = useMemo(() => {
    const isLathedAccessory = placement.productId === 'alpha-iso-dock';

    // 1. Bead-blasted / brushed anodized aluminum enclosure
    const chassis = new THREE.MeshStandardMaterial({
      color: '#282f34',
      normalMap: isLathedAccessory
        ? textures.brushedAlloyNormal
        : textures.anodizedMicroNormal,
      normalScale: new THREE.Vector2(isLathedAccessory ? 0.10 : 0.08, isLathedAccessory ? 0.10 : 0.08),
      roughness: 0.33,
      metalness: 0.86,
      envMapIntensity: 1.12,
    });

    // 2. Matte bead-blasted acoustic front baffle
    const baffle = new THREE.MeshStandardMaterial({
      color: '#15191c',
      normalMap: textures.anodizedMicroNormal,
      normalScale: new THREE.Vector2(0.05, 0.05),
      roughness: 0.64,
      metalness: 0.20,
      envMapIntensity: 0.48,
    });

    // 3. CNC-machined satin stainless / titanium trim rings, waveguides, phase plugs & feet
    const trim = new THREE.MeshStandardMaterial({
      color: '#9ba4aa',
      normalMap: textures.brushedAlloyNormal,
      normalScale: new THREE.Vector2(0.10, 0.10),
      roughness: 0.30,
      metalness: 0.90,
      envMapIntensity: 1.20,
    });

    // 4. Pressed carbon-mineral transducer cone membrane
    const coneMat = new THREE.MeshStandardMaterial({
      color: '#202529',
      normalMap: textures.driverConeNormal,
      normalScale: new THREE.Vector2(0.16, 0.16),
      roughness: 0.50,
      metalness: 0.26,
      envMapIntensity: 0.58,
    });

    // 5. Matte butyl rubber / Sorbothane surround & bumpers
    const rubberMat = new THREE.MeshStandardMaterial({
      color: '#121518',
      roughness: 0.86,
      metalness: 0.04,
      envMapIntensity: 0.28,
    });

    // 6. Kvadrat-grade woven acoustic textile fascia & strap
    const fabricMat = new THREE.MeshStandardMaterial({
      color: isLathedAccessory ? '#2c2926' : '#1b1f22',
      normalMap: textures.fabricNormal,
      normalScale: new THREE.Vector2(0.48, 0.48),
      roughness: 0.90,
      metalness: 0.0,
      envMapIntensity: 0.32,
    });

    // 7. Genuine muted gold-plated electrical contacts (strictly pogo pins & rear binding posts)
    const electricalGoldMat = new THREE.MeshStandardMaterial({
      color: '#bfa472',
      normalMap: textures.brushedAlloyNormal,
      normalScale: new THREE.Vector2(0.07, 0.07),
      roughness: 0.28,
      metalness: 0.92,
      envMapIntensity: 1.05,
    });

    // 8. Restrained warm-ivory status micro-indicator (zero neon glow)
    const statusIndicatorMat = new THREE.MeshStandardMaterial({
      color: '#EAE4DA',
      emissive: '#E4DDD0',
      emissiveIntensity: 0.14,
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

    // Exact 3D geometric bounding-box center so 360° sculptural rotation never wobbles off-axis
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
        // Gate 3: Parallel room-and-product installation trajectory into exact resting coordinates
        const arcLift = Math.sin(tAsm * Math.PI) * 0.15 * invAsm;
        const contactSettle =
          tAsm > 0.85 ? -Math.sin(((tAsm - 0.85) / 0.15) * Math.PI) * 0.006 : 0;

        outerGroupRef.current.position.set(
          placement.position[0] + placement.assemblyOffset[0] * invAsm,
          placement.position[1] + placement.assemblyOffset[1] * invAsm + arcLift + contactSettle,
          placement.position[2] + placement.assemblyOffset[2] * invAsm
        );
        outerGroupRef.current.scale.setScalar(placement.scale * (0.90 + 0.10 * tAsm));
      } else if (d > 0.0005) {
        // Gates 4 & 5: Time-Driven Physical Departure from Room Position -> Foreground Hero Stage!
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
        // Note: outerGroupRef origin is base Y, while visual center is at +localCenter[1]*scale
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

        // Smooth physical departure curve + subtle lift arc off the plinth/table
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

    // Contact shadow softens & expands naturally as the product lifts off its surface into foreground
    if (shadowRef.current) {
      shadowRef.current.visible = p >= wStart;
      const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = tAsm * 0.66 * (1 - d * 0.82);
      shadowRef.current.scale.setScalar((0.55 + 0.45 * tAsm) * (1 + d * 0.38));
    }

    // Independent Time-Driven 360° Sculptural Rotation around True 3D Geometric Center!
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
        {/* True 3D geometric Box3 center pivot so X/Y/Z sculptural rotation has zero orbital wobble */}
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
