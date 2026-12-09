import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT} from '../components/Escena';
import {Frase} from '../components/Texto';
import {Cruz} from '../components/Cruz';
import {LiaCanvas, type Guion} from '../three/LiaCanvas';
import {MOMENTOS} from '../timeline';
import {aparecer, escalon, mezclar, resorte} from '../motion';
import {C, F} from '../theme';

const M = MOMENTOS.cierre;

const GUION: Guion = [
  {t: -30, estado: 'hablando'},
  {t: M.lia + 6, estado: 'despedida'},
];

export const S09Cierre: React.FC = () => {
  const {t} = useT();
  const halo = resorte(t, M.lia, {damping: 20, stiffness: 100});
  const letras = 'MediLog'.split('');
  const cruz = resorte(t, M.marca - 6, {damping: 16, stiffness: 160});

  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 60, top: 220}}>
        <LiaCanvas t={t} lado={860} guion={GUION} halo={halo} />
      </div>

      <div style={{position: 'absolute', left: 1000, top: 330}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
          <Cruz
            tam={128}
            style={{
              transform: `scale(${mezclar(0.2, 1, cruz)}) rotate(${mezclar(-90, 0, cruz)}deg)`,
              opacity: aparecer(t, M.marca - 6, 5),
            }}
          />
          <div style={{fontFamily: F.serif, fontWeight: 500, fontSize: 150, letterSpacing: '-0.035em', lineHeight: 1, display: 'flex'}}>
            {letras.map((l, i) => {
              const t0 = M.marca + escalon(i, 2.2);
              const y = 1 - resorte(t, t0, {damping: 22, stiffness: 150});
              const op = aparecer(t, t0, 6);
              return (
                <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: 20, marginBottom: -20}}>
                  <span style={{display: 'inline-block', transform: `translateY(${y * 100}%)`, opacity: op, color: i >= 4 ? C.siena : C.carbon}}>
                    {l}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        <div style={{marginTop: 40, width: 780}}>
          <Frase
            palabras={['Orientación', 'médica', 'que', 'explica', 'su', {texto: 'razonamiento.', italica: true}]}
            t={t}
            inicio={M.lema}
            base={2.6}
            tam={52}
            peso={300}
            color={C.carbon}
            alinear="left"
            interlineado={1.18}
          />
        </div>

        <div style={{marginTop: 56, fontFamily: F.sans, fontSize: 28, lineHeight: 1.6, color: C.apagado}}>
          {[
            'Proyecto final · Paradigmas de Programación · 2026',
            <>
              Hecho en <span style={{color: C.siena}}>SWI-Prolog</span>
            </>,
          ].map((linea, i) => (
            <div
              key={i}
              style={{
                opacity: aparecer(t, M.creditos + i * 6, 8),
                transform: `translateY(${(1 - resorte(t, M.creditos + i * 6)) * 18}px)`,
              }}
            >
              {linea}
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1000,
          textAlign: 'center',
          fontFamily: F.sans,
          fontSize: 23,
          color: C.apagado,
          opacity: aparecer(t, M.aviso, 10),
        }}
      >
        MediLog orienta, no diagnostica. En una emergencia, llama al 123.
      </div>
    </AbsoluteFill>
  );
};
