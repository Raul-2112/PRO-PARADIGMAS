import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT} from '../components/Escena';
import {Contador, Frase, Tecleo} from '../components/Texto';
import traza from '../data/traza.json';
import {MOMENTOS} from '../timeline';
import {aparecer, resorte} from '../motion';
import {C, F} from '../theme';

const M = MOMENTOS.porque;

// Cifras verificadas al correr casos/validar.pl y backend/tests/test_motor.pl.
const CIFRAS: Array<{valor: number; total?: number; decimales?: number; etiqueta: string}> = [
  {valor: 33, total: 33, etiqueta: 'casos con la enfermedad correcta en el top 3'},
  {valor: 7, total: 7, etiqueta: 'señales de alarma llevadas a emergencia'},
  {valor: 4.6, decimales: 1, etiqueta: 'preguntas en promedio, con un tope de 20'},
  {valor: 45, total: 45, etiqueta: 'pruebas unitarias del motor'},
];

export const S08Porque: React.FC = () => {
  const {t} = useT();
  const porque = (traza.porque as {texto: string}).texto;

  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 140, top: 120}}>
        <Frase
          palabras={['Y', 'siempre', 'te', 'dice', 'por', {texto: 'qué.', italica: true, color: C.siena}]}
          t={t}
          inicio={M.frase}
          base={3}
          tam={116}
          peso={300}
          alinear="left"
        />
      </div>

      <div style={{position: 'absolute', left: 140, top: 330, width: 1640}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            fontFamily: F.sans,
            fontSize: 32,
            color: C.apagado,
            opacity: aparecer(t, M.pregunta, 6),
            transform: `translateY(${(1 - resorte(t, M.pregunta)) * 20}px)`,
          }}
        >
          <span style={{width: 4, height: 34, background: C.naranja, borderRadius: 2}} />
          ¿Por qué me preguntas eso?
        </div>
        <div style={{marginTop: 22, fontFamily: F.serif, fontStyle: 'italic', fontWeight: 300, fontSize: 52, lineHeight: 1.22, color: C.carbon, letterSpacing: '-0.012em'}}>
          <Tecleo texto={porque} t={t} inicio={M.respuesta} velocidad={1.9} cursor style={{whiteSpace: 'pre-wrap'}} />
        </div>
      </div>

      <div style={{position: 'absolute', left: 140, top: 680, display: 'flex', gap: 0, width: 1640}}>
        {CIFRAS.map((c, i) => {
          const t0 = M.cifras[i];
          const entra = resorte(t, t0, {damping: 26, stiffness: 150});
          return (
            <div
              key={c.etiqueta}
              style={{
                flex: 1,
                paddingRight: 40,
                borderLeft: i === 0 ? 'none' : `1px solid ${C.linea}`,
                paddingLeft: i === 0 ? 0 : 36,
                opacity: aparecer(t, t0, 7),
                transform: `translateY(${(1 - entra) * 46}px)`,
              }}
            >
              <div style={{fontFamily: F.mono, fontSize: 108, fontWeight: 500, letterSpacing: '-0.05em', color: C.carbon, lineHeight: 1}}>
                <Contador valor={c.valor} t={t} inicio={t0} dur={26} decimales={c.decimales ?? 0} />
                {c.total ? <span style={{color: C.niebla}}>/{c.total}</span> : null}
              </div>
              <div style={{marginTop: 18, fontFamily: F.sans, fontSize: 26, lineHeight: 1.3, color: C.apagado, maxWidth: 330}}>{c.etiqueta}</div>
            </div>
          );
        })}
      </div>

      <div style={{position: 'absolute', left: 140, top: 990, fontFamily: F.sans, fontSize: 21, color: C.niebla, opacity: aparecer(t, M.cifras[3] + 16, 10)}}>
        Banco de validación del propio proyecto (casos/validar.pl). Orienta; no reemplaza una valoración médica.
      </div>
    </AbsoluteFill>
  );
};
