import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Sequence, spring, useCurrentFrame} from 'remotion';
import {ANCHO, ALTO, FPS, type Escena as DatosEscena, type Transicion} from '../timeline';
import {aparecer, clamp, mezclar} from '../motion';
import {Vineta} from './Atmosfera';

// Cada escena corre su propio reloj PRE frames antes de verse, para no
// llegar nunca vacía. `t` vale 0 en el frame en que la escena queda visible.
const PRE = 14;
// Media ventana de las transiciones que se solapan (deslizar y subir).
const MEDIA = 9;
// Duración de la salida "asentar": el contenido se encoge y se desvanece.
const ASENTAR = 12;

type Ctx = {t: number; dur: number};
const RelojEscena = createContext<Ctx>({t: 0, dur: 1});

/** Frame de la escena: 0 cuando aparece, negativo durante el pre-roll. */
export const useT = () => useContext(RelojEscena);

const solapa = (x: Transicion) => x === 'deslizar' || x === 'subir';

// Progreso de una transición solapada alrededor del borde B (t = 0 en B).
const progresoCarrusel = (tDesdeBorde: number) =>
  spring({
    frame: tDesdeBorde + MEDIA,
    fps: FPS,
    config: {damping: 200, stiffness: 90, mass: 0.9},
    durationInFrames: MEDIA * 2 + 6,
  });

export const Escena: React.FC<{
  datos: DatosEscena;
  fondo: string;
  deriva?: number;
  vineta?: number;
  children: React.ReactNode;
}> = ({datos, fondo, deriva = 0.035, vineta = 0.05, children}) => {
  const antes = PRE + (solapa(datos.entrada) ? MEDIA : 0);
  const despues = solapa(datos.salida) ? MEDIA + 2 : 0;
  const dur = datos.fin - datos.inicio;
  return (
    <Sequence
      from={datos.inicio - antes}
      durationInFrames={dur + antes + despues}
      name={datos.id}
    >
      <Contenido datos={datos} fondo={fondo} antes={antes} dur={dur} deriva={deriva} vineta={vineta}>
        {children}
      </Contenido>
    </Sequence>
  );
};

const Contenido: React.FC<{
  datos: DatosEscena;
  fondo: string;
  antes: number;
  dur: number;
  deriva: number;
  vineta: number;
  children: React.ReactNode;
}> = ({datos, fondo, antes, dur, deriva, vineta, children}) => {
  const frame = useCurrentFrame();
  const t = frame - antes;

  // ---------------------------------------------------------- visibilidad
  let visibleFondo = true;
  let visibleContenido = true;
  if (datos.entrada === 'corte' || datos.entrada === 'asentar') {
    visibleFondo = t >= 0;
    // "asentar": un frame vacío (solo fondo) para esconder el cambio de color.
    visibleContenido = datos.entrada === 'corte' ? t >= 0 : t >= 1;
  } else {
    visibleFondo = visibleContenido = t >= -MEDIA;
  }

  // ---------------------------------------------------------- transformación
  let dx = 0;
  let dy = 0;
  let escala = 1;
  let opacidad = 1;

  if (solapa(datos.entrada) && t < MEDIA + 8) {
    const p = progresoCarrusel(t);
    if (datos.entrada === 'deslizar') dx = (1 - p) * ANCHO;
    else dy = (1 - p) * ALTO;
  }
  if (solapa(datos.salida) && t > dur - MEDIA - 2) {
    const p = progresoCarrusel(t - dur);
    if (datos.salida === 'deslizar') dx = -p * ANCHO;
    else dy = -p * ALTO;
  }

  if (datos.entrada === 'asentar') {
    const k = aparecer(t, 1, 14);
    escala *= mezclar(1.045, 1, clamp(spring({frame: t - 1, fps: FPS, config: {damping: 30, stiffness: 110}})));
    opacidad *= k;
  }
  if (datos.salida === 'asentar') {
    const k = aparecer(t, dur - ASENTAR, ASENTAR);
    escala *= mezclar(1, 0.94, k);
    opacidad *= 1 - k;
  }

  // Píxeles enteros y 2 px de solape en la escena que entra: sin esto, el
  // antialiasing de los dos bordes deja ver una costura oscura.
  if (dx !== 0) dx = Math.round(dx) - (solapa(datos.entrada) && dx > 0 ? 2 : 0);
  if (dy !== 0) dy = Math.round(dy) - (solapa(datos.entrada) && dy > 0 ? 2 : 0);

  // Deriva lenta de cámara durante toda la escena.
  const camara = 1 + deriva * clamp(t / dur);

  return (
    <RelojEscena.Provider value={{t, dur}}>
      <AbsoluteFill
        style={{
          transform: `translate(${dx}px, ${dy}px)`,
          visibility: visibleFondo ? 'visible' : 'hidden',
        }}
      >
        <AbsoluteFill style={{backgroundColor: fondo}} />
        <AbsoluteFill
          style={{
            opacity: visibleContenido ? opacidad : 0,
            transform: `scale(${escala * camara})`,
          }}
        >
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
      {/* La viñeta no se desliza con la escena: así no deja una costura oscura. */}
      {visibleFondo ? <Vineta fuerza={vineta} /> : null}
    </RelojEscena.Provider>
  );
};
