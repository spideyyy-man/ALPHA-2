import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, MeshReflectorMaterial, useGLTF } from '@react-three/drei';
import { Plus, Minus, RotateCcw } from 'lucide-react';
import {
  CatalogProduct,
  FinishId,
  StudioCameraFrameId,
  StudioCameraFramePreset,
} from '../catalog/products';
import {
  applyProductFinishToMaterials,
  buildManufacturedProductScene,
} from './productHardwareMaterial';
import { StudioEnvironmentRig } from './StudioEnvironmentRig';
import { detectReducedMotion, QualitySettings } from './quality';
import { useRoomTextures } from './roomTextures';
import { pointerBus } from '../motion/motionEngine';

interface StudioProductStageProps {
  product: CatalogProduct;
  finish: FinishId;
  quality: QualitySettings;
  boothAngle?: 'primary' | 'alternate';
  className?: string;
}

const FRAME_ORDER: StudioCameraFrameId[] = ['hero', 'macro', 'front', 'profile'];

/**
 * Generates a true seamless L-curve infinity photography cyclorama sweep
 * flush at y = 0.00 directly beneath the hardware — zero clunky Lazy-Susan pedestal edge!
 */
function createSeamlessInfinitySweepGeometry(): THREE.BufferGeometry {
  const width = 18.0;
  const segmentsX = 1;
  const profile: [number, number][] = [];

  // Flat studio floor flush at y = -0.002 from z = +6.0 back to z = -2.65 (far beyond fog fade -> zero horizon seam!)
  profile.push([-0.002, 6.0]);
  profile.push([-0.002, -2.65]);

  // Smooth quarter-circle architectural cove radius R = 3.2m curving seamlessly up into backdrop
  const R = 3.2;
  const cz = -2.65;
  const cy = -0.002 + R;
  const curveSteps = 24;
  for (let i = 1; i <= curveSteps; i++) {
    const theta = -Math.PI * 0.5 - (i / curveSteps) * (Math.PI * 0.5);
    const z = cz + Math.cos(theta) * R;
    const y = cy + Math.sin(theta) * R;
    profile.push([y, z]);
  }

  // Tall seamless backdrop wall rising to y = 7.2
  profile.push([7.2, cz - R]);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const rows = profile.length;
  for (let r = 0; r < rows; r++) {
    const [y, z] = profile[r];
    const v = r / (rows - 1);
    for (let c = 0; c <= segmentsX; c++) {
      const u = c / segmentsX;
      const x = (u - 0.5) * width;
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let r = 0; r < rows - 1; r++) {
    const a = r * 2;
    const b = a + 1;
    const c = (r + 1) * 2;
    const d = c + 1;
    indices.push(a, b, d, a, d, c);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function StudioProductWorld({
  product,
  finish,
  quality,
  boothAngle,
  activeFrame,
  dragYawOffset,
  dragPitchOffset,
  zoomMultiplier,
  onFirstFrameReady,
}: {
  product: CatalogProduct;
  finish: FinishId;
  quality: QualitySettings;
  boothAngle?: 'primary' | 'alternate';
  activeFrame: StudioCameraFramePreset;
  dragYawOffset: number;
  dragPitchOffset: number;
  zoomMultiplier: number;
  onFirstFrameReady?: () => void;
}) {
  const gltf = useGLTF(product.modelUrl);
  const textures = useRoomTextures();
  const { camera, gl, scene } = useThree();
  const actorRef = useRef<THREE.Group>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);

  const currentYaw = useRef(0);
  const currentPitch = useRef(0);
  const currentCamPos = useRef(new THREE.Vector3(-1.0, 0.8, 2.2));
  const currentLookAt = useRef(new THREE.Vector3(0, 0.45, 0));
  const baseDistRef = useRef(2.2);
  const baseLookYRef = useRef(0.45);
  const warmFrames = useRef(0);
  const firstFrameSignaled = useRef(false);

  const rig = useMemo(
    () => buildManufacturedProductScene(gltf.scene, product.id, textures),
    [gltf.scene, product.id, textures]
  );

  useEffect(() => {
    return () => rig.dispose();
  }, [rig]);

  useEffect(() => {
    applyProductFinishToMaterials(rig, finish, product.id);
  }, [rig, finish, product.id]);

  const cycloramaGeom = useMemo(() => createSeamlessInfinitySweepGeometry(), []);

  const studioMaterials = useMemo(() => {
    const cycloramaMat = new THREE.MeshStandardMaterial({
      color: '#11141C',
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.025, 0.025),
      roughness: 0.86,
      metalness: 0.04,
      envMapIntensity: 0.34,
      side: THREE.DoubleSide,
    });
    const shadow = new THREE.MeshBasicMaterial({
      map: textures.contactShadowDisc,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    return { cycloramaMat, shadow };
  }, [textures]);

  useEffect(() => {
    return () => {
      cycloramaGeom.dispose();
      studioMaterials.cycloramaMat.dispose();
      studioMaterials.shadow.dispose();
    };
  }, [cycloramaGeom, studioMaterials]);

  const isStereoPair = product.id === 'alpha-studio-duo';
  const twinScene = useMemo(
    () => (isStereoPair ? rig.clonedScene.clone(true) : null),
    [isStereoPair, rig.clonedScene]
  );

  const normalizedScale = useMemo(() => {
    const [sx, sy, sz] = rig.localSize;
    const maxDim = Math.max(0.01, sx, sy, sz);
    if (product.id === 'alpha-arc-atmos') return 1.94 / maxDim;
    if (product.id === 'alpha-studio-duo') return 1.12 / maxDim;
    if (product.id === 'alpha-titan-800') return 1.54 / maxDim;
    if (product.id === 'alpha-iso-dock') return 1.06 / maxDim;
    if (product.id === 'alpha-pulse-mini') return 1.06 / maxDim;
    if (product.id === 'alpha-nomad-pro') return 1.24 / maxDim;
    return 1.38 / maxDim;
  }, [rig.localSize, product.id]);

  const singleUnitWidth = rig.localSize[0] * normalizedScale;
  const stereoOffset = singleUnitWidth * 0.66;
  const scaledWidth = isStereoPair ? singleUnitWidth * 2.34 : singleUnitWidth;
  const scaledHeight = rig.localSize[1] * normalizedScale;
  const scaledDepth = rig.localSize[2] * normalizedScale;

  // Resolve exact target camera position & lookAt for the current authored frame preset
  const resolveFrameCamera = (frame: StudioCameraFramePreset, zoomMult: number) => {
    const effZoom = Math.max(0.76, Math.min(2.25, frame.zoom * zoomMult));
    const dist = baseDistRef.current / effZoom;
    const lookX = frame.targetOffset[0];
    const lookY = baseLookYRef.current + frame.targetOffset[1];
    const lookZ = frame.targetOffset[2];
    const camX = lookX + dist * frame.camAzimuth;
    const camY = Math.max(
      0.12,
      lookY + dist * (0.14 + product.studioFraming.cameraElevationOffset * 0.42 + frame.camHeightBias * 0.45)
    );
    const camZ = lookZ + dist * Math.sqrt(Math.max(0.32, 1 - frame.camAzimuth * frame.camAzimuth));
    return {
      pos: new THREE.Vector3(camX, camY, camZ),
      target: new THREE.Vector3(lookX, lookY, lookZ),
    };
  };

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const fovDeg = 28;
    const fovRad = THREE.MathUtils.degToRad(fovDeg);
    const diagWidth = Math.hypot(scaledWidth, scaledDepth);
    const distMult = product.studioFraming.cameraDistanceMultiplier;
    const distForH = ((scaledHeight * 1.56) / (2 * Math.tan(fovRad * 0.5))) * distMult;
    const distForW = ((diagWidth * 1.44) / (2 * Math.tan(fovRad * 0.5) * 1.32)) * distMult;
    const dist = Math.max(1.56, distForH, distForW);

    baseDistRef.current = dist;
    baseLookYRef.current = scaledHeight * 0.48;

    const initial = resolveFrameCamera(activeFrame, 1);
    currentCamPos.current.copy(initial.pos);
    currentLookAt.current.copy(initial.target);
    currentYaw.current = product.studioFraming.baseYaw + activeFrame.yawDelta;
    currentPitch.current = product.studioFraming.basePitch + activeFrame.pitchDelta;

    persp.fov = fovDeg;
    persp.position.copy(initial.pos);
    persp.lookAt(initial.target);
    persp.updateProjectionMatrix();

    warmFrames.current = 0;
    if (typeof window !== 'undefined') {
      (window as unknown as { __ALPHA2_BOOTH_READY__?: boolean }).__ALPHA2_BOOTH_READY__ = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, boothAngle, scaledWidth, scaledHeight, scaledDepth, product.id]);

  useFrame((state, delta) => {
    const damp = boothAngle ? 1 : 1 - Math.exp(-delta * 6.8);
    const t = state.clock.elapsedTime;
    const motionMode = product.studioFraming.idleMotion;
    let idleYaw = 0;
    let idlePitch = 0;

    if (!boothAngle && !detectReducedMotion()) {
      if (motionMode === 'horizon-sweep') {
        idleYaw = Math.sin(t * 0.34) * 0.065;
      } else if (motionMode === 'top-tilt') {
        idleYaw = Math.sin(t * 0.42) * 0.05;
        idlePitch = Math.cos(t * 0.32) * 0.015;
      } else if (motionMode === 'portal-turn') {
        idleYaw = Math.sin(t * 0.38) * 0.055;
      } else {
        idleYaw = Math.sin(t * 0.40) * 0.048;
      }
    }

    const desiredYaw = product.studioFraming.baseYaw + activeFrame.yawDelta + dragYawOffset + idleYaw;
    const desiredPitch = product.studioFraming.basePitch + activeFrame.pitchDelta + dragPitchOffset + idlePitch;

    currentYaw.current = THREE.MathUtils.lerp(currentYaw.current, desiredYaw, damp);
    currentPitch.current = THREE.MathUtils.lerp(currentPitch.current, desiredPitch, damp);

    if (actorRef.current) {
      const tiltClearance =
        Math.abs(Math.sin(currentPitch.current)) * (scaledDepth * 0.54);
      actorRef.current.position.y = tiltClearance;
      actorRef.current.rotation.set(currentPitch.current, currentYaw.current, 0);
    }

    // Subtle pointer-driven studio softbox sweep so anodized chamfers & knurled dials catch organic highlights
    if (keyLightRef.current && !boothAngle && !detectReducedMotion()) {
      keyLightRef.current.position.set(
        -2.5 + pointerBus.smoothX * 0.85,
        4.1 + pointerBus.smoothY * 0.35,
        2.95
      );
    }

    const goal = resolveFrameCamera(activeFrame, boothAngle ? 1 : zoomMultiplier);
    if (!boothAngle && !detectReducedMotion()) {
      goal.pos.x += pointerBus.smoothX * 0.055;
      goal.pos.y += pointerBus.smoothY * 0.025;
    }

    currentCamPos.current.lerp(goal.pos, damp);
    currentLookAt.current.lerp(goal.target, damp);

    const persp = camera as THREE.PerspectiveCamera;
    persp.position.copy(currentCamPos.current);
    persp.lookAt(currentLookAt.current);

    if (boothAngle) {
      warmFrames.current += 1;
      if (warmFrames.current === 1) {
        try {
          gl.compile(scene, camera);
        } catch {
          // Ignore shader pre-compile error
        }
      }
      if (warmFrames.current >= 6 && typeof window !== 'undefined') {
        (window as unknown as { __ALPHA2_BOOTH_READY__?: boolean }).__ALPHA2_BOOTH_READY__ = true;
      }
    } else if (!firstFrameSignaled.current) {
      warmFrames.current += 1;
      if (warmFrames.current >= 2) {
        firstFrameSignaled.current = true;
        onFirstFrameReady?.();
      }
    }
  });

  const shadowScaleX = Math.max(0.45, scaledWidth * 1.32);
  const shadowScaleZ = Math.max(0.42, scaledDepth * 1.34);

  return (
    <>
      <color attach="background" args={['#090B10']} />
      <fog attach="fog" args={['#090B10', 2.8, 6.2]} />

      <StudioEnvironmentRig preset="studio" intensity={quality.envIntensity * 1.18} />

      {/* 4-Zone Museum Industrial Design Softbox Rig (AgX-Calibrated for Dark & Light Metals) */}
      <hemisphereLight args={['#EEF2F8', '#141720', 0.56]} />

      {/* 1. Primary Warm-Ivory Key Softbox (sculpts aluminum chamfers, knurled crowns & acoustic weaves) */}
      <directionalLight
        ref={keyLightRef}
        position={[-2.5, 4.1, 2.95]}
        color="#FBF6EE"
        intensity={2.85}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.6}
        shadow-camera-far={9.5}
        shadow-camera-left={-1.9}
        shadow-camera-right={1.9}
        shadow-camera-top={1.9}
        shadow-camera-bottom={-1.9}
        shadow-bias={-0.00022}
        shadow-normalBias={0.015}
      />

      {/* 2. Right-Rear Architectural Silver Contour Rim (separates Obsidian Titanium & Smoked Graphite cleanly) */}
      <spotLight
        position={[2.8, 2.85, -2.1]}
        color={product.orbitRimHex || '#E5EBF5'}
        intensity={5.6}
        angle={0.78}
        penumbra={0.92}
        decay={2}
      />

      {/* 3. Left-Rear Grazing Edge Kicker (illuminates vertical lamellae, horn louvers & passive radiators) */}
      <spotLight
        position={[-2.6, 1.95, -1.85]}
        color="#DCE8F8"
        intensity={3.4}
        angle={0.72}
        penumbra={0.95}
        decay={2}
      />

      {/* 4. Low Champagne Front-Right Fill Bounce (carves warm metallic sheen on phase plugs & badges) */}
      <pointLight
        position={[2.1, 1.15, 2.55]}
        color="#FFEEDB"
        intensity={2.9}
        distance={8.2}
        decay={2}
      />

      {/* 5. Soft Architectural Cove Wash Behind Product (creates gallery tonal depth with zero artificial glow) */}
      <pointLight
        position={[0.0, 1.45, -2.35]}
        color="#B8C4DA"
        intensity={2.4}
        distance={6.0}
        decay={2}
      />

      {/* Seamless Curved Infinity Photography Cyclorama Flush at y = 0.00 */}
      <mesh geometry={cycloramaGeom} receiveShadow material={studioMaterials.cycloramaMat} />

      {/* Oversized Edge-Free Honed Obsidian Studio Reflection Floor (dissolves cleanly into fog with zero horizon seam!) */}
      {quality.tier !== 'low' && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0004, 0]}>
          <circleGeometry args={[7.5, 64]} />
          <MeshReflectorMaterial
            resolution={quality.reflectorResolution}
            blur={[400, 140]}
            mixBlur={0.96}
            mixStrength={0.28}
            roughness={0.54}
            depthScale={0.45}
            minDepthThreshold={0.45}
            maxDepthThreshold={1.35}
            color="#0A0C12"
            metalness={0.10}
            mirror={0.36}
          />
        </mesh>
      )}

      {/* Grounded Baked 1-Frame Architectural Contact Shadow directly under Hardware Feet */}
      {quality.contactShadows && (
        <ContactShadows
          position={[0, 0.0016, 0]}
          opacity={0.58}
          scale={Math.max(scaledWidth, scaledDepth) * 2.8}
          blur={1.75}
          far={1.8}
          resolution={256}
          frames={1}
          color="#020305"
        />
      )}

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.0011, 0]}
        material={studioMaterials.shadow}
      >
        <planeGeometry args={[shadowScaleX, shadowScaleZ]} />
      </mesh>

      {/* Product Hardware Sculpture */}
      <group ref={actorRef} position={[0, 0, 0]}>
        {isStereoPair && twinScene ? (
          <>
            <group position={[-stereoOffset, 0, 0]} rotation={[0, 0.14, 0]}>
              <group
                scale={normalizedScale}
                position={[
                  -rig.localCenter[0] * normalizedScale,
                  -rig.minY * normalizedScale,
                  -rig.localCenter[2] * normalizedScale,
                ]}
              >
                <primitive object={rig.clonedScene} />
              </group>
            </group>
            <group position={[stereoOffset, 0, 0]} rotation={[0, -0.14, 0]}>
              <group
                scale={normalizedScale}
                position={[
                  -rig.localCenter[0] * normalizedScale,
                  -rig.minY * normalizedScale,
                  -rig.localCenter[2] * normalizedScale,
                ]}
              >
                <primitive object={twinScene} />
              </group>
            </group>
          </>
        ) : (
          <group
            scale={normalizedScale}
            position={[
              -rig.localCenter[0] * normalizedScale,
              -rig.minY * normalizedScale,
              -rig.localCenter[2] * normalizedScale,
            ]}
          >
            <primitive object={rig.clonedScene} />
          </group>
        )}
      </group>
    </>
  );
}

export function StudioProductStage({
  product,
  finish,
  quality,
  boothAngle,
  className = '',
}: StudioProductStageProps) {
  const defaultFrameId: StudioCameraFrameId = boothAngle === 'alternate' ? 'macro' : 'hero';
  const [activeFrameId, setActiveFrameId] = useState<StudioCameraFrameId>(defaultFrameId);
  const [dragYawOffset, setDragYawOffset] = useState(0);
  const [dragPitchOffset, setDragPitchOffset] = useState(0);
  const [zoomMultiplier, setZoomMultiplier] = useState(1);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  const dragRef = useRef({ active: false, pointerId: -1, lastX: 0, lastY: 0 });
  const cleanupLossRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setActiveFrameId(boothAngle === 'alternate' ? 'macro' : 'hero');
    setDragYawOffset(0);
    setDragPitchOffset(0);
    setZoomMultiplier(1);
    setHasInteracted(false);
    setContextLost(false);
    setCanvasReady(false);
  }, [product.id, boothAngle]);

  useEffect(() => {
    return () => {
      cleanupLossRef.current?.();
      cleanupLossRef.current = null;
    };
  }, []);

  const activeFrame =
    product.studioFraming.cameraFrames[activeFrameId] ?? product.studioFraming.cameraFrames.hero;

  const selectFrame = (frameId: StudioCameraFrameId) => {
    setActiveFrameId(frameId);
    setDragYawOffset(0);
    setDragPitchOffset(0);
    setZoomMultiplier(1);
    setHasInteracted(frameId !== 'hero');
  };

  if (contextLost) {
    return (
      <div
        data-testid="studio-3d-stage"
        className={`relative flex items-center justify-center overflow-hidden bg-[#090B10] ${className}`}
      >
        <img
          src={product.studioPortraits.primary}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      data-testid="studio-3d-stage"
      data-cursor={boothAngle ? undefined : '360°'}
      className={`relative overflow-hidden bg-[#090B10] select-none ${
        boothAngle ? '' : 'cursor-grab active:cursor-grabbing'
      } ${className}`}
      style={{ touchAction: boothAngle ? 'auto' : 'none' }}
      onWheel={(e) => {
        if (boothAngle) return;
        e.preventDefault();
        setHasInteracted(true);
        setZoomMultiplier((prev) =>
          Math.max(0.76, Math.min(1.42, prev - e.deltaY * 0.0006))
        );
      }}
      onPointerDown={(e) => {
        if (boothAngle) return;
        if ((e.target as HTMLElement | null)?.closest('button')) return;
        dragRef.current = {
          active: true,
          pointerId: e.pointerId,
          lastX: e.clientX,
          lastY: e.clientY,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
        const dx = e.clientX - dragRef.current.lastX;
        const dy = e.clientY - dragRef.current.lastY;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          setHasInteracted(true);
          setDragYawOffset((prev) => prev + dx * 0.0085);
          setDragPitchOffset((prev) => Math.max(-0.22, Math.min(0.42, prev + dy * 0.0055)));
        }
      }}
      onPointerUp={(e) => {
        if (dragRef.current.pointerId === e.pointerId) {
          dragRef.current.active = false;
        }
      }}
    >
      {/* Instant 0ms Studio Portrait Underlay — Zero Black Flash While WebGL Hydrates */}
      {!boothAngle && !canvasReady && (
        <img
          src={product.studioPortraits.primary}
          alt={product.name}
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover"
        />
      )}

      <Canvas
        className={`relative z-0 transition-opacity duration-500 ${
          boothAngle || canvasReady ? 'opacity-100' : 'opacity-0'
        }`}
        dpr={boothAngle ? 1.5 : quality.dpr}
        shadows="percentage"
        camera={{ position: [-1.0, 0.78, 2.25], fov: 28, near: 0.04, far: 24 }}
        gl={{
          antialias: quality.antialias,
          preserveDrawingBuffer: Boolean(boothAngle),
          toneMapping: THREE.AgXToneMapping,
          toneMappingExposure: 1.06,
        }}
        onCreated={({ gl }) => {
          const onLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          gl.domElement.addEventListener('webglcontextlost', onLost, false);
          cleanupLossRef.current = () => {
            gl.domElement.removeEventListener('webglcontextlost', onLost, false);
          };
        }}
      >
        <Suspense fallback={null}>
          <StudioProductWorld
            product={product}
            finish={finish}
            quality={quality}
            boothAngle={boothAngle}
            activeFrame={activeFrame}
            dragYawOffset={dragYawOffset}
            dragPitchOffset={dragPitchOffset}
            zoomMultiplier={zoomMultiplier}
            onFirstFrameReady={() => setCanvasReady(true)}
          />
        </Suspense>
      </Canvas>

      {/* Live Authored Camera Frame Instrumentation Bar */}
      {!boothAngle && (
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-col gap-2">
          <div className="hidden items-center justify-between sm:flex">
            <span
              data-testid="studio-active-frame-caption"
              className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#F3F4F6]/52"
            >
              Frame · {activeFrame.frameTitle}
            </span>
          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-2.5"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="pointer-events-auto flex items-center divide-x divide-[#F3F4F6]/10 rounded-[2px] border border-[#F3F4F6]/14 bg-[#08090C]/88 backdrop-blur-md">
              {FRAME_ORDER.map((fid) => {
                const preset = product.studioFraming.cameraFrames[fid];
                const isCurrent = activeFrameId === fid;
                return (
                  <button
                    key={fid}
                    type="button"
                    data-testid={`studio-frame-${fid}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectFrame(fid);
                    }}
                    className={`px-3 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] transition-colors ${
                      isCurrent
                        ? 'bg-[#F3F4F6] font-medium text-[#08090C]'
                        : 'text-[#F3F4F6]/62 hover:text-[#F3F4F6]'
                    }`}
                  >
                    {preset.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={(e) => {
                  e.stopPropagation();
                  setHasInteracted(true);
                  setZoomMultiplier((z) => Math.max(0.76, Number((z - 0.14).toFixed(2))));
                }}
                className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F3F4F6]/16 bg-[#08090C]/88 text-[#F3F4F6]/80 transition-colors hover:border-[#F3F4F6]/50 hover:text-[#F3F4F6]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={(e) => {
                  e.stopPropagation();
                  setHasInteracted(true);
                  setZoomMultiplier((z) => Math.min(1.42, Number((z + 0.14).toFixed(2))));
                }}
                className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F3F4F6]/16 bg-[#08090C]/88 text-[#F3F4F6]/80 transition-colors hover:border-[#F3F4F6]/50 hover:text-[#F3F4F6]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              {hasInteracted && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    selectFrame('hero');
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#F3F4F6]/24 bg-[#08090C]/92 px-3 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#F3F4F6] transition-colors hover:bg-[#F3F4F6] hover:text-[#08090C]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
