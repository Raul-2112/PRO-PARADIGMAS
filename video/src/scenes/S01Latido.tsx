import React from 'react';
import {AbsoluteFill, interpolate, Easing} from 'remotion';
import {useT} from '../components/Escena';
import {Frase} from '../components/Texto';
import {MOMENTOS} from '../timeline';
import {aparecer, clamp, mezclar, suave} from '../motion';
import {C} from '../theme';

const M = MOMENTOS.latido;

// Golpe de latido: sube rápido y cae exponencialmente.
const golpe = (t: number, b: number) => (t < b ? 0 : Math.exp(-(t - b) / 5));

// Electrocardiograma: suma de gaussianas (P, Q, R, S, T) por cada latido.
const g = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));
const ecg = (x: number, picos: number[]) =>
  picos.reduce(
    (y, c) =>
      y + 12 * g(x, c - 62, 16) * -1 + 14 * g(x, c - 14, 5) - 150 * g(x, c, 6) + 46 * g(x, c + 13, 6) - 26 * g(x, c + 72, 22),
    0,
  );

const X0 = 160;
const X1 = 1760;
const Y = 560;

export const S01Latido: React.FC = () => {
  const {t} = useT();

  // Pluma del trazo: avanza lineal para que los picos caigan con los latidos.
  const tTrazo = M.trazo;
  const durTrazo = 36;
  const avance = clamp((t - tTrazo) / durTrazo);
  const pluma = X0 + avance * (X1 - X0);
  const xEn = (tb: number) => X0 + ((tb - tTrazo) / durTrazo) * (X1 - X0);
  const picos = [xEn(M.latidos[2]), xEn(M.latidos[3])];

  // Después del trazo: la línea se aplana y se recoge en una marca corta.
  const aplanar = suave(t, M.frase - 6, 12);
  const recoger = suave(t, M.frase - 2, 18);
  const amp = 1 - aplanar;
  const xFin = Math.min(pluma, X1);
  const yMarca = 690;

  const puntos: string[] = [];
  if (t >= tTrazo) {
    for (let x = X0; x <= xFin; x += 3) {
      const xMarca = 960 - 70 + ((x - X0) / Math.max(1, xFin - X0)) * 140;
      const px = mezclar(x, xMarca, recoger);
      const py = mezclar(Y + ecg(x, picos) * amp, yMarca, recoger);
      puntos.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
  }

  // El voxel late en el centro y luego se convierte en la pluma.
  const latido = M.latidos.reduce((s, b) => s + golpe(t, b) * (b < tTrazo ? 0.55 : 0.35), 0);
  const vaHacia = suave(t, tTrazo - 8, 10);
  const vx = t < tTrazo ? mezclar(960, X0, vaHacia) : mezclar(xFin, 960 + 70, recoger);
  const vy = t < tTrazo ? Y : mezclar(Y + ecg(xFin, picos) * amp, yMarca, recoger);
  const lado = mezclar(34, 14, vaHacia) * (1 + latido);
  const brillo = 30 + latido * 80;
  const opVoxel = aparecer(t, 0, 6) * (1 - suave(t, M.frase + 30, 14));

  const yFrase = interpolate(t, [M.frase + 8, M.frase + 40], [20, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });

  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs>
          <filter id="resplandor" filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {puntos.length > 1 ? (
          <polyline
            points={puntos.join(' ')}
            fill="none"
            stroke={C.naranja}
            strokeWidth={4}
            strokeLinejoin="round"
            strokeLinecap="round"
            filter="url(#resplandor)"
          />
        ) : null}
      </svg>

      <div
        style={{
          position: 'absolute',
          left: vx - lado / 2,
          top: vy - lado / 2,
          width: lado,
          height: lado,
          borderRadius: lado * 0.22,
          background: C.naranja,
          opacity: opVoxel,
          boxShadow: `0 0 ${brillo}px ${brillo / 3}px rgba(255,111,30,${0.25 + latido * 0.4})`,
        }}
      />

      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', transform: `translateY(${yFrase - 70}px)`}}>
        <Frase
          palabras={['Me', 'duele', 'la', {texto: 'cabeza.', italica: true}]}
          t={t}
          inicio={M.frase + 8}
          base={4}
          tam={136}
          peso={300}
          color={C.crema}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
