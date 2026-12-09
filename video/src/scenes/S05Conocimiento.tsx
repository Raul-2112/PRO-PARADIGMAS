import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT} from '../components/Escena';
import {Contador, Frase} from '../components/Texto';
import {ConstelacionCanvas} from '../three/ConstelacionCanvas';
import kb from '../data/kb.json';
import {MOMENTOS} from '../timeline';
import {aparecer, mezclar, resorte, resorteLento, suave} from '../motion';
import {C, F} from '../theme';

const M = MOMENTOS.conocimiento;

const CIFRAS = [
  {valor: kb.enfermedades, etiqueta: 'enfermedades'},
  {valor: kb.sintomas, etiqueta: 'síntomas'},
  {valor: kb.reglas, etiqueta: 'reglas con peso'},
  {valor: kb.alarmas, etiqueta: 'señales de alarma'},
];

export const S05Conocimiento: React.FC = () => {
  const {t} = useT();
  const alejar = resorteLento(t, 0);
  const camaraZ = mezclar(3.2, 7.2, alejar);
  const giro = -0.9 + t * 0.0055 + (1 - alejar) * 0.4;
  const atenuaCifras = suave(t, M.sistemas, 14);

  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, transform: 'translateX(300px)'}}>
        <ConstelacionCanvas
          t={t}
          ancho={1920}
          alto={1080}
          nodos={suave(t, 0, 120)}
          aristas={suave(t, 18, 150)}
          giro={giro}
          camaraZ={camaraZ}
          brillo={mezclar(1, 1.5, suave(t, M.sistemas, 20))}
        />
      </div>

      {/* Sombra a la izquierda: el texto nunca compite con los nodos. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(90deg, ${C.carbon} 0%, rgba(23,23,23,0.92) 28%, rgba(23,23,23,0) 58%)`,
        }}
      />
      <div style={{position: 'absolute', left: 140, top: 170, display: 'flex', flexDirection: 'column', gap: 18}}>
        {CIFRAS.map((c, i) => {
          const t0 = M.contadores[i];
          const entra = resorte(t, t0, {damping: 26, stiffness: 140});
          return (
            <div
              key={c.etiqueta}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 26,
                opacity: aparecer(t, t0, 7) * mezclar(1, 0.4, atenuaCifras),
                transform: `translateY(${(1 - entra) * 40}px)`,
              }}
            >
              <span style={{fontFamily: F.mono, fontSize: 104, fontWeight: 500, color: C.crema, width: 250, letterSpacing: '-0.04em'}}>
                <Contador valor={c.valor} t={t} inicio={t0} dur={30} />
              </span>
              <span style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 300, fontSize: 46, color: C.niebla}}>{c.etiqueta}</span>
            </div>
          );
        })}
      </div>

      <div style={{position: 'absolute', left: 140, top: 790}}>
        <Frase
          palabras={[{texto: String(kb.sistemas), color: C.naranja}, 'sistemas', 'del', 'cuerpo.']}
          t={t}
          inicio={M.sistemas}
          base={2.4}
          tam={64}
          peso={300}
          color={C.crema}
          alinear="left"
        />
        <Frase
          palabras={['Una', 'sola', 'base', 'de', {texto: 'conocimiento.', italica: true}]}
          t={t}
          inicio={M.sistemas + 12}
          base={2.4}
          tam={64}
          peso={300}
          color={C.niebla}
          alinear="left"
        />
      </div>
    </AbsoluteFill>
  );
};
