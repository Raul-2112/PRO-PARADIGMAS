import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT} from '../components/Escena';
import {Cruz} from '../components/Cruz';
import {MOMENTOS} from '../timeline';
import {aparecer, suave} from '../motion';

const M = MOMENTOS.remate;

const golpe = (t: number, b: number) => (t < b ? 0 : Math.exp(-(t - b) / 6));

export const S10Remate: React.FC = () => {
  const {t} = useT();
  const latido = golpe(t, M.latidos[0]) * 0.22 + golpe(t, M.latidos[1]) * 0.14;
  const op = aparecer(t, 2, 6) * (1 - suave(t, 38, 16));
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div
        style={{
          opacity: op,
          transform: `scale(${1 + latido})`,
          filter: `drop-shadow(0 0 ${20 + latido * 140}px rgba(255,111,30,${0.35 + latido}))`,
        }}
      >
        <Cruz tam={110} />
      </div>
    </AbsoluteFill>
  );
};
