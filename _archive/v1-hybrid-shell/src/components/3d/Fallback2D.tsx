import React from 'react';
import { MaterialFinish } from '../../types';

interface Fallback2DProps {
  finish: MaterialFinish;
  explosionProgress?: number;
}

export const Fallback2D: React.FC<Fallback2DProps> = ({
  finish = 'carbon',
  explosionProgress = 0,
}) => {
  const accentColor =
    finish === 'carbon' || finish === 'vermilion'
      ? '#ff4d1c'
      : finish === 'titanium'
      ? '#d4a359'
      : finish === 'olive'
      ? '#e07a3c'
      : '#fbbf24';

  return (
    <div
      className="relative flex h-full w-full items-center justify-center p-8 select-none"
      role="region"
      aria-label="2D Interactive Schematic of ALPHA 01 Transducer"
    >
      <div className="relative max-w-lg w-full aspect-square flex flex-col items-center justify-center">
        {/* Technical Grid Overlay */}
        <div
          className="absolute inset-0 border border-white/10 rounded-2xl bg-white/[0.02]"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* 2D Isometric Blueprint Schematic */}
        <svg
          className="w-full h-full relative z-10 transition-transform duration-500 ease-out"
          viewBox="0 0 400 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Acoustic Wave Dispersions */}
          <circle
            cx="200"
            cy="200"
            r="160"
            stroke={accentColor}
            strokeWidth="1"
            strokeDasharray="4 8"
            className="animate-spin"
            style={{ animationDuration: '24s' }}
            opacity="0.3"
          />
          <circle
            cx="200"
            cy="200"
            r="130"
            stroke={accentColor}
            strokeWidth="1.5"
            strokeDasharray="6 6"
            className="animate-spin"
            style={{ animationDuration: '18s', animationDirection: 'reverse' }}
            opacity="0.5"
          />

          {/* Top Chassis Cap */}
          <g
            transform={`translate(0, ${-explosionProgress * 40})`}
            className="transition-transform duration-300"
          >
            <ellipse
              cx="200"
              cy="130"
              rx="75"
              ry="25"
              fill="#181a24"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <path
              d="M125 130 v20 c0 14 33 25 75 25 s75 -11 75 -25 v-20"
              fill="#121319"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <ellipse
              cx="200"
              cy="140"
              rx="68"
              ry="18"
              stroke={accentColor}
              strokeWidth="2"
            />
          </g>

          {/* Concentric Kinetic Gimbal Rings */}
          <g
            transform={`translate(0, ${explosionProgress * 15})`}
            className="transition-transform duration-300"
          >
            <ellipse
              cx="200"
              cy="200"
              rx="105"
              ry="35"
              stroke="#ffffff"
              strokeWidth="2"
              fill="none"
              strokeDasharray="12 4"
            />
            <ellipse
              cx="200"
              cy="200"
              rx="85"
              ry="28"
              stroke={accentColor}
              strokeWidth="2.5"
              fill="none"
            />
          </g>

          {/* Central Acoustic Core */}
          <circle
            cx="200"
            cy="200"
            r="42"
            fill="#1f2230"
            stroke={accentColor}
            strokeWidth="2"
          />
          <circle cx="200" cy="200" r="26" fill={accentColor} opacity="0.8" />
          <circle cx="200" cy="200" r="10" fill="#ffffff" />

          {/* Base Plate */}
          <g
            transform={`translate(0, ${explosionProgress * 45})`}
            className="transition-transform duration-300"
          >
            <ellipse
              cx="200"
              cy="260"
              rx="88"
              ry="28"
              fill="#141620"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <path
              d="M112 260 v25 c0 16 39 28 88 28 s88 -12 88 -28 v-25"
              fill="#0e1017"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <ellipse
              cx="200"
              cy="275"
              rx="78"
              ry="22"
              stroke={accentColor}
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          </g>

          {/* Technical Measurement Callouts */}
          <line
            x1="200"
            y1="50"
            x2="200"
            y2="100"
            stroke="rgba(255,255,255,0.4)"
            strokeDasharray="2 2"
          />
          <text
            x="200"
            y="42"
            fill="rgba(255,255,255,0.7)"
            fontSize="10"
            fontFamily="monospace"
            textAnchor="middle"
          >
            AXIS 01 // 360° DISPERSION
          </text>
        </svg>

        {/* Fallback Banner Badge */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between px-3 py-2 bg-[#12141c]/90 border border-white/10 rounded-lg text-xs font-mono text-white/70">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            2D VECTOR SCHEMATIC
          </span>
          <span className="text-white/40">CALIBRATION PASS</span>
        </div>
      </div>
    </div>
  );
};
