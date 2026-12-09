import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT} from '../components/Escena';
import {Frase} from '../components/Texto';
import {CruzCanvas} from '../three/CruzCanvas';
import {MOMENTOS} from '../timeline';
import {aparecer, escalon, mezclar, resorte, resorteLento} from '../motion';
import {C, F} from '../theme';

const M = MOMENTOS.titulo;

export const S03Titulo: React.FC = () => {
  const {t} = useT();

  // La cruz gira mientras se arma y se asienta de frente.
  const asienta = resorteLento(t, -6);
  const giroY = mezclar(-1.1, 0, asienta) + Math.sin(t / 40) * 0.05 * asienta;
  const giroX = mezclar(0.5, 0, asienta) + Math.sin(t / 55) * 0.03;

  // Cuando llega la marca, la cruz se hace a un lado y se achica.
  const lado = resorte(t, M.marca - 4, {damping: 28, stiffness: 90});
  const dx = mezclar(0, -400, lado);
  const escala = mezclar(1, 0.6, lado);

  const letras = 'MediLog'.split('');

  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${dx}px)`}}>
        <CruzCanvas t={t} ancho={1920} alto={1080} inicio={M.vuelo - 14} giroY={giroY} giroX={giroX} escala={escala} />
      </div>

      <div style={{position: 'absolute', left: 960 - 400 + 175, top: 392}}>
        <div style={{fontFamily: F.serif, fontWeight: 500, fontSize: 200, letterSpacing: '-0.035em', lineHeight: 1, color: C.carbon, display: 'flex'}}>
          {letras.map((l, i) => {
            const t0 = M.marca + escalon(i, 2.4);
            const y = 1 - resorte(t, t0, {damping: 22, stiffness: 150});
            const op = aparecer(t, t0, 6);
            return (
              <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: 24, marginBottom: -24}}>
                <span
                  style={{
                    display: 'inline-block',
                    transform: `translateY(${y * 100}%) rotate(${y * 6}deg)`,
                    opacity: op,
                    filter: `blur(${(1 - op) * 8}px)`,
                    color: i >= 4 ? C.siena : C.carbon,
                  }}
                >
                  {l}
                </span>
              </span>
            );
          })}
        </div>
        <div style={{marginTop: 26, marginLeft: 10}}>
          <Frase
            palabras={['Un', 'sistema', 'experto', 'en', {texto: 'Prolog.', color: C.siena}]}
            t={t}
            inicio={M.subtitulo}
            base={2.6}
            tam={50}
            familia={F.sans}
            peso={400}
            color={C.apagado}
            alinear="left"
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
