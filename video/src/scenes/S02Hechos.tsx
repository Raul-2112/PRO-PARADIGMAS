import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT} from '../components/Escena';
import {Tecleo} from '../components/Texto';
import traza from '../data/traza.json';
import {MOMENTOS} from '../timeline';
import {aparecer, escalon, mezclar, resorte, resorteLento} from '../motion';
import {C, F} from '../theme';

const M = MOMENTOS.hechos;

// Palabras de la frase real (traza.frase) que el motor convierte en hechos.
const CLAVE = new Set(['cabeza', 'fiebre', 'tres', 'días']);

// Hechos tal como quedan en memoria (backend/motor/sesion.pl):
// los dos síntomas que extrajo texto_a_sintomas/2 y la duración del paciente.
const HECHOS = [
  ...(traza.hechos as string[]).map((s) => `respuesta(Id, ${s}, si).`),
  `paciente(Id, duracion, ${(traza.paciente as {duracion: number}).duracion}).`,
];

// Resaltado de sintaxis mínimo: functor, variable, átomos y puntuación.
const colorear = (texto: string) => {
  const partes = texto.split(/(\(|\)|, |\.)/);
  let dentro = 0;
  return partes.map((p, i) => {
    if (p === '(') dentro++;
    if (p === '(' || p === ')' || p === ', ' || p === '.') {
      return (
        <span key={i} style={{color: C.niebla}}>
          {p}
        </span>
      );
    }
    if (dentro === 0) return <span key={i} style={{color: C.carbon}}>{p}</span>;
    if (p === 'Id') return <span key={i} style={{color: C.apagado, fontStyle: 'italic'}}>{p}</span>;
    if (p === 'si' || /^\d+$/.test(p)) return <span key={i} style={{color: C.carbon}}>{p}</span>;
    return <span key={i} style={{color: C.siena}}>{p}</span>;
  });
};

export const S02Hechos: React.FC = () => {
  const {t} = useT();
  const palabras = traza.frase.split(' ');

  // La frase sube, se encoge y deja solo las palabras clave.
  const subir = resorteLento(t, M.transformacion);
  const yFrase = mezclar(0, -250, subir);
  const escalaFrase = mezclar(1, 0.62, subir);

  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div
        style={{
          position: 'absolute',
          top: 330,
          width: 1560,
          left: 180,
          textAlign: 'center',
          fontFamily: F.serif,
          fontSize: 100,
          fontWeight: 300,
          lineHeight: 1.12,
          letterSpacing: '-0.02em',
          color: C.carbon,
          transform: `translateY(${yFrase}px) scale(${escalaFrase})`,
          transformOrigin: '50% 0%',
        }}
      >
        {palabras.map((p, i) => {
          const limpia = p.replace(/[.,]/g, '').toLowerCase();
          const clave = CLAVE.has(limpia);
          const t0 = M.palabras + escalon(i, 3.2);
          const y = 1 - resorte(t, t0, {damping: 24, stiffness: 140});
          const op = aparecer(t, t0, 7);
          const orden = [...CLAVE].indexOf(limpia);
          const marca = clave ? resorte(t, M.resaltado + Math.max(0, orden) * 5, {damping: 30, stiffness: 120}) : 0;
          const atenua = clave ? 1 : mezclar(1, 0.14, aparecer(t, M.transformacion + escalon(i, 0.8), 10));
          return (
            <span key={i} style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: '0 0 0.14em', marginBottom: '-0.14em'}}>
              <span
                style={{
                  display: 'inline-block',
                  transform: `translateY(${y * 105}%)`,
                  opacity: op * atenua,
                  filter: `blur(${(1 - op) * 6 + (1 - atenua) * 3}px)`,
                  color: clave ? (marca > 0.5 ? C.siena : C.carbon) : C.carbon,
                  backgroundImage: `linear-gradient(${C.naranja}, ${C.naranja})`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: '0 88%',
                  backgroundSize: `${marca * 100}% 6px`,
                  fontStyle: clave ? 'italic' : 'normal',
                }}
              >
                {p}
              </span>
              {i < palabras.length - 1 ? ' ' : null}
            </span>
          );
        })}
      </div>

      <div style={{position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: 940}}>
          {HECHOS.map((h, i) => {
            const t0 = M.transformacion + 8 + i * 12;
            const entra = resorte(t, t0, {damping: 26, stiffness: 150});
            return (
              <div
                key={h}
                style={{
                  fontFamily: F.mono,
                  fontSize: 50,
                  fontWeight: 400,
                  opacity: aparecer(t, t0, 6),
                  transform: `translateX(${(1 - entra) * 40}px)`,
                  display: 'flex',
                  gap: 28,
                }}
              >
                <span style={{color: C.niebla, width: 40, textAlign: 'right'}}>{i + 1}</span>
                <Tecleo texto={h} t={t} inicio={t0} velocidad={1.7} cursor={i === HECHOS.length - 1} colorear={colorear} />
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
