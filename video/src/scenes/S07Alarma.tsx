import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT} from '../components/Escena';
import {Frase, Tecleo} from '../components/Texto';
import {LiaCanvas, type Guion} from '../three/LiaCanvas';
import traza from '../data/traza.json';
import {MOMENTOS} from '../timeline';
import {aparecer, mezclar, mezclarColor, resorte, suave} from '../motion';
import {C, F} from '../theme';

const M = MOMENTOS.alarma;
const ALARMA = traza.alarma as {sintomas: string[]; mensaje: string; id: string; triage: string};

const GUION: Guion = [
  {t: 0, estado: 'preocupada'},
  {t: M.disparo, estado: 'emergencia'},
];

const NIVELES = ['Autocuidado', 'Cita prioritaria', 'Urgente', 'Emergencia'];

export const S07Alarma: React.FC = () => {
  const {t} = useT();
  const disparo = suave(t, M.disparo, 8);
  // Pulso rojo de fondo después del disparo de la alarma.
  const pulso = t >= M.disparo ? (0.55 + 0.45 * Math.cos(((t - M.disparo) / 30) * Math.PI * 2 * 0.9)) * disparo : 0;

  // El marcador recorre los 4 niveles y se detiene en emergencia.
  const pasos = NIVELES.map((_, i) => resorte(t, M.escala + i * 8, {damping: 22, stiffness: 160}));
  const posicion = pasos.reduce((a, p) => a + p, 0) - 1;
  const X0 = 140;
  const ESP = 300;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 80% at 72% 50%, rgba(180,35,24,${0.32 * pulso}) 0%, rgba(180,35,24,0) 70%)`,
        }}
      />

      <div style={{position: 'absolute', right: 40, top: 200}}>
        <LiaCanvas t={t} lado={640} guion={GUION} halo={1} />
      </div>

      <div style={{position: 'absolute', left: 140, top: 150}}>
        <Frase
          palabras={['Si', 'algo', 'es', {texto: 'grave,', italica: true}, 'no', 'espera.']}
          t={t}
          inicio={M.frase}
          base={3}
          tam={116}
          peso={300}
          color={C.crema}
          alinear="left"
          ancho={1000}
        />
      </div>

      {/* Hechos que disparan la alarma meningitis_sospecha */}
      <div style={{position: 'absolute', left: 140, top: 452, display: 'flex', alignItems: 'center', gap: 22, fontFamily: F.mono, fontSize: 42}}>
        {ALARMA.sintomas.map((s, i) => {
          const t0 = M.hechos[i];
          const rojo = s === 'rigidez_nuca' || disparo > 0 ? disparo : 0;
          return (
            <React.Fragment key={s}>
              {i > 0 ? <span style={{color: C.apagado, opacity: aparecer(t, t0 - 2, 6)}}>+</span> : null}
              <span
                style={{
                  color: mezclarColor(C.crema, C.emergenciaVivo, rojo),
                  opacity: aparecer(t, t0, 6),
                  transform: `translateY(${(1 - resorte(t, t0, {damping: 24, stiffness: 160})) * 24}px)`,
                  display: 'inline-block',
                }}
              >
                <Tecleo texto={s} t={t} inicio={t0} velocidad={1.6} cursor={false} />
              </span>
            </React.Fragment>
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 522,
          height: 3,
          width: 780 * suave(t, M.disparo, 12),
          background: C.emergenciaVivo,
          boxShadow: `0 0 18px rgba(229,72,58,0.8)`,
        }}
      />

      {/* Escala de triage de 4 niveles (backend/motor/triage.pl) */}
      <div style={{position: 'absolute', left: 0, top: 640, width: 1300, height: 120, opacity: aparecer(t, M.escala - 4, 8)}}>
        <div style={{position: 'absolute', left: X0, top: 18, width: ESP * 3, height: 2, background: C.lineaClara}} />
        <div
          style={{
            position: 'absolute',
            left: X0,
            top: 17,
            width: Math.max(0, ESP * posicion),
            height: 4,
            background: `linear-gradient(90deg, ${C.niebla}, ${C.emergenciaVivo})`,
          }}
        />
        {NIVELES.map((n, i) => {
          const activo = i === 3 ? suave(t, M.emergencia, 8) : 0;
          const pasado = posicion >= i - 0.05 ? 1 : 0.35;
          return (
            <div key={n} style={{position: 'absolute', left: X0 + ESP * i, top: 0}}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  marginLeft: -19,
                  borderRadius: 19,
                  background: i === 3 ? mezclarColor('#2a2a2a', C.emergenciaVivo, activo) : posicion >= i ? C.niebla : '#2a2a2a',
                  border: `2px solid ${i === 3 ? C.emergenciaVivo : C.apagado}`,
                  transform: `scale(${1 + activo * 0.35 + (i === 3 ? pulso * 0.12 : 0)})`,
                  boxShadow: i === 3 ? `0 0 ${30 * activo}px rgba(229,72,58,${0.8 * activo})` : 'none',
                }}
              />
              <div
                style={{
                  marginTop: 22,
                  marginLeft: i === 0 ? -19 : -120,
                  width: 240,
                  textAlign: i === 0 ? 'left' : 'center',
                  fontFamily: F.sans,
                  fontSize: i === 3 ? mezclar(28, 36, activo) : 28,
                  fontWeight: i === 3 ? 600 : 400,
                  color: i === 3 ? mezclarColor(C.niebla, C.emergenciaVivo, activo) : C.niebla,
                  opacity: pasado,
                }}
              >
                {n}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mensaje real de la alarma, tal como lo devuelve el motor */}
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 830,
          width: 1060,
          fontFamily: F.serif,
          fontStyle: 'italic',
          fontWeight: 300,
          fontSize: 46,
          lineHeight: 1.25,
          color: C.crema,
          opacity: aparecer(t, M.emergencia + 4, 6),
        }}
      >
        <Tecleo
          texto={`“${ALARMA.mensaje}”`}
          t={t}
          inicio={M.emergencia + 4}
          velocidad={2.4}
          style={{whiteSpace: 'pre-wrap'}}
          colorear={(s) => {
            const i = s.indexOf('123');
            if (i < 0) return s;
            return (
              <>
                {s.slice(0, i)}
                <span style={{color: C.emergenciaVivo, fontStyle: 'normal', fontWeight: 500}}>{s.slice(i, i + 3)}</span>
                {s.slice(i + 3)}
              </>
            );
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
