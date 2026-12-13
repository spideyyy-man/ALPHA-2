import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import {
  FinishId,
  RoomProductPlacement,
} from '../../catalog/products';
import {
  applyProductFinishToMaterials,
  buildManufacturedProductScene,
} from '../../rendering/productHardwareMaterial';
import { RoomTextureSet } from '../../rendering/roomTextures';
import {
  evalSculpturalChoreography,
  evalStageProgress,
  liveTimeline,
  productMotions,
  scrollToStop,
} from '../timeline/assemblyController';
import { pointerBus } from '../../motion/motionEngine';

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
  const hoverLiftRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  const camForward = useMemo(() => new THREE.Vector3(), []);
  const camRight = useMemo(() => new THREE.Vector3(), []);
  const camUp = useMemo(() => new THREE.Vector3(), []);
  const worldUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const homePosVec = useMemo(() => new THREE.Vector3(...placement.position), [placement.position]);
  const stagePosVec = useMemo(() => new THREE.Vector3(...placement.position), [placement.position]);
  const lastStagePosVec = useMemo(() => new THREE.Vector3(...placement.position), [placement.position]);
  const livePosVec = useMemo(() => new THREE.Vector3(), []);

  const rig = useMemo(
    () => buildManufacturedProductScene(gltf.scene, placement.productId, textures),
    [gltf.scene, placement.productId, textures]
  );
  const { clonedScene, localCenter } = rig;

  useEffect(() => {
    return () => rig.dispose();
  }, [rig]);

  useEffect(() => {
    applyProductFinishToMaterials(rig, selectedFinish, placement.productId);
  }, [rig, selectedFinish, placement.productId]);

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  const massProfile = useMemo<'heavy' | 'medium' | 'light'>(() => {
    if (placement.productId === 'alpha-terra-sub' || placement.productId === 'alpha-monolith-01') {
      return 'heavy';
    }
    if (placement.productId === 'alpha-iso-dock' || placement.productId === 'alpha-nomad-pro') {
      return 'light';
    }
    return 'medium';
  }, [placement.productId]);

  useFrame((_, delta) => {
    const p = liveTimeline.assemblyProgress;
    const [wStart, wEnd] = placement.assemblyWindow;
    const tAsm = evalStageProgress(p, wStart, wEnd, massProfile);
    const invAsm = 1 - tAsm;

    const motion = productMotions[placement.stopIndex];
    const d = p >= 0.999 ? motion.departProgress : 0;
    const spin = p >= 0.999 ? motion.spinProgress : 0;
    const detailZoom = p >= 0.999 ? motion.detailZoomPulse : 0;

    const isFocusedActor = liveTimeline.visibleEditorialStopIndex === placement.stopIndex;
    const manualDamp = delta > 0.18 ? 1.0 : 1 - Math.exp(-delta * 10.5);

    // Tactile hover levitation when hovering a seated product in the wide architectural room
    const targetHover = hovered && p >= 0.999 && d < 0.05 ? 1 : 0;
    hoverLiftRef.current = THREE.MathUtils.lerp(hoverLiftRef.current, targetHover, manualDamp);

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
      outerGroupRef.current.visible = tAsm > 0.001;

      if (p < 0.999) {
        // Weighted arc approach + crisp 14mm gravitational Sorbothane final seat (never penetrates below Y=0!)
        const arcLift = Math.sin(tAsm * Math.PI) * 0.055 * invAsm;
        const seatDrop = tAsm > 0.88 ? Math.sin(((1 - tAsm) / 0.12) * Math.PI * 0.5) * 0.014 : 0.014;
        const entryScale = Math.min(1, tAsm / 0.15);
        const smoothScale = entryScale * entryScale * (3 - 2 * entryScale);

        outerGroupRef.current.position.set(
          placement.position[0] + placement.assemblyOffset[0] * invAsm,
          placement.position[1] + placement.assemblyOffset[1] * invAsm + arcLift + seatDrop * invAsm,
          placement.position[2] + placement.assemblyOffset[2] * invAsm
        );
        outerGroupRef.current.scale.setScalar(
          placement.scale * (0.001 + 0.999 * smoothScale)
        );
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
          placement.position[1] + hoverLiftRef.current * 0.014,
          placement.position[2]
        );
        outerGroupRef.current.scale.setScalar(
          placement.scale * (1 + hoverLiftRef.current * 0.016)
        );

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
      mat.opacity = tAsm * 0.74 * (1 - d * 0.84) * (1 - hoverLiftRef.current * 0.22);
      shadowRef.current.scale.setScalar(
        (0.55 + 0.45 * tAsm) * (1 + d * 0.38 + hoverLiftRef.current * 0.06)
      );
    }

    if (sculptGroupRef.current) {
      const homeYaw = placement.rotation[1];
      let desiredYaw = homeYaw + placement.assemblyRotY * invAsm;
      let desiredPitchX = placement.rotation[0];
      let desiredSlantZ = placement.rotation[2];

      if (p >= 0.999 && (spin > 0.0005 || d > 0.0005)) {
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

        // Subtle living specular response to cursor during hero stage inspection (yields when dragging)
        const cursorRestWeight =
          isFocusedActor && !liveTimeline.isManualInspect ? d * 0.045 : 0;

        desiredYaw = homeYaw + pose.yaw + userYaw * d + pointerBus.smoothX * cursorRestWeight;
        desiredPitchX =
          placement.rotation[0] +
          placement.stageBasePitch * d +
          pose.pitchX +
          userPitch * d -
          pointerBus.smoothY * cursorRestWeight * 0.55;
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
          opacity={0.74}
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
