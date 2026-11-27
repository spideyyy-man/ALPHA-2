import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  getBrushedNormalTexture,
  getStoneConcreteMaps,
  getWoodGrainMaps,
} from '../../../world/materials/acousticTextures';
import { getRoundedBoxGeometry } from '../../3d/speakerGeometries';
import { BlobShadow } from '../BlobShadow';
import { WorldText } from '../WorldText';
import { PALETTE } from '../../../world/palette';

export type StandArchetype =
  | 'monolith-plinth'     // Monolith 01: Stepped travertine architectural monolith
  | 'field-ledge'         // Nomad Pro: Split-basalt & smoked walnut cantilevered block
  | 'atelier-column'      // Pulse Go: Slender brushed titanium & walnut jewel column
  | 'floor-stage'         // Titan 800: Low floor-integrated honed stone acoustic stage
  | 'cinema-bench'        // Arc Cinema Bar: Wide walnut & anodized aluminum console bench
  | 'seismic-block'       // Terra Sub: Dense cast-concrete & brass isolation block
  | 'stereo-table'        // Reference Duo: Dual-span smoked timber & steel listening stand
  | 'vitrine-pedestal';   // Iso-Dock: Smoked-glass collar & limestone vitrine table

interface ProductDisplayStandProps {
  archetype: StandArchetype;
  standHeight: number;
  padSize: [number, number];
  productName: string;
  price: number;
  isActive: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  showPlaque: boolean;
  accentColor: string;
}

/**
 * Form-Appropriate Architectural Display Structures (Section 4.2)
 * Eliminates repetitive identical floating circular cylinders.
 * Every product rests on a bespoke, physically grounded architectural support
 * built from the gallery's controlled palette: honed stone, cast warm concrete,
 * natural smoked walnut, brushed titanium, satin bronze, and smoked glass.
 */
export const ProductDisplayStand: React.FC<ProductDisplayStandProps> = ({
  archetype,
  standHeight,
  padSize,
  productName,
  price,
  isActive,
  isHovered,
  isDimmed,
  showPlaque,
  accentColor,
}) => {
  const stoneMaps = useMemo(() => getStoneConcreteMaps(), []);
  const woodMaps = useMemo(() => getWoodGrainMaps(), []);
  const brushedNormal = useMemo(() => getBrushedNormalTexture(), []);

  const [w, d] = padSize;
  const h = standHeight;

  const topGeo = useMemo(
    () => getRoundedBoxGeometry(w, 0.055, d, 3, 0.014),
    [w, d]
  );
  const bodyGeo = useMemo(
    () => getRoundedBoxGeometry(w * 0.92, Math.max(0.16, h - 0.12), d * 0.9, 3, 0.018),
    [w, h, d]
  );

  const stoneColor = isDimmed ? '#191817' : isActive || isHovered ? '#302d29' : '#262421';
  const concreteColor = isDimmed ? '#1c1b1a' : isActive || isHovered ? '#383530' : '#2d2b27';
  const walnutColor = isDimmed ? '#2a1c13' : isActive || isHovered ? '#5c3c26' : '#4a301e';
  const titaniumColor = isDimmed ? '#2a2d33' : isActive || isHovered ? '#7c818a' : '#5e636c';
  const bronzeColor = isActive || isHovered ? '#b68e56' : '#85673e';

  const plaqueZ = d * 0.5 + 0.04;
  const plaqueY = Math.min(h - 0.09, Math.max(0.16, h * 0.58));

  return (
    <group>
      {/* Grounded Floor Contact AO Shadow */}
      <BlobShadow
        position={[0, 0.022, 0]}
        size={Math.max(w, d) * 1.48}
        opacity={isDimmed ? 0.35 : 0.72}
      />

      {/* 1. MONOLITH 01 — Stepped Travertine & Recessed Bronze Plinth */}
      {archetype === 'monolith-plinth' && (
        <group>
          <mesh position={[0, 0.035, 0]} receiveShadow>
            <boxGeometry args={[w * 1.04, 0.07, d * 1.04]} />
            <meshStandardMaterial color="#1a1918" roughness={0.78} metalness={0.15} />
          </mesh>
          {/* Recessed satin bronze architectural shadow-gap reveal */}
          <mesh position={[0, 0.095, 0]}>
            <boxGeometry args={[w * 0.84, 0.05, d * 0.84]} />
            <meshStandardMaterial color={bronzeColor} metalness={0.9} roughness={0.26} />
          </mesh>
          {/* Sculpted travertine monolith mass */}
          <mesh geometry={bodyGeo} position={[0, 0.12 + (h - 0.175) * 0.5, 0]} receiveShadow>
            <meshStandardMaterial
              color={stoneColor}
              map={stoneMaps.map}
              normalMap={stoneMaps.normalMap}
              roughness={0.78}
              metalness={0.08}
              envMapIntensity={0.32}
            />
          </mesh>
          {/* Precision isolation top cap */}
          <mesh geometry={topGeo} position={[0, h - 0.028, 0]} receiveShadow>
            <meshStandardMaterial
              color="#1f2126"
              normalMap={brushedNormal}
              metalness={0.82}
              roughness={0.28}
            />
          </mesh>
        </group>
      )}

      {/* 2. NOMAD PRO — Split-Basalt & Smoked Walnut Cantilevered Field Ledge */}
      {archetype === 'field-ledge' && (
        <group>
          {/* Heavy split basalt anchor block */}
          <mesh position={[-w * 0.1, (h - 0.1) * 0.5, 0]} receiveShadow>
            <boxGeometry args={[w * 0.72, h - 0.1, d * 0.86]} />
            <meshStandardMaterial
              color={stoneColor}
              map={stoneMaps.map}
              normalMap={stoneMaps.normalMap}
              roughness={0.84}
              metalness={0.08}
              envMapIntensity={0.26}
            />
          </mesh>
          {/* Brushed titanium structural support blade on cantilevered side */}
          <mesh position={[w * 0.34, (h - 0.08) * 0.5, 0]} receiveShadow>
            <boxGeometry args={[0.06, h - 0.08, d * 0.68]} />
            <meshStandardMaterial
              color={titaniumColor}
              normalMap={brushedNormal}
              metalness={0.88}
              roughness={0.26}
            />
          </mesh>
          {/* Warm cantilevered smoked-walnut timber deck */}
          <mesh position={[0, h - 0.05, 0]} receiveShadow>
            <boxGeometry args={[w, 0.095, d]} />
            <meshStandardMaterial
              color={walnutColor}
              map={woodMaps.map}
              normalMap={woodMaps.normalMap}
              roughness={0.62}
              metalness={0.04}
              envMapIntensity={0.3}
            />
          </mesh>
          {/* Satin bronze edge inlay */}
          <mesh position={[0, h - 0.002, 0]}>
            <boxGeometry args={[w * 0.88, 0.008, d * 0.82]} />
            <meshStandardMaterial color={bronzeColor} metalness={0.9} roughness={0.24} />
          </mesh>
        </group>
      )}

      {/* 3. PULSE GO — Slender Brushed Titanium & Walnut Atelier Column */}
      {archetype === 'atelier-column' && (
        <group>
          {/* Grounded stone foot slab */}
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <boxGeometry args={[w * 1.06, 0.08, d * 1.06]} />
            <meshStandardMaterial
              color={stoneColor}
              map={stoneMaps.map}
              normalMap={stoneMaps.normalMap}
              roughness={0.8}
              metalness={0.08}
            />
          </mesh>
          {/* Slender architectural brushed titanium column */}
          <mesh position={[0, 0.08 + (h - 0.17) * 0.5, 0]} receiveShadow>
            <boxGeometry args={[w * 0.54, h - 0.17, d * 0.54]} />
            <meshStandardMaterial
              color={titaniumColor}
              normalMap={brushedNormal}
              metalness={0.86}
              roughness={0.27}
            />
          </mesh>
          {/* Elevated walnut jewel presentation tray */}
          <mesh geometry={topGeo} position={[0, h - 0.055, 0]} receiveShadow>
            <meshStandardMaterial
              color={walnutColor}
              map={woodMaps.map}
              normalMap={woodMaps.normalMap}
              roughness={0.58}
              metalness={0.05}
            />
          </mesh>
          <mesh position={[0, h - 0.015, 0]} receiveShadow>
            <boxGeometry args={[w * 0.86, 0.028, d * 0.86]} />
            <meshStandardMaterial color="#1d2026" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* 4. TITAN 800 — Low Floor-Integrated Honed Stone Acoustic Stage */}
      {archetype === 'floor-stage' && (
        <group>
          {/* Wide stepped architectural stone plinth integrated into gallery floor */}
          <mesh position={[0, 0.055, 0]} receiveShadow>
            <boxGeometry args={[w * 1.18, 0.11, d * 1.16]} />
            <meshStandardMaterial
              color={concreteColor}
              map={stoneMaps.map}
              normalMap={stoneMaps.normalMap}
              roughness={0.84}
              metalness={0.06}
            />
          </mesh>
          {/* Recessed champagne-bronze acoustic decoupling channel */}
          <mesh position={[0, 0.125, 0]}>
            <boxGeometry args={[w * 1.02, 0.03, d * 1.0]} />
            <meshStandardMaterial color={bronzeColor} metalness={0.9} roughness={0.25} />
          </mesh>
          {/* Upper honed dark basalt isolation deck */}
          <mesh position={[0, 0.14 + (h - 0.14) * 0.5, 0]} receiveShadow>
            <boxGeometry args={[w, h - 0.14, d]} />
            <meshStandardMaterial
              color="#1d1f24"
              map={stoneMaps.map}
              normalMap={stoneMaps.normalMap}
              roughness={0.72}
              metalness={0.18}
            />
          </mesh>
        </group>
      )}

      {/* 5. ARC CINEMA BAR — Wide Architectural Walnut & Anodized Aluminum Console Bench */}
      {archetype === 'cinema-bench' && (
        <group>
          {/* Twin monolithic stone & brushed aluminum end piers */}
          {[-w * 0.36, w * 0.36].map((lx, idx) => (
            <group key={idx} position={[lx, 0, 0]}>
              <mesh position={[0, (h - 0.14) * 0.5, 0]} receiveShadow>
                <boxGeometry args={[0.22, h - 0.14, d * 0.84]} />
                <meshStandardMaterial
                  color={stoneColor}
                  map={stoneMaps.map}
                  normalMap={stoneMaps.normalMap}
                  roughness={0.78}
                  metalness={0.1}
                />
              </mesh>
              <mesh position={[0, h - 0.135, 0]}>
                <boxGeometry args={[0.24, 0.022, d * 0.86]} />
                <meshStandardMaterial color={bronzeColor} metalness={0.9} roughness={0.24} />
              </mesh>
            </group>
          ))}
          {/* Lower brushed titanium tie-beam */}
          <mesh position={[0, 0.14, 0]}>
            <boxGeometry args={[w * 0.72, 0.035, 0.12]} />
            <meshStandardMaterial
              color={titaniumColor}
              normalMap={brushedNormal}
              metalness={0.86}
              roughness={0.28}
            />
          </mesh>
          {/* Long horizontal smoked-walnut architectural console slab */}
          <mesh position={[0, h - 0.065, 0]} receiveShadow>
            <boxGeometry args={[w, 0.11, d]} />
            <meshStandardMaterial
              color={walnutColor}
              map={woodMaps.map}
              normalMap={woodMaps.normalMap}
              roughness={0.6}
              metalness={0.04}
              envMapIntensity={0.32}
            />
          </mesh>
          {/* Top anodized aluminum acoustic bridge */}
          <mesh position={[0, h - 0.006, 0]} receiveShadow>
            <boxGeometry args={[w * 0.94, 0.012, d * 0.86]} />
            <meshStandardMaterial
              color="#20232a"
              normalMap={brushedNormal}
              metalness={0.84}
              roughness={0.28}
            />
          </mesh>
        </group>
      )}

      {/* 6. TERRA SUB — Low Seismic Cast-Concrete & Brass Mass Block */}
      {archetype === 'seismic-block' && (
        <group>
          {/* Dense chamfered warm architectural concrete mass */}
          <mesh geometry={bodyGeo} position={[0, (h - 0.06) * 0.5, 0]} receiveShadow>
            <meshStandardMaterial
              color={concreteColor}
              map={stoneMaps.map}
              normalMap={stoneMaps.normalMap}
              roughness={0.86}
              metalness={0.05}
              envMapIntensity={0.24}
            />
          </mesh>
          {/* 4 Machined brass Sorbothane decoupling pucks */}
          {[
            [-w * 0.34, -d * 0.34],
            [w * 0.34, -d * 0.34],
            [-w * 0.34, d * 0.34],
            [w * 0.34, d * 0.34],
          ].map(([px, pz], idx) => (
            <mesh key={idx} position={[px, h - 0.048, pz]}>
              <cylinderGeometry args={[0.065, 0.072, 0.032, 24]} />
              <meshStandardMaterial color={bronzeColor} metalness={0.92} roughness={0.22} />
            </mesh>
          ))}
          {/* Heavy damped dark slate isolation plate */}
          <mesh geometry={topGeo} position={[0, h - 0.022, 0]} receiveShadow>
            <meshStandardMaterial color="#181a1f" roughness={0.68} metalness={0.24} />
          </mesh>
        </group>
      )}

      {/* 7. REFERENCE DUO — Dual-Span Smoked Timber & Brushed Steel Listening Table */}
      {archetype === 'stereo-table' && (
        <group>
          {/* Grounded stone base runner */}
          <mesh position={[0, 0.035, 0]} receiveShadow>
            <boxGeometry args={[w * 0.92, 0.07, d * 0.88]} />
            <meshStandardMaterial
              color={stoneColor}
              map={stoneMaps.map}
              normalMap={stoneMaps.normalMap}
              roughness={0.8}
              metalness={0.08}
            />
          </mesh>
          {/* Twin architectural brushed steel acoustic columns */}
          {[-w * 0.3, w * 0.3].map((cx, idx) => (
            <mesh key={idx} position={[cx, 0.07 + (h - 0.16) * 0.5, 0]} receiveShadow>
              <boxGeometry args={[0.14, h - 0.16, d * 0.56]} />
              <meshStandardMaterial
                color={titaniumColor}
                normalMap={brushedNormal}
                metalness={0.88}
                roughness={0.26}
              />
            </mesh>
          ))}
          {/* Smoked walnut stereo bridge */}
          <mesh position={[0, h - 0.055, 0]} receiveShadow>
            <boxGeometry args={[w, 0.08, d]} />
            <meshStandardMaterial
              color={walnutColor}
              map={woodMaps.map}
              normalMap={woodMaps.normalMap}
              roughness={0.6}
              metalness={0.04}
            />
          </mesh>
          {/* Dedicated Left & Right isolation pads */}
          {[-0.41, 0.41].map((ix, idx) => (
            <mesh key={idx} position={[ix, h - 0.008, 0]} receiveShadow>
              <boxGeometry args={[0.68, 0.016, d * 0.82]} />
              <meshStandardMaterial color="#1d2026" metalness={0.82} roughness={0.28} />
            </mesh>
          ))}
        </group>
      )}

      {/* 8. ISO-DOCK & STRAP — Smoked-Glass Collar & Honed Limestone Vitrine Table */}
      {archetype === 'vitrine-pedestal' && (
        <group>
          {/* Honed limestone plinth base */}
          <mesh position={[0, (h - 0.22) * 0.5, 0]} receiveShadow>
            <boxGeometry args={[w * 0.84, h - 0.22, d * 0.84]} />
            <meshStandardMaterial
              color={concreteColor}
              map={stoneMaps.map}
              normalMap={stoneMaps.normalMap}
              roughness={0.78}
              metalness={0.06}
            />
          </mesh>
          {/* Satin bronze reveal */}
          <mesh position={[0, h - 0.21, 0]}>
            <boxGeometry args={[w * 0.86, 0.02, d * 0.86]} />
            <meshStandardMaterial color={bronzeColor} metalness={0.92} roughness={0.22} />
          </mesh>
          {/* Architectural smoked-glass vitrine light-well collar */}
          <mesh position={[0, h - 0.115, 0]}>
            <boxGeometry args={[w * 0.82, 0.17, d * 0.82]} />
            <meshStandardMaterial
              color="#1b222c"
              metalness={0.35}
              roughness={0.14}
              transparent
              opacity={0.58}
            />
          </mesh>
          {/* Top anodized display deck */}
          <mesh geometry={topGeo} position={[0, h - 0.02, 0]} receiveShadow>
            <meshStandardMaterial
              color="#22262e"
              normalMap={brushedNormal}
              metalness={0.84}
              roughness={0.26}
            />
          </mesh>
        </group>
      )}

      {/* Subtle Satin Hairline Accent Bar on Active / Hovered Stand (Zero Cartoon Glow) */}
      <mesh position={[0, h + 0.002, d * 0.44]}>
        <boxGeometry args={[w * 0.42, 0.005, 0.012]} />
        <meshStandardMaterial
          color={isActive || isHovered ? accentColor : bronzeColor}
          metalness={0.92}
          roughness={0.2}
          emissive={accentColor}
          emissiveIntensity={isHovered ? 0.22 : isActive ? 0.12 : 0}
        />
      </mesh>

      {/* Product Contact Shadow Grounding on Stand Surface */}
      <BlobShadow
        position={[0, h + 0.006, 0]}
        size={Math.min(w, d) * 1.15}
        opacity={isDimmed ? 0.32 : 0.68}
      />

      {/* Low-Profile Architectural Exhibition Plaque */}
      {showPlaque && (
        <group position={[0, plaqueY, plaqueZ]} rotation={[-0.14, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.92, 0.2, 0.014]} />
            <meshStandardMaterial
              color="#15171c"
              metalness={0.78}
              roughness={0.34}
            />
          </mesh>
          <WorldText
            position={[0, 0.032, 0.012]}
            fontSize={0.05}
            letterSpacing={0.08}
            color={isActive || isHovered ? PALETTE.bone : '#a9a49b'}
            opacity={isActive || isHovered ? 0.96 : 0.72}
          >
            {productName.replace('ALPHA ', '').toUpperCase()}
          </WorldText>
          <WorldText
            position={[0, -0.04, 0.012]}
            fontSize={0.04}
            letterSpacing={0.12}
            color={isHovered ? accentColor : '#8e8a82'}
            opacity={isActive || isHovered ? 0.92 : 0.6}
          >
            {isHovered
              ? isActive
                ? `INSPECT 360° · $${price.toLocaleString()}`
                : `SELECT · $${price.toLocaleString()}`
              : `$${price.toLocaleString()}`}
          </WorldText>
        </group>
      )}
    </group>
  );
};
