import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, useGLTF } from '@react-three/drei';
import { Plus, Minus, RotateCcw } from 'lucide-react';
import { CatalogProduct, FinishId } from '../catalog/products';
import {
  applyProductFinishToMaterials,
  buildManufacturedProductScene,
} from './productHardwareMaterial';
import { detectReducedMotion, QualitySettings } from './quality';
import { useRoomTextures } from './roomTextures';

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

function StudioProductWorld({
  product,
  finish,
  boothAngle,
  targetYaw,
  targetPitch,
  zoomFactor,
}: {
  product: CatalogProduct;
  finish: FinishId;
  boothAngle?: 'primary' | 'alternate';
  targetYaw: number;
  targetPitch: number;
  zoomFactor: number;
}) {
  const gltf = useGLTF(product.modelUrl);
  const textures = useRoomTextures();
  const { camera, gl, scene } = useThree();
  const actorRef = useRef<THREE.Group>(null);
  const currentYaw = useRef(0);
  const currentPitch = useRef(0);
  const currentZoom = useRef(1);
  const baseDistRef = useRef(2.4);
  const lookYRef = useRef(0.5);
  const warmFrames = useRef(0);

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

  // Contrast-paired turntable pad: light finishes (Frost / Acid Lime) rest on Honed Soft Graphite;
  // dark/saturated finishes rest on Honed Ceramic Frost for 100% silhouette clarity.
  const useDarkDeck = finish === 'frost' || finish === 'lime';

  const plinthMaterials = useMemo(() => {
    const frostDeck = new THREE.MeshStandardMaterial({
      color: '#E6ECF5',
      map: textures.travertineColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.10, 0.10),
      roughness: 0.48,
      metalness: 0.04,
      envMapIntensity: 0.62,
    });
    const graphiteDeck = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.pietraMarbleColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.14, 0.14),
      roughness: 0.46,
      metalness: 0.12,
      envMapIntensity: 0.68,
    });
    const titaniumBezel = new THREE.MeshStandardMaterial({
      color: '#D5DDEC',
      normalMap: textures.brushedAlloyNormal,
      roughnessMap: textures.brushedAlloyRoughness,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.05,
    });
    const pedestalSkirt = new THREE.MeshStandardMaterial({
      color: '#1D2638',
      normalMap: textures.anodizedMicroNormal,
      normalScale: new THREE.Vector2(0.05, 0.05),
      roughness: 0.48,
      metalness: 0.28,
      envMapIntensity: 0.62,
    });
    const cycloramaMat = new THREE.MeshStandardMaterial({
      color: '#192336',
      roughness: 0.86,
      metalness: 0.06,
      envMapIntensity: 0.35,
    });
    const shadow = new THREE.MeshBasicMaterial({
      map: textures.contactShadowDisc,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    return { frostDeck, graphiteDeck, titaniumBezel, pedestalSkirt, cycloramaMat, shadow };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(plinthMaterials).forEach((m) => m.dispose());
    };
  }, [plinthMaterials]);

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

  // Precision circular/oval exhibition turntable radii (zero sharp cropped box corners!)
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

    if (!boothAngle) {
      currentZoom.current = THREE.MathUtils.lerp(currentZoom.current, zoomFactor, damp);
      const persp = camera as THREE.PerspectiveCamera;
      const dist = baseDistRef.current / currentZoom.current;
      const lookY = lookYRef.current;
      const camY = lookY + dist * (0.20 + product.studioFraming.cameraElevationOffset * 0.5);
      persp.position.set(-dist * 0.36, camY, dist * 0.95);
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
    }
  });

  const shadowScaleX = Math.max(0.45, scaledWidth * 1.24);
  const shadowScaleZ = Math.max(0.42, scaledDepth * 1.26);

  return (
    <>
      <color attach="background" args={['#151E2E']} />
      <fog attach="fog" args={['#151E2E', 5.2, 11.8]} />

      <Environment files="/hdri/studio_small_09_1k.hdr" environmentIntensity={0.88} />

      {/* Controlled Museum Softbox Ratio — Rich Anodized Depth with Zero Chalky Specular Blowout */}
      <hemisphereLight args={['#DCE4F2', '#202A3D', 0.78]} />
      <directionalLight
        position={[-2.4, 3.8, 2.8]}
        color="#F2F6FC"
        intensity={2.35}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0003}
      />
      <spotLight
        position={[2.6, 2.7, -1.8]}
        color={product.orbitRimHex || '#26C6DA'}
        intensity={2.45}
        angle={0.78}
        penumbra={0.92}
        decay={1.35}
      />
      <pointLight position={[1.9, 1.3, 2.3]} color="#D2DDF0" intensity={1.10} distance={7.5} />

      {/* Seamless Curved Studio Cyclorama Floor & Backdrop */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.58, 0]} receiveShadow material={plinthMaterials.cycloramaMat}>
        <circleGeometry args={[9.5, 64]} />
      </mesh>
      <mesh position={[0, 1.4, -3.1]} receiveShadow material={plinthMaterials.cycloramaMat}>
        <planeGeometry args={[12, 7.5]} />
      </mesh>

      {/* Lathe-Turned Circular / Oval Precision Exhibition Turntable Plinth */}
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

        {/* Precision CNC-Brushed Titanium Chamfered Collar */}
        <mesh position={[0, -0.054, 0]} receiveShadow material={plinthMaterials.titaniumBezel}>
          <cylinderGeometry args={[1.00, 1.015, 0.024, 72]} />
        </mesh>

        {/* Subtle Optical Status Ring Seam */}
        <mesh position={[0, -0.070, 0]}>
          <cylinderGeometry args={[0.992, 0.992, 0.008, 72]} />
          <meshStandardMaterial
            color="#E9EDF5"
            emissive={product.orbitAccentHex || '#26C6DA'}
            emissiveIntensity={0.95}
            roughness={0.3}
          />
        </mesh>

        {/* Stepped Soft-Graphite Architectural Turntable Skirt */}
        <mesh position={[0, -0.33, 0]} receiveShadow material={plinthMaterials.pedestalSkirt}>
          <cylinderGeometry args={[0.94, 0.88, 0.51, 72]} />
        </mesh>
      </group>

      {/* Grounded Product Contact Shadow */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.002, 0]}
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

  const dragRef = useRef({ active: false, pointerId: -1, lastX: 0, lastY: 0 });

  useEffect(() => {
    setYawOffset(0);
    setPitchOffset(0);
    setZoomFactor(1);
    setActivePreset('hero');
    setHasInteracted(false);
  }, [product.id]);

  const applyPreset = (presetId: AnglePresetId) => {
    const preset = ANGLE_PRESETS[presetId];
    setActivePreset(presetId);
    setYawOffset(preset.yawDelta);
    setPitchOffset(preset.pitchDelta);
    setHasInteracted(presetId !== 'hero');
  };

  return (
    <div
      data-testid="studio-3d-stage"
      className={`relative overflow-hidden bg-[#151E2E] select-none ${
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
      <Canvas
        dpr={boothAngle ? 1.5 : quality.dpr}
        shadows
        camera={{ position: [-1.05, 0.85, 2.38], fov: 30, near: 0.05, far: 22 }}
        gl={{
          antialias: true,
          preserveDrawingBuffer: Boolean(boothAngle),
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <Suspense fallback={null}>
          <StudioProductWorld
            product={product}
            finish={finish}
            boothAngle={boothAngle}
            targetYaw={yawOffset}
            targetPitch={pitchOffset}
            zoomFactor={zoomFactor}
          />
        </Suspense>
      </Canvas>

      {!boothAngle && (
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2.5">
          {/* Quick Camera Angle Presets + Drag Guidance */}
          <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-[#E9EDF5]/14 bg-[#111827]/82 p-1 backdrop-blur-md">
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
                  className={`rounded-full px-2.5 py-1 font-mono-tech text-[10.5px] font-medium transition-colors ${
                    isCurrent
                      ? 'bg-[#4263FF] text-white'
                      : 'text-[#AEB8CA] hover:text-[#E9EDF5]'
                  }`}
                >
                  {ANGLE_PRESETS[pid].label}
                </button>
              );
            })}
            <span className="hidden px-2 font-mono-tech text-[10.5px] text-[#AEB8CA] sm:inline">
              · Drag 360°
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
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E9EDF5]/16 bg-[#111827]/82 text-[#E9EDF5] transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA]"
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
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E9EDF5]/16 bg-[#111827]/82 text-[#E9EDF5] transition-colors hover:border-[#26C6DA] hover:text-[#26C6DA]"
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
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#26C6DA]/50 bg-[#111827]/88 px-3 font-mono-tech text-[11px] text-[#26C6DA] transition-colors hover:bg-[#26C6DA]/14"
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
