import React, { useRef, useMemo } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {
  MaterialFinish,
  AcousticGrilleMaterial,
  SpeakerFormFactor,
  HardwareSubsystem,
} from '../../types';
import { FINISH_CONFIGS, GRILLE_MATERIALS } from '../../data/productData';
import { world } from '../../world/state';
import {
  getBrushedNormalTexture,
  getPerforatedGrilleMaps,
  getWovenFabricMaps,
  getConeRibNormalMap,
  getKnurledNormalMap,
} from '../../world/materials/acousticTextures';
import {
  getRoundedBoxGeometry,
  getWooferConeGeometry,
  getSurroundGeometry,
  getHornWaveguideGeometry,
  getPerforatedBaffleFrameGeometry,
} from './speakerGeometries';

interface TransducerModelProps {
  finish: MaterialFinish;
  grilleMaterial: AcousticGrilleMaterial;
  formFactor: SpeakerFormFactor;
  productId?: string;
  getExplosion?: () => number;
  explosionScale?: number;
  enclosureLift?: number;
  diagonalFan?: boolean;
  getHighlightedPart?: () => HardwareSubsystem;
  interactive?: boolean;
  activeSubsystem?: HardwareSubsystem;
  onSelectSubsystem?: (sub: HardwareSubsystem) => void;
  frequency?: number;
  soundEnabled?: boolean;
  isReducedMotion?: boolean;
  dragRotationRef?: React.MutableRefObject<{ x: number; y: number }>;
  pointerParallax?: boolean;
  scale?: number;
  position?: [number, number, number];
  rotationY?: number;
  autoSpin?: boolean;
}

export const TransducerModel: React.FC<TransducerModelProps> = ({
  finish = 'carbon',
  grilleMaterial = 'anodized',
  formFactor = 'monolith',
  getExplosion,
  explosionScale = 1,
  enclosureLift = 0.55,
  diagonalFan = false,
  getHighlightedPart,
  interactive = false,
  activeSubsystem = 'all',
  onSelectSubsystem,
  frequency = 2.4,
  soundEnabled = false,
  isReducedMotion = false,
  dragRotationRef,
  pointerParallax = false,
  scale = 1,
  position = [0, 0, 0],
  rotationY = 0,
  autoSpin = false,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const enclosureRef = useRef<THREE.Group>(null);
  const waveguideRef = useRef<THREE.Group>(null);
  const driverRef = useRef<THREE.Group>(null);
  const wooferConeRef = useRef<THREE.Mesh>(null);
  const upperWooferRef = useRef<THREE.Mesh>(null);
  const radiatorLeftRef = useRef<THREE.Group>(null);
  const radiatorRightRef = useRef<THREE.Group>(null);
  const radiatorGroupRef = useRef<THREE.Group>(null);
  const coreGroupRef = useRef<THREE.Group>(null);

  // Cached procedural micro-textures
  const brushedNormal = useMemo(() => getBrushedNormalTexture(), []);
  const perfMaps = useMemo(() => getPerforatedGrilleMaps(), []);
  const fabricMaps = useMemo(() => getWovenFabricMaps(), []);
  const coneNormal = useMemo(() => getConeRibNormalMap(), []);
  const knurlNormal = useMemo(() => getKnurledNormalMap(), []);

  const normalScaleChassis = useMemo(() => new THREE.Vector2(0.22, 0.22), []);
  const normalScaleGrille = useMemo(() => new THREE.Vector2(0.35, 0.35), []);
  const normalScaleKnurl = useMemo(() => new THREE.Vector2(0.55, 0.55), []);

  const finishCfg = useMemo(
    () => FINISH_CONFIGS.find((f) => f.id === finish) ?? FINISH_CONFIGS[0],
    [finish]
  );

  const grilleCfg = useMemo(
    () =>
      GRILLE_MATERIALS.find((g) => g.id === grilleMaterial) ??
      GRILLE_MATERIALS[0],
    [grilleMaterial]
  );

  const effectiveRoughness = Math.max(
    0.1,
    Math.min(0.85, finishCfg.roughness + grilleCfg.roughnessOffset)
  );
  const effectiveMetalness = Math.max(
    0.25,
    Math.min(1.0, finishCfg.metalness + grilleCfg.metalnessOffset)
  );

  const isPortable = formFactor === 'portable';
  const isParty = formFactor === 'party';
  const isSoundbar = formFactor === 'soundbar';

  // Sculpted proportions per form factor
  const bodyArgs: [number, number, number] = isSoundbar
    ? [3.25, 0.54, 0.68]
    : isParty
    ? [1.56, 2.58, 1.12]
    : isPortable
    ? [1.92, 0.88, 0.88]
    : [1.62, 2.18, 0.94];

  const chassisRadius = isPortable ? 0.34 : isSoundbar ? 0.14 : 0.12;

  const chassisGeo = useMemo(
    () =>
      getRoundedBoxGeometry(
        bodyArgs[0],
        bodyArgs[1],
        bodyArgs[2] - 0.06,
        4,
        chassisRadius
      ),
    [bodyArgs[0], bodyArgs[1], bodyArgs[2], chassisRadius]
  );

  const bevelRimGeo = useMemo(
    () =>
      getRoundedBoxGeometry(
        bodyArgs[0] + 0.035,
        bodyArgs[1] + 0.035,
        bodyArgs[2] - 0.18,
        3,
        chassisRadius
      ),
    [bodyArgs[0], bodyArgs[1], bodyArgs[2], chassisRadius]
  );

  // Driver positions in local baffle space (sit inside baffle cutouts in front of chassis/seam)
  const lowerDriverY = isParty ? -0.52 : isSoundbar ? 0 : -0.34;
  const upperDriverY = isParty ? 0.52 : isSoundbar ? 0 : 0.48;
  const driverZ = bodyArgs[2] / 2 + 0.022;

  // Front baffle faceplate cutouts so actual recessed woofers & horns are clearly visible
  const baffleGeo = useMemo(() => {
    const cutouts = isSoundbar
      ? [
          { x: -0.95, y: 0, r: 0.17 },
          { x: 0, y: 0, r: 0.19 },
          { x: 0.95, y: 0, r: 0.17 },
        ]
      : isPortable
      ? [
          { x: -0.42, y: 0, r: 0.25 },
          { x: 0.42, y: 0, r: 0.25 },
        ]
      : isParty
      ? [
          { x: 0, y: -0.52, r: 0.48 },
          { x: 0, y: 0.52, r: 0.46 },
        ]
      : [
          { x: 0, y: -0.34, r: 0.46 },
          { x: 0, y: 0.48, r: 0.31 },
        ];

    return getPerforatedBaffleFrameGeometry(
      bodyArgs[0] - 0.14,
      bodyArgs[1] - 0.16,
      chassisRadius * 0.65,
      0.045,
      cutouts
    );
  }, [isSoundbar, isPortable, isParty, bodyArgs[0], bodyArgs[1], chassisRadius]);

  // Cached LatheGeometries for drivers
  const wooferConeGeo = useMemo(
    () => getWooferConeGeometry(0.13, 0.44, 0.15, 36),
    []
  );
  const wooferSurroundGeo = useMemo(
    () => getSurroundGeometry(0.42, 0.52, 0.05, 40),
    []
  );
  const hornWaveguideGeo = useMemo(
    () => getHornWaveguideGeometry(0.11, 0.32, 0.13, 36),
    []
  );
  const radiatorConeGeo = useMemo(
    () => getWooferConeGeometry(0.1, 0.34, 0.08, 32),
    []
  );
  const radiatorSurroundGeo = useMemo(
    () => getSurroundGeometry(0.32, 0.39, 0.038, 36),
    []
  );

  const ribOffsets = useMemo(
    () => Array.from({ length: 11 }, (_, i) => (i - 5) * 0.13),
    []
  );

  const effectiveSub =
    activeSubsystem !== 'all'
      ? activeSubsystem
      : getHighlightedPart
      ? getHighlightedPart()
      : 'all';

  const getEmissiveBoost = (sub: HardwareSubsystem) =>
    effectiveSub === sub ? 2.1 : 0.0;

  const isInternalInspect =
    effectiveSub === 'driver' ||
    effectiveSub === 'radiator' ||
    effectiveSub === 'core';

  const handlePointerClick =
    (sub: HardwareSubsystem) => (e: ThreeEvent<MouseEvent>) => {
      if (!interactive) return;
      e.stopPropagation();
      onSelectSubsystem?.(activeSubsystem === sub ? 'all' : sub);
    };

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    const baseExplosion = getExplosion ? getExplosion() : 0;
    const targetExplosion = isInternalInspect
      ? Math.max(baseExplosion, 0.85)
      : baseExplosion;

    if (rootRef.current) {
      if (!isReducedMotion && !world.reduced) {
        const dragY = dragRotationRef ? dragRotationRef.current.y : 0;
        const dragX = dragRotationRef ? dragRotationRef.current.x : 0;
        const pxY = pointerParallax ? (state.pointer.x * Math.PI) / 14 : 0;
        const pxX = pointerParallax ? (state.pointer.y * Math.PI) / 18 : 0;
        const spin = autoSpin ? Math.sin(t * 0.42) * 0.44 : 0;

        const targetRotY = rotationY + dragY + pxY + spin;
        const targetRotX = dragX + pxX;

        rootRef.current.rotation.y = THREE.MathUtils.damp(
          rootRef.current.rotation.y,
          targetRotY,
          7,
          dt
        );
        rootRef.current.rotation.x = THREE.MathUtils.damp(
          rootRef.current.rotation.x,
          targetRotX,
          7,
          dt
        );
      } else {
        rootRef.current.rotation.y = rotationY;
        rootRef.current.rotation.x = 0;
      }
    }

    const activePartNow =
      activeSubsystem !== 'all'
        ? activeSubsystem
        : getHighlightedPart
        ? getHighlightedPart()
        : 'all';

    if (enclosureRef.current) {
      const targetX = diagonalFan ? -targetExplosion * 1.05 * explosionScale : 0;
      const targetY = diagonalFan
        ? targetExplosion * enclosureLift * 0.14
        : targetExplosion * enclosureLift;
      const targetZ = diagonalFan ? -targetExplosion * 0.45 * explosionScale : 0;
      enclosureRef.current.position.x = THREE.MathUtils.damp(
        enclosureRef.current.position.x,
        targetX,
        8,
        dt
      );
      enclosureRef.current.position.y = THREE.MathUtils.damp(
        enclosureRef.current.position.y,
        targetY,
        8,
        dt
      );
      enclosureRef.current.position.z = THREE.MathUtils.damp(
        enclosureRef.current.position.z,
        targetZ,
        8,
        dt
      );
      const s = activePartNow === 'enclosure' ? 1.04 : 1.0;
      enclosureRef.current.scale.setScalar(
        THREE.MathUtils.damp(enclosureRef.current.scale.x, s, 8, dt)
      );
    }

    if (waveguideRef.current) {
      const targetX = diagonalFan ? targetExplosion * 0.85 * explosionScale : 0;
      const targetZ = targetExplosion * (diagonalFan ? 1.38 : 1.15) * explosionScale;
      waveguideRef.current.position.x = THREE.MathUtils.damp(
        waveguideRef.current.position.x,
        targetX,
        8,
        dt
      );
      waveguideRef.current.position.z = THREE.MathUtils.damp(
        waveguideRef.current.position.z,
        targetZ,
        8,
        dt
      );
      const s = activePartNow === 'waveguide' ? 1.06 : 1.0;
      waveguideRef.current.scale.setScalar(
        THREE.MathUtils.damp(waveguideRef.current.scale.x, s, 8, dt)
      );
    }

    if (driverRef.current) {
      const targetX = diagonalFan ? targetExplosion * 0.16 * explosionScale : 0;
      const targetZ = targetExplosion * (diagonalFan ? 0.65 : 0.48) * explosionScale;
      driverRef.current.position.x = THREE.MathUtils.damp(
        driverRef.current.position.x,
        targetX,
        8,
        dt
      );
      driverRef.current.position.z = THREE.MathUtils.damp(
        driverRef.current.position.z,
        targetZ,
        8,
        dt
      );
      const s = activePartNow === 'driver' ? 1.08 : 1.0;
      driverRef.current.scale.setScalar(
        THREE.MathUtils.damp(driverRef.current.scale.x, s, 8, dt)
      );
    }

    if (radiatorGroupRef.current) {
      const spreadX = diagonalFan ? 1 + targetExplosion * 0.72 : 1 + targetExplosion * 0.42;
      radiatorGroupRef.current.scale.x = THREE.MathUtils.damp(
        radiatorGroupRef.current.scale.x,
        spreadX,
        8,
        dt
      );
      const targetY = diagonalFan ? -targetExplosion * 0.22 : 0;
      radiatorGroupRef.current.position.y = THREE.MathUtils.damp(
        radiatorGroupRef.current.position.y,
        targetY,
        8,
        dt
      );
    }

    if (coreGroupRef.current) {
      const targetX = diagonalFan ? -targetExplosion * 0.92 * explosionScale : 0;
      const targetY = diagonalFan
        ? -targetExplosion * 0.24 * explosionScale
        : -targetExplosion * 0.35 * explosionScale;
      const targetZ = -targetExplosion * (diagonalFan ? 0.95 : 0.95) * explosionScale;
      coreGroupRef.current.position.x = THREE.MathUtils.damp(
        coreGroupRef.current.position.x,
        targetX,
        8,
        dt
      );
      coreGroupRef.current.position.y = THREE.MathUtils.damp(
        coreGroupRef.current.position.y,
        targetY,
        8,
        dt
      );
      coreGroupRef.current.position.z = THREE.MathUtils.damp(
        coreGroupRef.current.position.z,
        targetZ,
        8,
        dt
      );
      const s = activePartNow === 'core' ? 1.08 : 1.0;
      coreGroupRef.current.scale.setScalar(
        THREE.MathUtils.damp(coreGroupRef.current.scale.x, s, 8, dt)
      );
    }

    // Sound-reactive woofer & passive radiator excursion
    if (!isReducedMotion && !world.reduced) {
      const bassAmp = world.audio.bass;
      const excursion = (soundEnabled ? 0.08 : 0.022) * (0.45 + bassAmp * 1.4);
      const wave = Math.sin(t * (frequency * 5.2));
      const coneScale = 1 + wave * excursion;
      if (wooferConeRef.current) {
        wooferConeRef.current.scale.set(coneScale, coneScale, coneScale);
        wooferConeRef.current.position.z = wave * excursion * 0.35;
      }
      if (upperWooferRef.current) {
        upperWooferRef.current.scale.set(coneScale, coneScale, coneScale);
      }
      if (radiatorLeftRef.current && radiatorRightRef.current) {
        const radShift = wave * (soundEnabled ? 0.055 : 0.014) * (0.45 + bassAmp * 1.2);
        radiatorLeftRef.current.position.x = -bodyArgs[0] / 2 - 0.02 - radShift;
        radiatorRightRef.current.position.x = bodyArgs[0] / 2 + 0.02 + radShift;
      }
    }
  });

  const rimColor = finish === 'carbon' ? '#66615a' : finishCfg.primaryColor;

  return (
    <group ref={rootRef} position={position} scale={scale} dispose={null}>
      {/* ================================================================= */}
      {/* 1. SCULPTED UNIBODY ALUMINUM ENCLOSURE + FEET + CONTROL DECK      */}
      {/* ================================================================= */}
      <group ref={enclosureRef} onClick={handlePointerClick('enclosure')}>
        {/* Primary Rounded Unibody Chassis (satin anodized physical metal with clearcoat) */}
        <mesh
          geometry={chassisGeo}
          position={[0, 0, -0.03]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={finishCfg.chassisColor}
            metalness={effectiveMetalness}
            roughness={effectiveRoughness}
            clearcoat={0.18}
            clearcoatRoughness={0.38}
            envMapIntensity={1.15}
            normalMap={brushedNormal}
            normalScale={normalScaleChassis}
            emissive={finishCfg.ringColor}
            emissiveIntensity={getEmissiveBoost('enclosure') * 0.36}
          />
        </mesh>

        {/* Machined Chamfer Bevel Rim Collar */}
        <mesh geometry={bevelRimGeo} position={[0, 0, -0.03]}>
          <meshPhysicalMaterial
            color={rimColor}
            metalness={0.92}
            roughness={0.22}
            clearcoat={0.28}
            clearcoatRoughness={0.26}
            envMapIntensity={1.28}
            normalMap={brushedNormal}
            normalScale={normalScaleChassis}
            emissive={finishCfg.ringColor}
            emissiveIntensity={getEmissiveBoost('enclosure') * 0.42}
          />
        </mesh>

        {/* Front Parting Seam Gasket (recessed behind drivers) */}
        <mesh position={[0, 0, bodyArgs[2] / 2 - 0.045]}>
          <boxGeometry
            args={[bodyArgs[0] - 0.06, bodyArgs[1] - 0.06, 0.018]}
          />
          <meshStandardMaterial
            color="#0b0c0f"
            roughness={0.86}
            metalness={0.08}
          />
        </mesh>

        {/* 4 Machined + Elastomer Isolation Feet */}
        {[-1, 1].map((sx) =>
          [-1, 1].map((sz) => (
            <group
              key={`${sx}_${sz}`}
              position={[
                sx * (bodyArgs[0] / 2 - 0.24),
                -bodyArgs[1] / 2 - 0.04,
                sz * (bodyArgs[2] / 2 - 0.2),
              ]}
            >
              <mesh>
                <cylinderGeometry args={[0.075, 0.088, 0.06, 20]} />
                <meshStandardMaterial
                  color="#15171c"
                  roughness={0.85}
                  metalness={0.08}
                />
              </mesh>
              <mesh position={[0, 0.032, 0]}>
                <cylinderGeometry args={[0.082, 0.082, 0.016, 20]} />
                <meshStandardMaterial
                  color={finishCfg.coilColor}
                  metalness={0.95}
                  roughness={0.18}
                />
              </mesh>
            </group>
          ))
        )}

        {/* Top Machined Control Deck (Power + Pair + Vol +/- Tactile Buttons) */}
        <group position={[0, bodyArgs[1] / 2 + 0.008, 0]}>
          <mesh>
            <boxGeometry args={[0.72, 0.015, 0.2]} />
            <meshStandardMaterial
              color="#14161a"
              metalness={0.85}
              roughness={0.28}
            />
          </mesh>
          {[-0.22, -0.07, 0.08, 0.23].map((bx, i) => (
            <mesh key={i} position={[bx, 0.012, 0]}>
              <cylinderGeometry args={[0.032, 0.035, 0.014, 18]} />
              <meshStandardMaterial
                color={i === 0 ? finishCfg.ringColor : '#d6d1c7'}
                emissive={i === 0 ? finishCfg.ringColor : '#000000'}
                emissiveIntensity={i === 0 ? 1.8 : 0}
                metalness={0.82}
                roughness={0.25}
                toneMapped={i !== 0}
              />
            </mesh>
          ))}
        </group>

        {/* Portable Shock Bumpers & Forged Carry Handle */}
        {isPortable && (
          <>
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[side * (bodyArgs[0] / 2 - 0.05), 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
              >
                <torusGeometry args={[0.36, 0.055, 14, 36]} />
                <meshStandardMaterial
                  color="#181a1f"
                  roughness={0.82}
                  metalness={0.08}
                />
              </mesh>
            ))}
            <mesh
              position={[0, bodyArgs[1] / 2 + 0.14, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <torusGeometry args={[0.42, 0.038, 16, 48, Math.PI]} />
              <meshStandardMaterial
                color={finishCfg.ringColor}
                metalness={0.9}
                roughness={0.2}
              />
            </mesh>
          </>
        )}

        {/* Party Recessed Top Grip Bar */}
        {isParty && (
          <mesh
            position={[0, bodyArgs[1] / 2 + 0.11, -0.15]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <torusGeometry args={[0.38, 0.042, 16, 40, Math.PI]} />
            <meshStandardMaterial
              color={finishCfg.ringColor}
              metalness={0.88}
              roughness={0.22}
            />
          </mesh>
        )}

        {/* Up-Firing Dolby Atmos Height Grilles for Soundbar */}
        {isSoundbar &&
          [-1.08, 1.08].map((xPos, i) => (
            <group key={i} position={[xPos, bodyArgs[1] / 2 + 0.008, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.2, 28]} />
                <meshStandardMaterial
                  color="#14161a"
                  normalMap={perfMaps.normalMap}
                  roughness={0.45}
                  metalness={0.7}
                />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
                <ringGeometry args={[0.17, 0.21, 32]} />
                <meshStandardMaterial
                  color={finishCfg.ringColor}
                  emissive={finishCfg.ringColor}
                  emissiveIntensity={1.6}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
      </group>

      {/* ================================================================= */}
      {/* 2. PERFORATED BAFFLE PLATE, HORIZON SLIT & ROTARY CROWN           */}
      {/* ================================================================= */}
      <group ref={waveguideRef} onClick={handlePointerClick('waveguide')}>
        {/* Beveled Front Baffle Frame with True Driver Cutouts */}
        <mesh
          geometry={baffleGeo}
          position={[0, 0, bodyArgs[2] / 2 + 0.024]}
          castShadow
        >
          <meshPhysicalMaterial
            color={finishCfg.coreColor}
            metalness={grilleMaterial === 'ballistic' ? 0.08 : 0.84}
            roughness={grilleMaterial === 'ballistic' ? 0.86 : 0.32}
            clearcoat={grilleMaterial === 'ballistic' ? 0.05 : 0.28}
            clearcoatRoughness={0.28}
            envMapIntensity={1.55}
            normalMap={
              grilleMaterial === 'ballistic'
                ? fabricMaps.normalMap
                : perfMaps.normalMap
            }
            roughnessMap={
              grilleMaterial === 'ballistic' ? fabricMaps.roughnessMap : null
            }
            normalScale={normalScaleGrille}
            emissive={finishCfg.ringColor}
            emissiveIntensity={getEmissiveBoost('waveguide') * 0.42}
          />
        </mesh>

        {/* Recessed CNC Serial Nameplate Badge on Top Front Baffle */}
        {!isSoundbar && (
          <mesh
            position={[
              0,
              bodyArgs[1] / 2 - 0.14,
              bodyArgs[2] / 2 + 0.055,
            ]}
          >
            <boxGeometry args={[0.36, 0.055, 0.012]} />
            <meshStandardMaterial
              color="#7a756c"
              metalness={0.95}
              roughness={0.24}
              normalMap={brushedNormal}
            />
          </mesh>
        )}

        {/* Architectural Fluted Titanium Grille Blades (when ribbed selected) */}
        {grilleMaterial === 'ribbed' &&
          ribOffsets.map((xOff, i) => (
            <mesh
              key={i}
              position={[xOff, 0, bodyArgs[2] / 2 + 0.068]}
            >
              <boxGeometry args={[0.022, bodyArgs[1] - 0.24, 0.028]} />
              <meshStandardMaterial
                color={finishCfg.chassisColor}
                metalness={0.95}
                roughness={0.16}
                normalMap={brushedNormal}
              />
            </mesh>
          ))}

        {/* Acoustic Horizon LED Slit */}
        <mesh
          position={[
            0,
            isParty ? 0 : isSoundbar ? 0.17 : 0.09,
            bodyArgs[2] / 2 + 0.064,
          ]}
        >
          <boxGeometry args={[bodyArgs[0] * 0.56, 0.028, 0.02]} />
          <meshStandardMaterial
            color={finishCfg.ringColor}
            emissive={finishCfg.ringColor}
            emissiveIntensity={
              (soundEnabled ? 3.8 : 2.5) + getEmissiveBoost('waveguide')
            }
            toneMapped={false}
          />
        </mesh>

        {/* CNC Knurled Rotary Volume Crown with Brass Trim Ring */}
        {!isPortable && (
          <group
            position={[
              isSoundbar ? 1.32 : 0,
              isSoundbar ? 0.17 : -bodyArgs[1] / 2 + 0.14,
              bodyArgs[2] / 2 + 0.055,
            ]}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.11, 0.125, 0.075, 32]} />
              <meshStandardMaterial
                color="#26282e"
                metalness={0.94}
                roughness={0.22}
                normalMap={knurlNormal}
                normalScale={normalScaleKnurl}
              />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <ringGeometry args={[0.088, 0.105, 32]} />
              <meshStandardMaterial
                color={finishCfg.coilColor}
                metalness={0.95}
                roughness={0.18}
              />
            </mesh>
            {/* Indicator Tick Notch on Volume Crown */}
            <mesh position={[0, 0.055, 0.042]}>
              <boxGeometry args={[0.014, 0.042, 0.008]} />
              <meshStandardMaterial
                color={finishCfg.ringColor}
                emissive={finishCfg.ringColor}
                emissiveIntensity={1.8}
                toneMapped={false}
              />
            </mesh>
          </group>
        )}

        {/* Corner Machined Torx Assembly Screws */}
        {[-1, 1].map((sx) =>
          [-1, 1].map((sy) => (
            <mesh
              key={`torx_${sx}_${sy}`}
              position={[
                sx * (bodyArgs[0] / 2 - 0.14),
                sy * (bodyArgs[1] / 2 - 0.15),
                bodyArgs[2] / 2 + 0.048,
              ]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.022, 0.022, 0.014, 6]} />
              <meshStandardMaterial
                color="#9ca3af"
                metalness={0.95}
                roughness={0.2}
              />
            </mesh>
          ))
        )}
      </group>

      {/* ================================================================= */}
      {/* 3. SCULPTED LATHE DRIVERS: BUTYL SURROUND + KEVLAR CONE + HORN    */}
      {/* ================================================================= */}
      <group ref={driverRef} onClick={handlePointerClick('driver')}>
        {/* Primary Lower Woofer */}
        <group
          position={[
            isPortable ? -0.42 : 0,
            isPortable ? 0 : lowerDriverY,
            driverZ,
          ]}
          scale={isSoundbar ? 0.42 : isPortable ? 0.56 : isParty ? 1.04 : 0.98}
        >
          {/* Cast Magnesium Driver Basket Ring */}
          <mesh>
            <torusGeometry args={[0.53, 0.032, 16, 48]} />
            <meshStandardMaterial
              color="#3a3d45"
              metalness={0.9}
              roughness={0.22}
            />
          </mesh>

          {/* Half-Roll Butyl Rubber Surround */}
          <mesh geometry={wooferSurroundGeo} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial
              color="#141518"
              metalness={0.08}
              roughness={0.78}
            />
          </mesh>

          {/* Exponential Ribbed Carbon/Kevlar Diaphragm Cone */}
          <mesh
            ref={wooferConeRef}
            geometry={wooferConeGeo}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <meshPhysicalMaterial
              color="#262930"
              metalness={0.34}
              roughness={0.38}
              clearcoat={0.18}
              clearcoatRoughness={0.32}
              normalMap={coneNormal}
              side={THREE.DoubleSide}
              emissive={finishCfg.ringColor}
              emissiveIntensity={getEmissiveBoost('driver') * 0.48}
            />
          </mesh>

          {/* Illuminated Voice Coil Accent Ring */}
          <mesh position={[0, 0, -0.02]}>
            <torusGeometry args={[0.16, 0.016, 12, 40]} />
            <meshStandardMaterial
              color={finishCfg.ringColor}
              metalness={0.9}
              roughness={0.22}
              emissive={finishCfg.ringColor}
              emissiveIntensity={
                (isParty || soundEnabled ? 0.85 : 0.42) +
                getEmissiveBoost('driver') * 0.5
              }
            />
          </mesh>

          {/* Machined Titanium Phase Plug Dome */}
          <mesh position={[0, 0, -0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.075, 0.135, 0.14, 28]} />
            <meshStandardMaterial
              color="#e6e1d6"
              metalness={0.96}
              roughness={0.12}
            />
          </mesh>

          {/* Precision Rear Transducer Motor Assembly (Cast Basket Struts, Copper Coil & Neodymium Magnet) */}
          <group position={[0, 0, -0.14]}>
            {[0, 1, 2, 3, 4, 5].map((si) => {
              const ang = (si / 6) * Math.PI * 2;
              return (
                <mesh
                  key={`strut-${si}`}
                  position={[Math.cos(ang) * 0.34, Math.sin(ang) * 0.34, -0.1]}
                  rotation={[0, 0, ang]}
                >
                  <boxGeometry args={[0.32, 0.042, 0.24]} />
                  <meshStandardMaterial color="#2a2e36" metalness={0.88} roughness={0.28} />
                </mesh>
              );
            })}
            {/* Wound Copper Voice Coil Former */}
            <mesh position={[0, 0, -0.14]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.145, 0.145, 0.16, 28]} />
              <meshStandardMaterial color="#c87436" metalness={0.92} roughness={0.22} />
            </mesh>
            {/* Vented Chrome Front Pole Plate */}
            <mesh position={[0, 0, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.25, 0.25, 0.035, 32]} />
              <meshStandardMaterial color="#9da4b0" metalness={0.94} roughness={0.18} />
            </mesh>
            {/* Stacked Neodymium Magnet Core */}
            <mesh position={[0, 0, -0.29]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.23, 0.23, 0.11, 32]} />
              <meshStandardMaterial color="#1d2028" metalness={0.78} roughness={0.34} />
            </mesh>
            {/* Rear Machined Pole Cap */}
            <mesh position={[0, 0, -0.36]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.21, 0.24, 0.035, 32]} />
              <meshStandardMaterial color="#8f96a2" metalness={0.94} roughness={0.2} />
            </mesh>
          </group>
        </group>

        {/* Upper Coaxial Waveguide Horn OR Second Woofer (Party / Portable / Soundbar) */}
        <group
          position={[
            isPortable ? 0.42 : isSoundbar ? -0.95 : 0,
            isPortable ? 0 : upperDriverY,
            driverZ,
          ]}
          scale={
            isSoundbar ? 0.42 : isPortable ? 0.56 : isParty ? 1.0 : 0.92
          }
        >
          {isParty || isPortable ? (
            <>
              <mesh geometry={wooferSurroundGeo} rotation={[Math.PI / 2, 0, 0]}>
                <meshStandardMaterial
                  color="#141518"
                  metalness={0.08}
                  roughness={0.78}
                />
              </mesh>
              <mesh
                ref={upperWooferRef}
                geometry={wooferConeGeo}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <meshStandardMaterial
                  color="#22242a"
                  metalness={0.32}
                  roughness={0.42}
                  normalMap={coneNormal}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh position={[0, 0, -0.02]}>
                <torusGeometry args={[0.16, 0.016, 12, 40]} />
                <meshStandardMaterial
                  color={finishCfg.ringColor}
                  metalness={0.9}
                  roughness={0.22}
                  emissive={finishCfg.ringColor}
                  emissiveIntensity={0.55}
                />
              </mesh>
            </>
          ) : (
            <>
              {/* Flared Exponential Tweeter Horn */}
              <mesh geometry={hornWaveguideGeo} rotation={[Math.PI / 2, 0, 0]}>
                <meshStandardMaterial
                  color="#2b2e36"
                  metalness={0.9}
                  roughness={0.2}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh ref={upperWooferRef} position={[0, 0, -0.01]}>
                <torusGeometry args={[0.33, 0.022, 16, 48]} />
                <meshStandardMaterial
                  color={finishCfg.ringColor}
                  metalness={0.92}
                  roughness={0.2}
                  emissive={finishCfg.ringColor}
                  emissiveIntensity={
                    (soundEnabled ? 0.75 : 0.36) + getEmissiveBoost('driver') * 0.5
                  }
                />
              </mesh>
              {/* Silk/Titanium Tweeter Dome */}
              <mesh position={[0, 0, -0.08]}>
                <sphereGeometry args={[0.11, 24, 24]} />
                <meshStandardMaterial
                  color={finishCfg.coilColor}
                  metalness={0.95}
                  roughness={0.14}
                />
              </mesh>
            </>
          )}
        </group>

        {/* Soundbar Right-Channel Driver */}
        {isSoundbar && (
          <group position={[0.95, 0, driverZ]} scale={0.42}>
            <mesh geometry={hornWaveguideGeo} rotation={[Math.PI / 2, 0, 0]}>
              <meshStandardMaterial
                color="#2b2e36"
                metalness={0.9}
                roughness={0.2}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, 0, -0.01]}>
              <torusGeometry args={[0.33, 0.022, 16, 48]} />
              <meshStandardMaterial
                color={finishCfg.ringColor}
                emissive={finishCfg.ringColor}
                emissiveIntensity={1.5}
                toneMapped={false}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* ================================================================= */}
      {/* 4. FORCE-CANCELLING DUAL PASSIVE RADIATORS (radiator)             */}
      {/* ================================================================= */}
      <group ref={radiatorGroupRef} onClick={handlePointerClick('radiator')}>
        {[
          { ref: radiatorLeftRef, side: -1 },
          { ref: radiatorRightRef, side: 1 },
        ].map(({ ref, side }) => (
          <group
            key={side}
            ref={ref}
            position={[side * (bodyArgs[0] / 2 + 0.02), 0, 0]}
            rotation={[0, (side * Math.PI) / 2, 0]}
            scale={isSoundbar ? 0.56 : 1}
          >
            <mesh geometry={radiatorSurroundGeo} rotation={[Math.PI / 2, 0, 0]}>
              <meshStandardMaterial
                color="#141518"
                roughness={0.82}
                metalness={0.08}
              />
            </mesh>
            <mesh geometry={radiatorConeGeo} rotation={[Math.PI / 2, 0, 0]}>
              <meshPhysicalMaterial
                color={finishCfg.coreColor}
                metalness={0.86}
                roughness={0.24}
                clearcoat={0.3}
                clearcoatRoughness={0.22}
                envMapIntensity={1.6}
                normalMap={brushedNormal}
                emissive={finishCfg.ringColor}
                emissiveIntensity={0.22 + getEmissiveBoost('radiator') * 0.85}
              />
            </mesh>
            <mesh position={[0, 0, 0.01]}>
              <cylinderGeometry args={[0.14, 0.14, 0.03, 24]} />
              <meshStandardMaterial
                color={finishCfg.coilColor}
                metalness={0.95}
                roughness={0.18}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================================================================= */}
      {/* 5. CLASS-D DSP PCB, CAPACITORS, TOROIDS, CELLS & HEATSINK (core)  */}
      {/* ================================================================= */}
      <group ref={coreGroupRef} onClick={handlePointerClick('core')}>
        {/* Matte-Black Multi-Layer Acoustic DSP PCB Substrate */}
        <mesh position={[0, 0, -0.14]}>
          <boxGeometry
            args={[bodyArgs[0] * 0.66, bodyArgs[1] * 0.64, 0.045]}
          />
          <meshStandardMaterial
            color="#11161e"
            metalness={0.35}
            roughness={0.55}
            emissive={finishCfg.ringColor}
            emissiveIntensity={getEmissiveBoost('core') * 0.4}
          />
        </mesh>

        {/* Machined Aluminum EMI Shield Frame Perimeter */}
        <mesh position={[0, 0, -0.19]}>
          <boxGeometry
            args={[bodyArgs[0] * 0.62, bodyArgs[1] * 0.6, 0.06]}
          />
          <meshStandardMaterial
            color="#2b303a"
            metalness={0.9}
            roughness={0.24}
            normalMap={brushedNormal}
          />
        </mesh>

        {/* Gold PCB Signal Bus Traces */}
        {[-0.22, 0, 0.22].map((tx, i) => (
          <mesh key={`trace-${i}`} position={[tx, 0.08, -0.114]}>
            <boxGeometry args={[0.018, bodyArgs[1] * 0.44, 0.006]} />
            <meshStandardMaterial color="#d4a359" metalness={0.96} roughness={0.18} />
          </mesh>
        ))}

        {/* Central ARM / Class-D DSP Silicon Package + Brushed Heat Spreader */}
        <group position={[0, 0.22, -0.095]}>
          <mesh>
            <boxGeometry args={[0.32, 0.32, 0.036]} />
            <meshStandardMaterial color="#181b22" metalness={0.45} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <boxGeometry args={[0.24, 0.24, 0.014]} />
            <meshStandardMaterial color="#b4bac4" metalness={0.95} roughness={0.16} />
          </mesh>
        </group>

        {/* 6 Brushed-Aluminum Electrolytic Filter Capacitors */}
        {[-0.32, -0.19, -0.06, 0.06, 0.19, 0.32].map((cx, ci) => (
          <group key={`cap-${ci}`} position={[cx, -0.06, -0.075]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.044, 0.044, 0.09, 18]} />
              <meshStandardMaterial color="#1b2029" metalness={0.78} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0, 0.047]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.038, 0.038, 0.008, 18]} />
              <meshStandardMaterial color="#cfd4dc" metalness={0.96} roughness={0.14} />
            </mesh>
          </group>
        ))}

        {/* Dual Copper-Wound Toroidal Class-D Output Inductors */}
        {[-0.24, 0.24].map((ix, ii) => (
          <mesh key={`toroid-${ii}`} position={[ix, 0.22, -0.08]}>
            <torusGeometry args={[0.075, 0.026, 12, 24]} />
            <meshStandardMaterial color="#c97834" metalness={0.92} roughness={0.22} />
          </mesh>
        ))}

        {/* High-Density Dual Cylindrical Lithium Cell Array */}
        {[-0.18, 0.18].map((bx, bi) => (
          <group key={`cell-${bi}`} position={[bx, -0.34, -0.14]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.085, 0.085, 0.28, 22]} />
              <meshStandardMaterial color="#2c394b" metalness={0.62} roughness={0.32} />
            </mesh>
            <mesh position={[0.145, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.055, 0.055, 0.016, 16]} />
              <meshStandardMaterial color="#d4a359" metalness={0.96} roughness={0.18} />
            </mesh>
          </group>
        ))}

        {/* Rear Extruded CNC Heatsink Fins */}
        {[-0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4].map((xPos, idx) => (
          <mesh key={idx} position={[xPos, 0, -bodyArgs[2] / 2 - 0.015]}>
            <boxGeometry args={[0.022, bodyArgs[1] * 0.58, 0.085]} />
            <meshStandardMaterial
              color="#232730"
              metalness={0.92}
              roughness={0.22}
            />
          </mesh>
        ))}

        {/* Rear Recessed Connection Jack Plate (USB-C / Aux / HDMI eARC) */}
        <group position={[0, -bodyArgs[1] / 2 + 0.28, -bodyArgs[2] / 2 - 0.01]}>
          <mesh>
            <boxGeometry args={[0.56, 0.18, 0.03]} />
            <meshStandardMaterial
              color="#14161a"
              metalness={0.85}
              roughness={0.3}
            />
          </mesh>
          {/* USB-C + 3.5mm + Power Jack */}
          <mesh position={[-0.14, 0, -0.016]}>
            <boxGeometry args={[0.08, 0.032, 0.01]} />
            <meshStandardMaterial color="#d4a359" metalness={0.95} roughness={0.2} />
          </mesh>
          <mesh position={[0.02, 0, -0.016]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.012, 16]} />
            <meshStandardMaterial color="#9ca3af" metalness={0.95} roughness={0.2} />
          </mesh>
          <mesh position={[0.16, 0, -0.016]}>
            <boxGeometry args={[0.09, 0.045, 0.01]} />
            <meshStandardMaterial
              color={finishCfg.ringColor}
              emissive={finishCfg.ringColor}
              emissiveIntensity={1.1}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};
