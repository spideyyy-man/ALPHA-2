import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, useGLTF } from '@react-three/drei';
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

function StudioProductWorld({
  product,
  finish,
  boothAngle,
  targetYaw,
  targetPitch,
}: {
  product: CatalogProduct;
  finish: FinishId;
  boothAngle?: 'primary' | 'alternate';
  targetYaw: number;
  targetPitch: number;
}) {
  const gltf = useGLTF(product.modelUrl);
  const textures = useRoomTextures();
  const { camera, gl, scene } = useThree();
  const actorRef = useRef<THREE.Group>(null);
  const currentYaw = useRef(0);
  const currentPitch = useRef(0);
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

  // Honed Pietra Grey Stone & Smoked Walnut studio plinth materials
  const plinthMaterials = useMemo(() => {
    const stone = new THREE.MeshStandardMaterial({
      map: textures.pietraMarbleColor,
      normalMap: textures.stoneNormal,
      normalScale: new THREE.Vector2(0.24, 0.24),
      roughness: 0.56,
      metalness: 0.05,
      envMapIntensity: 0.62,
    });
    const walnut = new THREE.MeshStandardMaterial({
      color: '#2e1e14',
      map: textures.walnutColor,
      roughnessMap: textures.walnutRoughness,
      roughness: 0.74,
      metalness: 0.01,
      envMapIntensity: 0.20,
    });
    const bronze = new THREE.MeshStandardMaterial({
      color: '#6e6050',
      normalMap: textures.brushedAlloyNormal,
      roughness: 0.34,
      metalness: 0.86,
      envMapIntensity: 0.90,
    });
    const shadow = new THREE.MeshBasicMaterial({
      map: textures.contactShadowDisc,
      transparent: true,
      opacity: 0.80,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    return { stone, walnut, bronze, shadow };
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

  // Normalize product so its bottom rests cleanly at y = 0.00m on the studio plinth!
  const normalizedScale = useMemo(() => {
    const [sx, sy, sz] = rig.localSize;
    const maxDim = Math.max(0.01, sx, sy, sz);
    if (product.id === 'alpha-arc-atmos') return 1.85 / maxDim;
    if (product.id === 'alpha-studio-duo') return 1.05 / maxDim;
    if (product.id === 'alpha-titan-800') return 1.48 / maxDim;
    if (product.id === 'alpha-iso-dock') return 0.88 / maxDim;
    if (product.id === 'alpha-pulse-mini') return 0.96 / maxDim;
    if (product.id === 'alpha-nomad-pro') return 1.12 / maxDim;
    return 1.32 / maxDim;
  }, [rig.localSize, product.id]);

  const singleUnitWidth = rig.localSize[0] * normalizedScale;
  const stereoOffset = singleUnitWidth * 0.66;
  const scaledWidth = isStereoPair ? singleUnitWidth * 2.35 : singleUnitWidth;
  const scaledHeight = rig.localSize[1] * normalizedScale;
  const scaledDepth = rig.localSize[2] * normalizedScale;
  const plinthWidth =
    product.id === 'alpha-arc-atmos'
      ? 2.35
      : product.id === 'alpha-studio-duo'
        ? 2.20
        : Math.max(1.35, scaledWidth * 1.65);
  const plinthDepth = Math.max(1.05, scaledDepth * 1.75);

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const fovDeg = 32;
    const fovRad = THREE.MathUtils.degToRad(fovDeg);
    // Compute exact framing distance with generous ~34% studio headroom & lateral margin so ZERO product ever crops!
    const diagWidth = Math.hypot(scaledWidth, scaledDepth);
    const distForH = (scaledHeight * 1.72) / (2 * Math.tan(fovRad * 0.5));
    const distForW = (diagWidth * 1.52) / (2 * Math.tan(fovRad * 0.5) * 1.28);
    const dist = Math.max(1.85, distForH, distForW);

    const lookY = scaledHeight * 0.48;
    const camY = lookY + dist * 0.22;

    if (boothAngle === 'alternate') {
      persp.position.set(dist * 0.52, camY, dist * 0.88);
    } else if (boothAngle === 'primary') {
      persp.position.set(-dist * 0.44, camY, dist * 0.92);
    } else {
      persp.position.set(-dist * 0.42, camY, dist * 0.94);
    }
    persp.fov = fovDeg;
    persp.lookAt(0, lookY, 0);
    persp.updateProjectionMatrix();
    warmFrames.current = 0;
    if (typeof window !== 'undefined') {
      (window as unknown as { __ALPHA2_BOOTH_READY__?: boolean }).__ALPHA2_BOOTH_READY__ = false;
    }
  }, [camera, boothAngle, scaledWidth, scaledHeight, scaledDepth, product.id]);

  useFrame((state, delta) => {
    const damp = 1 - Math.exp(-delta * 8.5);
    const basePoseYaw =
      boothAngle === 'alternate'
        ? -0.52
        : boothAngle === 'primary'
          ? 0.24
          : 0.22;

    const subtleIdle =
      !boothAngle && !detectReducedMotion()
        ? Math.sin(state.clock.elapsedTime * 0.45) * 0.035
        : 0;

    currentYaw.current = THREE.MathUtils.lerp(
      currentYaw.current,
      basePoseYaw + targetYaw + subtleIdle,
      boothAngle ? 1 : damp
    );
    currentPitch.current = THREE.MathUtils.lerp(
      currentPitch.current,
      (product.id === 'alpha-iso-dock' ? 0.16 : 0) + targetPitch,
      boothAngle ? 1 : damp
    );

    if (actorRef.current) {
      actorRef.current.rotation.set(currentPitch.current, currentYaw.current, 0);
    }

    if (boothAngle) {
      warmFrames.current += 1;
      if (warmFrames.current === 1) {
        try {
          gl.compile(scene, camera);
        } catch {
          // Ignore
        }
      }
      if (warmFrames.current >= 6 && typeof window !== 'undefined') {
        (window as unknown as { __ALPHA2_BOOTH_READY__?: boolean }).__ALPHA2_BOOTH_READY__ = true;
      }
    }
  });

  const shadowScaleX = Math.max(0.45, rig.localSize[0] * normalizedScale * 1.28);
  const shadowScaleZ = Math.max(0.42, rig.localSize[2] * normalizedScale * 1.28);

  return (
    <>
      <color attach="background" args={['#111316']} />
      <fog attach="fog" args={['#111316', 4.8, 10.5]} />

      <Environment files="/hdri/studio_small_09_1k.hdr" environmentIntensity={0.82} />

      {/* 3-Point Architectural Product Studio Photography Rig */}
      <hemisphereLight args={['#d4d0c8', '#3c2b1e', 0.48]} />
      <directionalLight
        position={[-2.6, 3.6, 2.4]}
        color="#F8F3EA"
        intensity={2.95}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0003}
      />
      <spotLight
        position={[2.4, 2.6, -1.6]}
        color="#CAD8E0"
        intensity={3.2}
        angle={0.75}
        penumbra={0.9}
        decay={1.4}
      />
      <pointLight position={[1.8, 1.2, 2.2]} color="#F2E2CC" intensity={1.35} distance={6.5} />

      {/* Architectural Studio Backdrop Wall */}
      <mesh position={[0, 1.4, -2.2]} receiveShadow>
        <planeGeometry args={[9, 6]} />
        <meshStandardMaterial color="#16181c" roughness={0.92} metalness={0.02} />
      </mesh>

      {/* Architectural Pietra Grey Stone & Oiled Walnut Studio Plinth */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, -0.055, 0]} receiveShadow castShadow material={plinthMaterials.stone}>
          <boxGeometry args={[plinthWidth, 0.11, plinthDepth]} />
        </mesh>
        <mesh position={[0, -0.118, 0]} material={plinthMaterials.bronze}>
          <boxGeometry args={[plinthWidth * 0.96, 0.014, plinthDepth * 0.96]} />
        </mesh>
        <mesh position={[0, -0.52, 0]} receiveShadow material={plinthMaterials.walnut}>
          <boxGeometry args={[plinthWidth * 0.88, 0.78, plinthDepth * 0.88]} />
        </mesh>

        {/* Grounded Contact Shadow */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.002, 0]}
          material={plinthMaterials.shadow}
        >
          <planeGeometry args={[shadowScaleX, shadowScaleZ]} />
        </mesh>
      </group>

      {/* Centered Manufactured Hardware Actor (Single Unit or Phase-Matched Stereo Pair) */}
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
  const [hasRotated, setHasRotated] = useState(false);

  const dragRef = useRef({ active: false, pointerId: -1, lastX: 0, lastY: 0 });

  useEffect(() => {
    setYawOffset(0);
    setPitchOffset(0);
    setHasRotated(false);
  }, [product.id]);

  return (
    <div
      data-testid="studio-3d-stage"
      className={`relative overflow-hidden bg-[#111316] select-none ${
        boothAngle ? '' : 'cursor-grab active:cursor-grabbing'
      } ${className}`}
      style={{ touchAction: boothAngle ? 'auto' : 'none' }}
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
          setHasRotated(true);
          setYawOffset((prev) => prev + dx * 0.0085);
          setPitchOffset((prev) => Math.max(-0.24, Math.min(0.32, prev + dy * 0.0055)));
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
        camera={{ position: [-1.05, 0.85, 2.42], fov: 31, near: 0.05, far: 20 }}
        gl={{
          antialias: true,
          preserveDrawingBuffer: Boolean(boothAngle),
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.14,
        }}
      >
        <Suspense fallback={null}>
          <StudioProductWorld
            product={product}
            finish={finish}
            boothAngle={boothAngle}
            targetYaw={yawOffset}
            targetPitch={pitchOffset}
          />
        </Suspense>
      </Canvas>

      {!boothAngle && (
        <div className="pointer-events-none absolute inset-x-6 bottom-5 flex items-center justify-between text-[11.5px] tracking-[0.18em] uppercase text-[#C7BCA9]/80">
          <span>Drag to inspect 360°</span>
          {hasRotated && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setYawOffset(0);
                setPitchOffset(0);
                setHasRotated(false);
              }}
              className="pointer-events-auto text-[#F7F3EB] underline underline-offset-4"
            >
              Reset angle
            </button>
          )}
        </div>
      )}
    </div>
  );
}
