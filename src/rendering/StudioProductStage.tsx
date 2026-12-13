import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, MeshReflectorMaterial, useGLTF } from '@react-three/drei';
import { Plus, Minus, RotateCcw } from 'lucide-react';
import { CatalogProduct, FinishId } from '../catalog/products';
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

type AnglePresetId = 'hero' | 'front' | 'side' | 'top';

const ANGLE_PRESETS: Record<AnglePresetId, { label: string; yawDelta: number; pitchDelta: number }> = {
  hero: { label: '3/4', yawDelta: 0, pitchDelta: 0 },
  front: { label: 'Front', yawDelta: -0.26, pitchDelta: 0.02 },
  side: { label: 'Profile', yawDelta: 1.12, pitchDelta: 0.02 },
  top: { label: 'Top', yawDelta: -0.18, pitchDelta: 0.34 },
};

/**
 * Generates a true seamless L-curve infinity photography cyclorama sweep (zero floor-wall crease!).
 */
function createInfinityCycloramaGeometry(): THREE.BufferGeometry {
  const width = 14.0;
  const segmentsX = 1;
  const profile: [number, number][] = [];

  // Flat studio floor from z = +4.2 back to z = -1.2 at y = -0.58
  profile.push([-0.58, 4.2]);
  profile.push([-0.58, -1.2]);

  // Smooth quarter-circle infinity cove radius R = 2.15m curving seamlessly up into backdrop
  const R = 2.15;
  const cx = -1.2;
  const cy = -0.58 + R;
  const curveSteps = 20;
  for (let i = 1; i <= curveSteps; i++) {
    const theta = -Math.PI * 0.5 - (i / curveSteps) * (Math.PI * 0.5);
    const z = cx + Math.cos(theta) * R;
    const y = cy + Math.sin(theta) * R;
    profile.push([y, z]);
  }

  // Tall seamless backdrop wall rising to y = 5.4
  profile.push([5.4, cx - R]);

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
  targetYaw,
  targetPitch,
  zoomFactor,
  onFirstFrameReady,
}: {
  product: CatalogProduct;
  finish: FinishId;
  quality: QualitySettings;
  boothAngle?: 'primary' | 'alternate';
  targetYaw: number;
  targetPitch: number;
  zoomFactor: number;
  onFirstFrameReady?: () => void;
}) {
  const gltf = useGLTF(product.modelUrl);
  const textures = useRoomTextures();
  const { camera, gl, scene } = useThree();
  const actorRef = useRef<THREE.Group>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const currentYaw = useRef(0);
  const currentPitch = useRef(0);
  const currentZoom = useRef(1);
  const baseDistRef = useRef(2.4);
  const lookYRef = useRef(0.5);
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

  const useDarkDeck = finish === 'frost' || finish === 'lime';
  const cycloramaGeom = useMemo(() => createInfinityCycloramaGeometry(), []);

  const plinthMaterials = useMemo(() => {
    const frostDeck = new THREE.MeshStandardMaterial({
      color: '#EAE7E0',
      map: textures.travertineColor,
      normalMap: textures.stoneNormal,
      roughnessMap: textures.stoneRoughness,
      normalScale: new THREE.Vector2(0.10, 0.10),
      roughness: 0.56,
      metalness: 0.0,
      envMapIntensity: 0.55,
    });
    const graphiteDeck = new THREE.MeshStandardMaterial({
      color: '#F2F3F5',
      map: textures.pietraMarbleColor,
      normalMap: textures.stoneNormal,
      roughnessMap: textures.stoneRoughness,
      normalScale: new THREE.Vector2(0.14, 0.14),
      roughness: 0.44,
      metalness: 0.06,
      envMapIntensity: 0.72,
    });
    const titaniumBezel = new THREE.MeshPhysicalMaterial({
      color: '#D5DAE3',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      roughness: 0.22,
      metalness: 0.94,
      anisotropy: 0.72,
      envMapIntensity: 1.25,
    });
    const pedestalSkirt = new THREE.MeshStandardMaterial({
      color: '#13161E',
      normalMap: textures.anodizedMicroNormal,
      roughnessMap: textures.anodizedRoughness,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughness: 0.48,
      metalness: 0.35,
      envMapIntensity: 0.60,
    });
    const cycloramaMat = new THREE.MeshStandardMaterial({
      color: '#0D0F14',
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.03, 0.03),
      roughness: 0.90,
      metalness: 0.02,
      envMapIntensity: 0.30,
      side: THREE.DoubleSide,
    });
    const shadow = new THREE.MeshBasicMaterial({
      map: textures.contactShadowDisc,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    return { frostDeck, graphiteDeck, titaniumBezel, pedestalSkirt, cycloramaMat, shadow };
  }, [textures]);

  useEffect(() => {
    return () => {
      cycloramaGeom.dispose();
      Object.values(plinthMaterials).forEach((m) => m.dispose());
    };
  }, [cycloramaGeom, plinthMaterials]);

  const isStereoPair = product.id === 'alpha-studio-duo';
  const twinScene = useMemo(
    () => (isStereoPair ? rig.clonedScene.clone(true) : null),
    [isStereoPair, rig.clonedScene]
  );

  const normalizedScale = useMemo(() => {
    const [sx, sy, sz] = rig.localSize;
    const maxDim = Math.max(0.01, sx, sy, sz);
    if (product.id === 'alpha-arc-atmos') return 1.88 / maxDim;
    if (product.id === 'alpha-studio-duo') return 1.10 / maxDim;
    if (product.id === 'alpha-titan-800') return 1.50 / maxDim;
    if (product.id === 'alpha-iso-dock') return 0.96 / maxDim;
    if (product.id === 'alpha-pulse-mini') return 1.02 / maxDim;
    if (product.id === 'alpha-nomad-pro') return 1.18 / maxDim;
    return 1.36 / maxDim;
  }, [rig.localSize, product.id]);

  const singleUnitWidth = rig.localSize[0] * normalizedScale;
  const stereoOffset = singleUnitWidth * 0.68;
  const scaledWidth = isStereoPair ? singleUnitWidth * 2.38 : singleUnitWidth;
  const scaledHeight = rig.localSize[1] * normalizedScale;
  const scaledDepth = rig.localSize[2] * normalizedScale;

  const turntableRadiusX =
    product.id === 'alpha-arc-atmos'
      ? 1.24
      : product.id === 'alpha-studio-duo'
        ? 1.18
        : Math.max(0.76, scaledWidth * 0.88);
  const turntableRadiusZ =
    product.id === 'alpha-arc-atmos'
      ? 0.62
      : product.id === 'alpha-studio-duo'
        ? 0.76
        : Math.max(0.72, Math.max(scaledDepth * 0.96, turntableRadiusX * 0.88));

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const fovDeg = 30;
    const fovRad = THREE.MathUtils.degToRad(fovDeg);
    const diagWidth = Math.hypot(scaledWidth, scaledDepth);
    const distMult = product.studioFraming.cameraDistanceMultiplier;
    const distForH = ((scaledHeight * 1.68) / (2 * Math.tan(fovRad * 0.5))) * distMult;
    const distForW = ((diagWidth * 1.50) / (2 * Math.tan(fovRad * 0.5) * 1.28)) * distMult;
    const dist = Math.max(1.78, distForH, distForW);

    baseDistRef.current = dist;
    const lookY = scaledHeight * 0.46;
    lookYRef.current = lookY;
    const camY = lookY + dist * (0.20 + product.studioFraming.cameraElevationOffset * 0.5);

    if (boothAngle === 'alternate') {
      persp.position.set(dist * 0.48, camY, dist * 0.90);
    } else if (boothAngle === 'primary') {
      persp.position.set(-dist * 0.40, camY, dist * 0.93);
    } else {
      persp.position.set(-dist * 0.36, camY, dist * 0.95);
    }
    persp.fov = fovDeg;
    persp.lookAt(0, lookY, 0);
    persp.updateProjectionMatrix();
    currentZoom.current = 1;
    warmFrames.current = 0;
    if (typeof window !== 'undefined') {
      (window as unknown as { __ALPHA2_BOOTH_READY__?: boolean }).__ALPHA2_BOOTH_READY__ = false;
    }
  }, [
    camera,
    boothAngle,
    scaledWidth,
    scaledHeight,
    scaledDepth,
    product.id,
    product.studioFraming,
  ]);

  useFrame((state, delta) => {
    const damp = 1 - Math.exp(-delta * 8.5);
    const basePoseYaw =
      boothAngle === 'alternate'
        ? -0.48
        : product.studioFraming.baseYaw;

    const t = state.clock.elapsedTime;
    const motionMode = product.studioFraming.idleMotion;
    let idleYaw = 0;
    let idlePitch = 0;

    if (!boothAngle && !detectReducedMotion()) {
      if (motionMode === 'horizon-sweep') {
        idleYaw = Math.sin(t * 0.36) * 0.085;
      } else if (motionMode === 'top-tilt') {
        idleYaw = Math.sin(t * 0.44) * 0.06;
        idlePitch = Math.cos(t * 0.34) * 0.02;
      } else if (motionMode === 'portal-turn') {
        idleYaw = Math.sin(t * 0.40) * 0.07;
      } else {
        idleYaw = Math.sin(t * 0.42) * 0.055;
      }
    }

    currentYaw.current = THREE.MathUtils.lerp(
      currentYaw.current,
      basePoseYaw + targetYaw + idleYaw,
      boothAngle ? 1 : damp
    );
    currentPitch.current = THREE.MathUtils.lerp(
      currentPitch.current,
      product.studioFraming.basePitch + targetPitch + idlePitch,
      boothAngle ? 1 : damp
    );

    if (actorRef.current) {
      const tiltClearance =
        Math.abs(Math.sin(currentPitch.current)) * (scaledDepth * 0.56);
      actorRef.current.position.y = tiltClearance;
      actorRef.current.rotation.set(currentPitch.current, currentYaw.current, 0);
    }

    // Subtle cursor-driven studio softbox sweep so anodized metal & titanium glisten organically
    if (keyLightRef.current && !boothAngle && !detectReducedMotion()) {
      keyLightRef.current.position.set(
        -2.4 + pointerBus.smoothX * 0.75,
        3.85 + pointerBus.smoothY * 0.35,
        2.85
      );
    }

    if (!boothAngle) {
      currentZoom.current = THREE.MathUtils.lerp(currentZoom.current, zoomFactor, damp);
      const persp = camera as THREE.PerspectiveCamera;
      const dist = baseDistRef.current / currentZoom.current;
      const lookY = lookYRef.current;
      const camY = lookY + dist * (0.20 + product.studioFraming.cameraElevationOffset * 0.5);
      persp.position.set(
        -dist * 0.36 + (detectReducedMotion() ? 0 : pointerBus.smoothX * 0.06),
        camY + (detectReducedMotion() ? 0 : pointerBus.smoothY * 0.03),
        dist * 0.95
      );
      persp.lookAt(0, lookY, 0);
    }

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

  const shadowScaleX = Math.max(0.45, scaledWidth * 1.24);
  const shadowScaleZ = Math.max(0.42, scaledDepth * 1.26);

  return (
    <>
      <color attach="background" args={['#0B0D12']} />
      <fog attach="fog" args={['#0B0D12', 5.4, 12.2]} />

      <StudioEnvironmentRig preset="studio" intensity={quality.envIntensity * 1.06} />

      {/* Museum Industrial Design Softbox Ratio (AgX-calibrated) */}
      <hemisphereLight args={['#ECEFF5', '#151821', 0.46]} />
      <directionalLight
        ref={keyLightRef}
        position={[-2.4, 3.85, 2.85]}
        color="#FAF8F5"
        intensity={2.45}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.8}
        shadow-camera-far={9.5}
        shadow-camera-left={-1.85}
        shadow-camera-right={1.85}
        shadow-camera-top={1.85}
        shadow-camera-bottom={-1.85}
        shadow-bias={-0.00025}
        shadow-normalBias={0.016}
      />
      <spotLight
        position={[2.8, 2.65, -2.0]}
        color={product.orbitRimHex || '#DCE8FF'}
        intensity={4.2}
        angle={0.72}
        penumbra={0.90}
        decay={2}
      />
      <pointLight
        position={[2.0, 1.25, 2.4]}
        color="#FFF2E2"
        intensity={2.4}
        distance={7.5}
        decay={2}
      />

      {/* True Curved Infinity L-Sweep Photography Cyclorama */}
      <mesh geometry={cycloramaGeom} receiveShadow material={plinthMaterials.cycloramaMat} />

      {/* Precision Lathe-Turned Circular / Oval Exhibition Turntable */}
      <group position={[0, 0, 0]} scale={[turntableRadiusX, 1, turntableRadiusZ]}>
        {/* Top Contrast-Paired Acoustic Pad (top strictly at y = 0) */}
        <mesh
          position={[0, -0.022, 0]}
          receiveShadow
          castShadow
          material={useDarkDeck ? plinthMaterials.graphiteDeck : plinthMaterials.frostDeck}
        >
          <cylinderGeometry args={[0.96, 0.97, 0.044, 72]} />
        </mesh>

        {/* Subtle Mirror-Honed Reflective Clearcoat Disc on Turntable Surface */}
        {quality.tier !== 'low' && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0006, 0]}>
            <circleGeometry args={[0.955, 64]} />
            <MeshReflectorMaterial
              resolution={quality.reflectorResolution}
              blur={[240, 80]}
              mixBlur={0.92}
              mixStrength={useDarkDeck ? 0.34 : 0.18}
              roughness={0.55}
              depthScale={0.4}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.25}
              color={useDarkDeck ? '#232732' : '#E6E3DC'}
              metalness={0.12}
              mirror={0.35}
            />
          </mesh>
        )}

        {/* Precision CNC-Brushed Titanium Chamfered Collar */}
        <mesh position={[0, -0.054, 0]} receiveShadow material={plinthMaterials.titaniumBezel}>
          <cylinderGeometry args={[1.00, 1.015, 0.024, 72]} />
        </mesh>

        {/* Subtle Machined Datum Hairline Seam */}
        <mesh position={[0, -0.070, 0]}>
          <cylinderGeometry args={[0.992, 0.992, 0.006, 72]} />
          <meshStandardMaterial
            color="#F3F4F6"
            emissive={product.orbitAccentHex || '#26C6DA'}
            emissiveIntensity={0.65}
            roughness={0.3}
          />
        </mesh>

        {/* Stepped Architectural Turntable Skirt */}
        <mesh position={[0, -0.33, 0]} receiveShadow material={plinthMaterials.pedestalSkirt}>
          <cylinderGeometry args={[0.94, 0.88, 0.51, 72]} />
        </mesh>
      </group>

      {/* Baked 1-Frame Contact Shadow + Disc */}
      {quality.contactShadows && (
        <ContactShadows
          position={[0, 0.0018, 0]}
          opacity={0.46}
          scale={Math.max(turntableRadiusX, turntableRadiusZ) * 2.4}
          blur={1.85}
          far={1.6}
          resolution={256}
          frames={1}
          color="#050609"
        />
      )}

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.0012, 0]}
        material={plinthMaterials.shadow}
      >
        <planeGeometry args={[shadowScaleX, shadowScaleZ]} />
      </mesh>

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
  const [yawOffset, setYawOffset] = useState(0);
  const [pitchOffset, setPitchOffset] = useState(0);
  const [zoomFactor, setZoomFactor] = useState(1);
  const [activePreset, setActivePreset] = useState<AnglePresetId>('hero');
  const [hasInteracted, setHasInteracted] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  const dragRef = useRef({ active: false, pointerId: -1, lastX: 0, lastY: 0 });
  const cleanupLossRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setYawOffset(0);
    setPitchOffset(0);
    setZoomFactor(1);
    setActivePreset('hero');
    setHasInteracted(false);
    setContextLost(false);
    setCanvasReady(false);
  }, [product.id]);

  useEffect(() => {
    return () => {
      cleanupLossRef.current?.();
      cleanupLossRef.current = null;
    };
  }, []);

  const applyPreset = (presetId: AnglePresetId) => {
    const preset = ANGLE_PRESETS[presetId];
    setActivePreset(presetId);
    setYawOffset(preset.yawDelta);
    setPitchOffset(preset.pitchDelta);
    setHasInteracted(presetId !== 'hero');
  };

  if (contextLost) {
    return (
      <div
        data-testid="studio-3d-stage"
        className={`relative flex items-center justify-center overflow-hidden bg-[#0B0D12] ${className}`}
      >
        <img
          src={product.studioPortraits.primary}
          alt={product.name}
          className="h-full w-full object-contain p-8"
        />
      </div>
    );
  }

  return (
    <div
      data-testid="studio-3d-stage"
      data-cursor={boothAngle ? undefined : '360°'}
      className={`relative overflow-hidden bg-[#0B0D12] select-none ${
        boothAngle ? '' : 'cursor-grab active:cursor-grabbing'
      } ${className}`}
      style={{ touchAction: boothAngle ? 'auto' : 'none' }}
      onWheel={(e) => {
        if (boothAngle) return;
        e.preventDefault();
        setHasInteracted(true);
        setZoomFactor((prev) =>
          Math.max(0.80, Math.min(1.34, prev - e.deltaY * 0.0006))
        );
      }}
      onPointerDown={(e) => {
        if (boothAngle) return;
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
          setYawOffset((prev) => prev + dx * 0.0085);
          setPitchOffset((prev) => Math.max(-0.24, Math.min(0.42, prev + dy * 0.0055)));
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
        camera={{ position: [-1.05, 0.85, 2.38], fov: 30, near: 0.05, far: 22 }}
        gl={{
          antialias: quality.antialias,
          preserveDrawingBuffer: Boolean(boothAngle),
          toneMapping: THREE.AgXToneMapping,
          toneMappingExposure: 1.02,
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
            targetYaw={yawOffset}
            targetPitch={pitchOffset}
            zoomFactor={zoomFactor}
            onFirstFrameReady={() => setCanvasReady(true)}
          />
        </Suspense>
      </Canvas>

      {!boothAngle && (
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2.5">
          {/* Precision Achromatic Angle Instrumentation Bar */}
          <div className="pointer-events-auto flex items-center divide-x divide-[#F3F4F6]/10 border border-[#F3F4F6]/14 bg-[#08090C]/86 backdrop-blur-md rounded-[2px]">
            {(Object.keys(ANGLE_PRESETS) as AnglePresetId[]).map((pid) => {
              const isCurrent = activePreset === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    applyPreset(pid);
                  }}
                  className={`px-3 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] transition-colors ${
                    isCurrent
                      ? 'bg-[#F3F4F6] text-[#08090C] font-medium'
                      : 'text-[#F3F4F6]/60 hover:text-[#F3F4F6]'
                  }`}
                >
                  {ANGLE_PRESETS[pid].label}
                </button>
              );
            })}
            <span className="hidden px-3 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#F3F4F6]/42 sm:inline">
              Drag 360°
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={(e) => {
                e.stopPropagation();
                setHasInteracted(true);
                setZoomFactor((z) => Math.max(0.80, Number((z - 0.12).toFixed(2))));
              }}
              className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F3F4F6]/16 bg-[#08090C]/86 text-[#F3F4F6]/80 transition-colors hover:border-[#F3F4F6]/50 hover:text-[#F3F4F6]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={(e) => {
                e.stopPropagation();
                setHasInteracted(true);
                setZoomFactor((z) => Math.min(1.34, Number((z + 0.12).toFixed(2))));
              }}
              className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F3F4F6]/16 bg-[#08090C]/86 text-[#F3F4F6]/80 transition-colors hover:border-[#F3F4F6]/50 hover:text-[#F3F4F6]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            {hasInteracted && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setYawOffset(0);
                  setPitchOffset(0);
                  setZoomFactor(1);
                  setActivePreset('hero');
                  setHasInteracted(false);
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#F3F4F6]/24 bg-[#08090C]/92 px-3 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#F3F4F6] transition-colors hover:bg-[#F3F4F6] hover:text-[#08090C]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
