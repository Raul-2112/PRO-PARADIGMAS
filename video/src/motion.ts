import {Easing, interpolate, spring} from 'remotion';
import {FPS} from './timeline';

// Reglas de movimiento del video:
//  - la opacidad sube con una rampa corta (cuadrática);
//  - las transformaciones usan un spring unas tres veces más largo;
//  - los grupos se escalonan con pow(i, 0.8) * base más un jitter determinista,
//    para que nada llegue en fila india mecánica.

export const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));

/** Rampa de opacidad: 0 antes de `inicio`, 1 a los `dur` frames. */
export const aparecer = (t: number, inicio: number, dur = 8) =>
  interpolate(t, [inicio, inicio + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

export const desaparecer = (t: number, inicio: number, dur = 8) => 1 - aparecer(t, inicio, dur);

/** Transformación con resorte, sin rebote visible. 0 -> 1. */
export const resorte = (
  t: number,
  inicio: number,
  cfg: {damping?: number; stiffness?: number; mass?: number} = {},
) =>
  spring({
    frame: t - inicio,
    fps: FPS,
    config: {damping: cfg.damping ?? 26, stiffness: cfg.stiffness ?? 120, mass: cfg.mass ?? 1},
  });

/** Resorte suave y largo para movimientos de cámara o bloques grandes. */
export const resorteLento = (t: number, inicio: number) =>
  resorte(t, inicio, {damping: 30, stiffness: 60, mass: 1.2});

/** Curva exponencial de salida, para transformaciones con duración fija. */
export const expo = (t: number, inicio: number, dur: number) =>
  interpolate(t, [inicio, inicio + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.exp),
  });

export const suave = (t: number, inicio: number, dur: number) =>
  interpolate(t, [inicio, inicio + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

/** Generador pseudoaleatorio con semilla (mulberry32): mismo frame, mismo valor. */
export const azar = (semilla: number) => {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const hash = (i: number) => azar(i * 7919 + 17)();

/** Retraso del elemento i de un grupo, en frames. */
export const escalon = (i: number, base: number) =>
  Math.pow(i, 0.8) * base + Math.round(hash(i) * 2);

export const mezclar = (a: number, b: number, k: number) => a + (b - a) * k;

/** Interpola entre dos colores hex (#rrggbb). */
export const mezclarColor = (a: string, b: string, k: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ca = [(pa >> 16) & 255, (pa >> 8) & 255, pa & 255];
  const cb = [(pb >> 16) & 255, (pb >> 8) & 255, pb & 255];
  const c = ca.map((x, i) => Math.round(mezclar(x, cb[i], clamp(k))));
  return `#${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`;
};
