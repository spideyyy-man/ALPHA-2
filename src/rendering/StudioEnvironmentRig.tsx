import React from 'react';
import { Environment, Lightformer } from '@react-three/drei';

export type EnvironmentPreset = 'studio' | 'room' | 'rotunda';

interface StudioEnvironmentRigProps {
  preset: EnvironmentPreset;
  intensity?: number;
}

/**
 * Procedural Studio IBL Photobooth (zero 1.58 MB .hdr network download, 1-frame GPU bake).
 * Uses real studio softbox Lightformers paired with explicit dark negative-fill flags
 * so brushed titanium, anodized aluminum, and lacquer cabinets catch crisp dark/light
 * specular gradients instead of flat uniform wash.
 */
export const StudioEnvironmentRig: React.FC<StudioEnvironmentRigProps> = ({
  preset,
  intensity = 1.05,
}) => {
  if (preset === 'room') {
    return (
      <Environment resolution={256} frames={1} environmentIntensity={intensity}>
        {/* Overhead gallery skylight silk */}
        <Lightformer
          form="rect"
          intensity={1.75}
          color="#F5F3EE"
          position={[0, 7.5, -0.5]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[7.5, 4.5, 1]}
        />
        {/* West architectural window daylight bank (warm neutral 4600K) */}
        <Lightformer
          form="rect"
          intensity={3.1}
          color="#FFF3DF"
          position={[-7.5, 2.2, 0.8]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[5.2, 3.6, 1]}
        />
        {/* Subtle cool architectural sky counter-fill from East */}
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#CFE2F7"
          position={[7.5, 2.4, -0.4]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4.5, 2.8, 1]}
        />
        {/* Subtle warm floor-lamp practical bounce behind left corner */}
        <Lightformer
          form="circle"
          intensity={2.4}
          color="#FFD8A6"
          position={[-5.2, 1.4, -4.5]}
          rotation={[0, 0.7, 0]}
          scale={1.8}
        />
        {/* Dark architectural negative-fill flags to carve contrast on glossy/metallic hardware */}
        <Lightformer
          form="rect"
          intensity={0.08}
          color="#05070B"
          position={[0, 1.4, 7.2]}
          rotation={[0, Math.PI, 0]}
          scale={[10, 4.2, 1]}
        />
        {/* Warm limestone floor bounce */}
        <Lightformer
          form="rect"
          intensity={0.42}
          color="#524B42"
          position={[0, -4.5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[12, 12, 1]}
        />
      </Environment>
    );
  }

  if (preset === 'rotunda') {
    return (
      <Environment resolution={256} frames={1} environmentIntensity={intensity}>
        {/* Circular oculus ring softbox overhead */}
        <Lightformer
          form="ring"
          intensity={2.4}
          color="#F4F6FA"
          position={[0, 9.0, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={7.2}
        />
        {/* Sculptural vertical gallery strip keys around perimeter */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#FAF6EF"
          position={[-6.8, 3.2, 5.2]}
          rotation={[0, 2.2, 0]}
          scale={[2.6, 6.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.55}
          color="#D6E6FF"
          position={[7.2, 3.0, 3.8]}
          rotation={[0, -2.1, 0]}
          scale={[2.2, 5.6, 1]}
        />
        {/* Subtle rear architectural horizon rim */}
        <Lightformer
          form="rect"
          intensity={1.35}
          color="#C2DEFF"
          position={[0, 2.6, -8.5]}
          rotation={[0, 0, 0]}
          scale={[8.0, 1.4, 1]}
        />
        {/* Negative-fill vertical blades between softboxes for museum metal contrast */}
        <Lightformer
          form="rect"
          intensity={0.05}
          color="#040508"
          position={[0, 2.2, 8.2]}
          rotation={[0, Math.PI, 0]}
          scale={[6.0, 5.0, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.32}
          color="#2B313F"
          position={[0, -5.0, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[14, 14, 1]}
        />
      </Environment>
    );
  }

  // 'studio' preset: Apple Pro / Bang & Olufsen industrial hardware photobooth
  return (
    <Environment resolution={256} frames={1} environmentIntensity={intensity}>
      {/* Long overhead linear softbox strip — creates crisp razor specular streak along chamfered aluminum roofs */}
      <Lightformer
        form="rect"
        intensity={3.6}
        color="#FFFFFF"
        position={[0.3, 5.2, 0.9]}
        rotation={[Math.PI / 2 + 0.16, 0, 0.16]}
        scale={[7.6, 1.55, 1]}
      />
      {/* Warm 4300K architectural key softbox left-front */}
      <Lightformer
        form="rect"
        intensity={3.2}
        color="#FFF4E6"
        position={[-5.2, 2.2, 3.8]}
        rotation={[0, 1.02, 0]}
        scale={[3.8, 4.2, 1]}
      />
      {/* Cool architectural silver rim strip right-rear — cleanly carves dark Obsidian & Graphite silhouettes */}
      <Lightformer
        form="rect"
        intensity={2.9}
        color="#E2ECFF"
        position={[5.0, 2.4, -3.2]}
        rotation={[0, -2.15, 0]}
        scale={[2.6, 4.8, 1]}
      />
      {/* Secondary left-rear grazing kicker so left chamfers & louvers catch clean silver contour lines */}
      <Lightformer
        form="rect"
        intensity={1.9}
        color="#E8F0FF"
        position={[-4.6, 2.2, -3.8]}
        rotation={[0, 2.35, 0]}
        scale={[2.2, 4.0, 1]}
      />
      {/* Warm champagne bounce fill right-front for knurled dials, phase plugs & brass collars */}
      <Lightformer
        form="rect"
        intensity={1.45}
        color="#FFEAD2"
        position={[3.9, 0.85, 4.2]}
        rotation={[0, -0.72, 0]}
        scale={[3.2, 1.4, 1]}
      />
      {/* Crisp black negative-fill flags on flank to preserve sculptural metallic contrast */}
      <Lightformer
        form="rect"
        intensity={0.04}
        color="#030407"
        position={[5.8, 1.2, 0.6]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[3.2, 4.2, 1]}
      />
      {/* Subtle dark architectural floor bounce */}
      <Lightformer
        form="rect"
        intensity={0.42}
        color="#2E3340"
        position={[0, -4.0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[10, 10, 1]}
      />
    </Environment>
  );
};
