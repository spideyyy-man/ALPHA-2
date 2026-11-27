import React, { Suspense } from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { PALETTE } from '../../world/palette';

interface WorldTextProps {
  children: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  fontSize?: number;
  color?: string;
  anchorX?: 'left' | 'center' | 'right';
  anchorY?: 'top' | 'middle' | 'bottom';
  letterSpacing?: number;
  lineHeight?: number;
  maxWidth?: number;
  opacity?: number;
}

export const WorldText: React.FC<WorldTextProps> = ({
  children,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  fontSize = 1,
  color = PALETTE.bone,
  anchorX = 'center',
  anchorY = 'middle',
  letterSpacing = 0.04,
  lineHeight = 1.32,
  maxWidth,
  opacity = 1,
}) => {
  if (opacity <= 0.01) return null;
  return (
    <Suspense fallback={null}>
      <Text
        font="/fonts/archivo-800.woff"
        sdfGlyphSize={64}
        position={position}
        rotation={rotation}
        fontSize={fontSize}
        color={color}
        anchorX={anchorX}
        anchorY={anchorY}
        letterSpacing={letterSpacing}
        maxWidth={maxWidth}
        textAlign="center"
        lineHeight={lineHeight}
        material-fog={true}
        material-side={THREE.FrontSide}
        material-transparent={opacity < 1}
        material-opacity={opacity}
      >
        {children}
      </Text>
    </Suspense>
  );
};
