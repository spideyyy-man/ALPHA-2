import React, { useRef, useState, useEffect } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ALPHA_PRODUCTS,
  FINISH_CONFIGS,
  getProductBounds,
} from '../../../data/productData';
import { MaterialFinish, ProductCategory } from '../../../types';
import { world } from '../../../world/state';
import { QualityTier } from '../../../world/quality';
import { PALETTE } from '../../../world/palette';
import {
  EXHIBITION_CENTER,
  EXHIBITION_PLINTH_RADIUS,
  EXHIBITION_START,
  EXHIBITION_END,
  exhibitProgressAt,
} from '../../../world/journey';
import { acousticEngine } from '../../../utils/audioEngine';
import { LightShaft } from '../LightShaft';
import { setWorldCursor } from '../../ui/Cursor';
import { GalleryArchitecture } from '../gallery/GalleryArchitecture';
import { ProductDisplayStand } from '../gallery/ProductDisplayStand';
import { GalleryProductModel } from '../gallery/GalleryProductModel';

interface ExhibitionProps {
  quality: QualityTier;
  activeCategory: ProductCategory;
  currentExhibit: number;
  focusedIndex: number;
  focusFinish: MaterialFinish;
  focusCutaway: boolean;
  onFocusProduct: (index: number) => void;
  onSelectExhibit: (index: number) => void;
  onHoverExhibitChange?: (index: number | null) => void;
  onHoverArchDetail?: (detailId: string | null) => void;
  dragRotationRef: React.MutableRefObject<{ x: number; y: number }>;
}

function smoothBand(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * ALPHA 2.0 — COLLECTIONS: THE HYBRID ARCHITECTURAL GALLERY
 * - Coherent monolithic warm-concrete, honed travertine, fluted walnut & smoked-glass pavilion.
 * - Five-product desktop composition (HERO + 2 left + 2 right), 3-product tablet, hero-focused mobile.
 * - Bespoke form-appropriate display stands per product (zero repetitive identical cylinders).
 * - Authentic Blender 5.3 GLB hardware across both gallery browsing & 360° cutaway inspection.
 * - Selection-triggered ALPHA Ripple across the honed stone floor.
 */
export const Exhibition: React.FC<ExhibitionProps> = ({
  quality,
  activeCategory,
  currentExhibit,
  focusedIndex,
  focusFinish,
  focusCutaway,
  onFocusProduct,
  onSelectExhibit,
  onHoverExhibitChange,
  onHoverArchDetail,
  dragRotationRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const plinthRefs = useRef<(THREE.Group | null)[]>([]);
  const standRefs = useRef<(THREE.Group | null)[]>([]);
  const speakerRefs = useRef<(THREE.Group | null)[]>([]);

  const smoothActiveCoordRef = useRef<number>(currentExhibit);
  const hoverAmountsRef = useRef<number[]>(ALPHA_PRODUCTS.map(() => 0));
  const illuminationRef = useRef<number[]>(
    ALPHA_PRODUCTS.map((_, i) => (i === 0 ? 1 : 0.55))
  );
  const lastClickTimeRef = useRef<number>(0);
  const lastRippleExhibitRef = useRef<number>(currentExhibit);
  const initializedPositionsRef = useRef<boolean>(false);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  // Progressive GLB hydration: load initial 5-product hero window first, then remaining 3 in idle turn
  const [allModelsHydrated, setAllModelsHydrated] = useState<boolean>(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAllModelsHydrated(true);
    }, 320);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    world.exhibition.hoveredIdx = hoveredIdx ?? -1;
    onHoverExhibitChange?.(hoveredIdx);
    return () => {
      world.exhibition.hoveredIdx = -1;
    };
  }, [hoveredIdx, onHoverExhibitChange]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = world.progress;
    const isVisible =
      (p >= EXHIBITION_START - 0.038 && p <= EXHIBITION_END + 0.04) || p > 0.96;
    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    const targetCoord =
      world.focus.active && focusedIndex >= 0
        ? focusedIndex
        : p >= EXHIBITION_START && p <= EXHIBITION_END
        ? exhibitProgressAt(p)
        : currentExhibit;

    if (world.reduced) {
      smoothActiveCoordRef.current = targetCoord;
    } else {
      smoothActiveCoordRef.current = THREE.MathUtils.damp(
        smoothActiveCoordRef.current,
        targetCoord,
        8.2,
        dt
      );
    }

    const activeCoord = smoothActiveCoordRef.current;
    world.exhibition.activeCoord = activeCoord;
    const activePhi = Math.PI / 2 + activeCoord * (Math.PI / 4);

    // Trigger THE ALPHA RIPPLE cleanly on discrete product selection change
    if (currentExhibit !== lastRippleExhibitRef.current) {
      lastRippleExhibitRef.current = currentExhibit;
      if (world.station === 'exhibition' && !world.reduced) {
        const selPhi = Math.PI / 2 + currentExhibit * (Math.PI / 4);
        world.exhibition.rippleOrigin = [
          EXHIBITION_CENTER.x + EXHIBITION_PLINTH_RADIUS * Math.cos(selPhi),
          EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS * Math.sin(selPhi),
        ];
        world.exhibition.rippleTriggerTime = state.clock.getElapsedTime();
      }
    }

    const nearestHeroIdx =
      ((Math.round(activeCoord) % ALPHA_PRODUCTS.length) + ALPHA_PRODUCTS.length) %
      ALPHA_PRODUCTS.length;
    const heroBounds = getProductBounds(ALPHA_PRODUCTS[nearestHeroIdx]?.id);

    // Responsive visible window: Desktop = 5 products, Tablet = 3 products, Mobile = Hero + subtle flanking
    const maxStageDist = world.isMobile
      ? 1.22
      : world.isTablet
      ? 1.48
      : 2.48;

    const fwdX = Math.cos(activePhi);
    const fwdZ = Math.sin(activePhi);
    const rightX = -Math.sin(activePhi);
    const rightZ = Math.cos(activePhi);

    for (let i = 0; i < ALPHA_PRODUCTS.length; i++) {
      const prod = ALPHA_PRODUCTS[i];
      const bounds = getProductBounds(prod.id);
      const matches = activeCategory === 'all' || prod.category === activeCategory;

      // Signed shortest circular difference in [-4..+4]
      let signedDiff = i - activeCoord;
      while (signedDiff > 4) signedDiff -= 8;
      while (signedDiff < -4) signedDiff += 8;
      const absD = Math.abs(signedDiff);
      const sign = Math.sign(signedDiff);

      // Natural architectural lighting falloff across the 5-product composition
      const positionIllum = matches
        ? Math.max(0.28, Math.pow(0.72, Math.pow(absD, 0.92)))
        : 0.14;

      const isHov =
        hoveredIdx === i && world.station === 'exhibition' && !world.focus.active;
      hoverAmountsRef.current[i] = world.reduced
        ? isHov
          ? 1
          : 0
        : THREE.MathUtils.damp(hoverAmountsRef.current[i], isHov ? 1 : 0, 9, dt);
      const hov = hoverAmountsRef.current[i];

      const focusFactor =
        world.focus.active && focusedIndex >= 0
          ? i === focusedIndex
            ? 1.18
            : 0.32
          : 1.0;

      illuminationRef.current[i] = Math.min(
        1.22,
        (positionIllum + hov * 0.34) * focusFactor
      );

      // True circular gallery anchor (used during 360° focus & peripheral rear rest)
      const rawPhi = Math.PI / 2 + i * (Math.PI / 4);
      const rawPx = EXHIBITION_CENTER.x + EXHIBITION_PLINTH_RADIUS * Math.cos(rawPhi);
      const rawPz = EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS * Math.sin(rawPhi);

      // Bounds-aware 5-product architectural exhibition curve (zero overlap even for wide soundbars)
      const pairWidth = heroBounds.arcWidthWeight * 0.58 + bounds.arcWidthWeight * 0.42;
      const step1 = (world.isMobile ? 1.85 : world.isTablet ? 2.05 : 1.94) * pairWidth;
      const step2 = world.isMobile ? 1.55 : 1.62;
      const lateral =
        sign * (absD <= 1 ? absD * step1 : step1 + (absD - 1) * step2);
      const depthStep =
        Math.pow(absD, 1.18) * (world.isMobile ? 1.38 : world.isTablet ? 1.28 : 1.22);
      const forwardR = EXHIBITION_PLINTH_RADIUS - depthStep;

      const stagePx = EXHIBITION_CENTER.x + fwdX * forwardR + rightX * lateral;
      const stagePz = EXHIBITION_CENTER.z + fwdZ * forwardR + rightZ * lateral;

      // Blend smoothly between curated 5-product stage and circular gallery ring
      const stageBlend = world.focus.active
        ? 0
        : 1 - smoothBand(maxStageDist - 0.15, maxStageDist + 0.65, absD);

      const targetPx = THREE.MathUtils.lerp(rawPx, stagePx, stageBlend);
      const targetPz = THREE.MathUtils.lerp(rawPz, stagePz, stageBlend);

      const plinth = plinthRefs.current[i];
      if (plinth) {
        const inVisibleSet =
          matches && (world.focus.active ? i === focusedIndex || absD <= 1.5 : absD <= maxStageDist + 0.35);

        if (!initializedPositionsRef.current || world.reduced) {
          plinth.position.set(targetPx, 0, targetPz);
        } else {
          plinth.position.x = THREE.MathUtils.damp(plinth.position.x, targetPx, 9.5, dt);
          plinth.position.y = 0;
          plinth.position.z = THREE.MathUtils.damp(plinth.position.z, targetPz, 9.5, dt);
        }
        plinth.visible = inVisibleSet;
      }

      const faceRotY = world.focus.active
        ? -rawPhi + Math.PI / 2
        : -activePhi + Math.PI / 2 - signedDiff * 0.14;

      const stand = standRefs.current[i];
      if (stand) {
        if (!initializedPositionsRef.current || world.reduced) {
          stand.rotation.y = faceRotY;
        } else {
          stand.rotation.y = THREE.MathUtils.damp(
            stand.rotation.y,
            faceRotY,
            9.0,
            dt
          );
        }
      }

      const spk = speakerRefs.current[i];
      if (spk) {
        const hoverTurn = world.reduced ? 0 : hov * 0.11;
        const targetLiftY = bounds.standHeight + bounds.yOffset + hov * 0.038;

        // Believable physical scale with controlled hero dominance (no tiny decorative neighbors)
        const heroScale = world.isMobile ? 1.18 : 1.14;
        const hierarchyMult = world.focus.active
          ? 1.04
          : absD < 0.5
          ? heroScale - absD * 0.32
          : absD < 1.5
          ? 0.96 - (absD - 1) * 0.1
          : absD < 2.6
          ? 0.86 - (absD - 2) * 0.06
          : 0.78;
        const targetScale = hierarchyMult + hov * 0.035;

        if (!initializedPositionsRef.current || world.reduced) {
          spk.rotation.y = faceRotY;
          spk.position.y = targetLiftY;
          spk.scale.setScalar(targetScale);
        } else {
          spk.rotation.y = THREE.MathUtils.damp(
            spk.rotation.y,
            faceRotY + hoverTurn,
            8.5,
            dt
          );
          spk.position.y = THREE.MathUtils.damp(spk.position.y, targetLiftY, 9.5, dt);
          const nextScale = THREE.MathUtils.damp(spk.scale.x, targetScale, 9.0, dt);
          spk.scale.setScalar(nextScale);
        }
      }
    }

    initializedPositionsRef.current = true;
  });

  const handlePlinthClick = (i: number) => (e: ThreeEvent<MouseEvent>) => {
    if (world.station !== 'exhibition' || world.focus.active) return;
    e.stopPropagation();
    const now = performance.now();
    if (now - lastClickTimeRef.current < 260) return;
    lastClickTimeRef.current = now;
    setWorldCursor(null);
    acousticEngine.playClick(620);

    if (i === currentExhibit) {
      onFocusProduct(i);
    } else {
      onSelectExhibit(i);
    }
  };

  const handlePlinthOver = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    if (world.station !== 'exhibition' || world.focus.active) return;
    e.stopPropagation();
    setHoveredIdx(i);
    setWorldCursor(i === currentExhibit ? 'INSPECT' : 'SELECT');
  };

  const handlePlinthOut = () => {
    setHoveredIdx(null);
    setWorldCursor(null);
  };

  const activeIdx =
    world.focus.active && focusedIndex >= 0 ? focusedIndex : currentExhibit;

  return (
    <group ref={groupRef}>
      {/* Coherent Monolithic, Material & Daylight Gallery Architecture */}
      <GalleryArchitecture
        quality={quality}
        onHoverArchDetail={onHoverArchDetail}
      />

      {ALPHA_PRODUCTS.map((product, i) => {
        const phi = Math.PI / 2 + i * (Math.PI / 4);
        const px = EXHIBITION_CENTER.x + EXHIBITION_PLINTH_RADIUS * Math.cos(phi);
        const pz = EXHIBITION_CENTER.z + EXHIBITION_PLINTH_RADIUS * Math.sin(phi);
        const rotY = -phi + Math.PI / 2;

        const bounds = getProductBounds(product.id);
        const [padW, padD] = bounds.standPadSize;

        const isFocused = world.focus.active && focusedIndex === i;
        const activeFinish = isFocused ? focusFinish : product.defaultFinish;
        const finishCfg =
          FINISH_CONFIGS.find((f) => f.id === activeFinish) ?? FINISH_CONFIGS[0];
        const matches =
          activeCategory === 'all' || product.category === activeCategory;
        const isHovered = hoveredIdx === i;
        const isActive = i === activeIdx;
        const rawDiff = Math.abs(i - activeIdx);
        const dist = Math.min(rawDiff, ALPHA_PRODUCTS.length - rawDiff);

        const shouldRenderModel = allModelsHydrated || dist <= 2 || isFocused;
        const showShaft =
          quality !== 'low' && (isFocused || isHovered || isActive) && matches;

        return (
          <group
            key={product.id}
            ref={(el) => {
              plinthRefs.current[i] = el;
            }}
            position={[px, 0, pz]}
            onClick={handlePlinthClick(i)}
            onPointerOver={handlePlinthOver(i)}
            onPointerOut={handlePlinthOut}
          >
            {/* Reliable Unified Hit Volume Covering Both Product & Bespoke Display Stand (colorWrite=false stays raycastable in Three.js with 0 GPU pixel overdraw) */}
            <mesh position={[0, 1.18, 0]}>
              <boxGeometry
                args={[Math.max(1.28, padW * 1.06), 2.42, Math.max(1.1, padD * 1.1)]}
              />
              <meshBasicMaterial colorWrite={false} depthWrite={false} />
            </mesh>

            {/* Bespoke Form-Appropriate Architectural Display Stand */}
            <group
              ref={(el) => {
                standRefs.current[i] = el;
              }}
              rotation={[0, rotY, 0]}
            >
              <ProductDisplayStand
                archetype={bounds.standArchetype}
                standHeight={bounds.standHeight}
                padSize={bounds.standPadSize}
                productName={product.name}
                price={product.price}
                isActive={isActive}
                isHovered={isHovered}
                isDimmed={!matches}
                showPlaque={
                  matches &&
                  !isActive &&
                  !isFocused &&
                  dist <= (world.isMobile ? 0 : world.isTablet ? 1 : 2)
                }
                accentColor={finishCfg.ringColor}
              />
            </group>

            {/* Authentic Bounds-Normalized Industrial GLB Hardware */}
            <group
              ref={(el) => {
                speakerRefs.current[i] = el;
              }}
              position={[0, bounds.standHeight + bounds.yOffset, 0]}
              rotation={[0, rotY, 0]}
            >
              {shouldRenderModel && (
                <GalleryProductModel
                  productId={product.id}
                  finish={activeFinish}
                  scale={bounds.plinthScale}
                  illuminationRef={illuminationRef}
                  plinthIndex={i}
                  isFocused={isFocused}
                  cutaway={isFocused && focusCutaway}
                  dragRotationRef={dragRotationRef}
                  presentationTiltX={bounds.presentationTiltX ?? 0}
                />
              )}
            </group>

            {/* Controlled Zenithal Gallery Light Beam on Active / Hovered Subject */}
            {showShaft && (
              <LightShaft
                position={[0, 4.55, 0]}
                scale={[
                  Math.max(0.85, padW * 0.58),
                  0.98,
                  Math.max(0.85, padD * 0.65),
                ]}
                color={isHovered ? '#fff6e8' : PALETTE.bone}
                intensity={isFocused ? 0.16 : isHovered ? 0.13 : 0.08}
              />
            )}
          </group>
        );
      })}
    </group>
  );
};
