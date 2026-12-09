import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

// Grano de película y viñeta sobre todo el video. El grano cambia de semilla
// cada 2 frames: se siente vivo sin parpadear.
export const Grano: React.FC<{intensidad?: number}> = ({intensidad = 0.07}) => {
  const frame = useCurrentFrame();
  const semilla = Math.floor(frame / 2) % 97;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: intensidad}}>
      <svg width="100%" height="100%">
        <filter id="grano">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={semilla} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grano)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Vineta: React.FC<{fuerza?: number}> = ({fuerza = 0.16}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse 75% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,${fuerza}) 100%)`,
    }}
  />
);
