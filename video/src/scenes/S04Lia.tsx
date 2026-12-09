import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT} from '../components/Escena';
import {Frase} from '../components/Texto';
import {LiaCanvas, type Guion} from '../three/LiaCanvas';
import {MOMENTOS} from '../timeline';
import {aparecer, mezclar, resorte, suave} from '../motion';
import {ANILLO, C, F} from '../theme';

const M = MOMENTOS.lia;

const GUION: Guion = [
  {t: 0, estado: 'hablando'},
  {t: M.saludo, estado: 'saludo'},
  {t: M.escucha, estado: 'escuchando'},
  {t: M.pregunta, estado: 'hablando', habla: [M.pregunta + 4, M.razona - 6]},
  {t: M.razona, estado: 'pensando'},
];

const VERBOS: Array<{texto: string; t: number; color: string}> = [
  {texto: 'Escucha', t: M.escucha, color: ANILLO.escuchando},
  {texto: 'Pregunta', t: M.pregunta, color: C.naranja},
  {texto: 'Razona', t: M.razona, color: ANILLO.pensando},
];

export const S04Lia: React.FC = () => {
  const {t} = useT();
  const construccion = suave(t, M.construccion - 8, 62);
  const halo = resorte(t, M.halo, {damping: 20, stiffness: 110});

  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 70, top: 120}}>
        <LiaCanvas t={t} lado={960} guion={GUION} construccion={construccion} halo={halo} />
      </div>

      <div style={{position: 'absolute', left: 1080, top: 250}}>
        <Frase palabras={['Ella', 'es', 'la']} t={t} inicio={M.saludo + 2} base={2.5} tam={40} familia={F.sans} color={C.apagado} alinear="left" />
        <Frase
          palabras={['Dra.', {texto: 'Lia.', italica: true}]}
          t={t}
          inicio={M.saludo + 8}
          base={4}
          tam={150}
          peso={400}
          alinear="left"
          style={{marginTop: 4}}
        />

        <div style={{marginTop: 56, display: 'flex', flexDirection: 'column', gap: 6}}>
          {VERBOS.map((v, i) => {
            const entra = resorte(t, v.t, {damping: 24, stiffness: 150});
            const siguiente = VERBOS[i + 1];
            const atenua = siguiente ? suave(t, siguiente.t, 10) : 0;
            const punto = resorte(t, v.t + 6, {damping: 14, stiffness: 200});
            return (
              <div
                key={v.texto}
                style={{
                  fontFamily: F.serif,
                  fontSize: 92,
                  fontWeight: 300,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.05,
                  color: C.carbon,
                  opacity: aparecer(t, v.t, 6) * mezclar(1, 0.22, atenua),
                  transform: `translateX(${(1 - entra) * 60}px)`,
                  filter: `blur(${(1 - aparecer(t, v.t, 8)) * 6}px)`,
                }}
              >
                {v.texto}
                <span style={{display: 'inline-block', color: v.color, transform: `scale(${mezclar(0.2, 1, punto)})`, transformOrigin: '50% 80%'}}>.</span>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
