import React from 'react';
import {AbsoluteFill, spring} from 'remotion';
import {useT} from '../components/Escena';
import {Frase, Tecleo} from '../components/Texto';
import traza from '../data/traza.json';
import {FPS, MOMENTOS} from '../timeline';
import {aparecer, clamp, mezclar, mezclarColor, resorte, suave} from '../motion';
import {C, F} from '../theme';

const M = MOMENTOS.razonamiento;

type Hip = {id: string; nombre: string; cf: number};
type Paso = {sintoma: string; etiqueta: string | null; pregunta: string | null; valor: string | null; top: Hip[]; todas: Hip[]};
const PASOS = traza.pasos as Paso[];

// Por qué el motor hizo cada pregunta (backend/motor/entrevista.pl y
// backend/kb/alarmas_kb.pl), en el orden de la traza.
const MOTIVO: Record<string, string> = {
  rigidez_nuca: 'Tamizaje: descartar meningitis',
  dolor_retroocular: 'Confirmar la hipótesis líder',
  sangrado: 'Tamizaje: descartar dengue grave',
  presion_muy_alta: 'Revisión de seguridad antes de concluir',
};

// Filas: toda enfermedad que estuvo en algún top 5.
const IDS = [...new Set(PASOS.flatMap((p) => p.top.map((h) => h.id)))];
const NOMBRE: Record<string, string> = Object.fromEntries(PASOS.flatMap((p) => p.todas.map((h) => [h.id, h.nombre])));
const cfEn = (paso: number, id: string) => PASOS[paso].todas.find((h) => h.id === id)?.cf ?? 0;

// Momento en que se aplica cada paso: el 0 es la queja inicial.
const T_PASO = [M.barras, ...M.respuestas];

const FILA = 92;
const X_BARRA = 640;
const ANCHO_BARRA = 900;
const UMBRAL = 0.8;
const VENTAJA = 0.2;

const nombreCorto = (n: string) => n.replace(/\s*\(.*\)/, '');

export const S06Razonamiento: React.FC = () => {
  const {t} = useT();

  // ---------------------------------------------------------- fórmula
  const formula = 'MB := MB + W · (1 − MB)';
  const subir = resorte(t, 64, {damping: 30, stiffness: 80});
  const fx = mezclar(960, 140, subir);
  const fy = mezclar(430, 96, subir);
  const fEscala = mezclar(1, 0.42, subir);

  // ---------------------------------------------------------- estado de las barras
  // CF animado de cada enfermedad: resorte desde el valor del paso anterior.
  const cfAnimado = (id: string) => {
    let v = 0;
    T_PASO.forEach((tp, k) => {
      if (t < tp) return;
      const desde = k === 0 ? 0 : cfEn(k - 1, id);
      const hacia = cfEn(k, id);
      const p = spring({frame: t - tp - (k === 0 ? IDS.indexOf(id) * 3 : 0), fps: FPS, config: {damping: 28, stiffness: 90}});
      v = mezclar(desde, hacia, p);
    });
    return v;
  };
  const pasoActual = T_PASO.reduce((acc, tp, k) => (t >= tp ? k : acc), 0);
  const ordenEn = (k: number) => [...IDS].sort((a, b) => cfEn(k, b) - cfEn(k, a));
  // Posición de cada fila: resorte entre el orden del paso previo y el actual.
  const filaY = (id: string) => {
    let y = ordenEn(0).indexOf(id);
    T_PASO.forEach((tp, k) => {
      if (k === 0 || t < tp) return;
      const a = ordenEn(k - 1).indexOf(id);
      const b = ordenEn(k).indexOf(id);
      y = mezclar(a, b, spring({frame: t - tp - 8, fps: FPS, config: {damping: 26, stiffness: 70}}));
    });
    return y;
  };

  const conclusion = suave(t, M.conclusion, 14);
  const lider = ordenEn(pasoActual)[0];
  const segundo = ordenEn(pasoActual)[1];
  const ventaja = cfEn(pasoActual, lider) - cfEn(pasoActual, segundo);
  const ventajaOk = cfEn(pasoActual, lider) > UMBRAL && ventaja >= VENTAJA;

  // ---------------------------------------------------------- pregunta en curso
  const iPregunta = M.respuestas.reduce((acc, tr, k) => (t >= tr - 22 ? k : acc), -1);

  return (
    <AbsoluteFill>
      {/* Fórmula de combinación MYCIN (backend/motor/certeza.pl) */}
      <div
        style={{
          position: 'absolute',
          left: fx,
          top: fy,
          transform: `translate(${mezclar(-50, 0, subir)}%, ${mezclar(-50, 0, subir)}%) scale(${fEscala})`,
          transformOrigin: '0 0',
          fontFamily: F.mono,
          fontSize: 104,
          fontWeight: 500,
          color: C.carbon,
          letterSpacing: '-0.03em',
          whiteSpace: 'pre',
        }}
      >
        <Tecleo
          texto={formula}
          t={t}
          inicio={4}
          velocidad={0.9}
          cursor={t < 70}
          colorear={(s) =>
            s.split('').map((ch, i) => (
              <span
                key={i}
                style={{
                  color: ch === 'W' ? C.naranja : ch === '=' || ch === ':' || ch === '·' ? C.niebla : C.carbon,
                  // ":=" en monoespaciada ocupa dos celdas; se junta un poco.
                  letterSpacing: ch === ':' ? '-0.32em' : undefined,
                }}
              >
                {ch}
              </span>
            ))
          }
        />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 520,
          left: 0,
          right: 0,
          opacity: 1 - suave(t, 58, 10),
        }}
      >
        <Frase
          palabras={['Factores', 'de', 'certeza,', 'estilo', {texto: 'MYCIN.', italica: true}]}
          t={t}
          inicio={30}
          base={2.4}
          tam={50}
          peso={300}
          color={C.apagado}
        />
      </div>

      {/* Pregunta actual y su motivo */}
      {M.respuestas.map((tr, k) => {
        const paso = PASOS[k + 1];
        if (!paso) return null;
        const entra = resorte(t, tr - 22, {damping: 26, stiffness: 130});
        const sale = k < M.respuestas.length - 1 ? resorte(t, M.respuestas[k + 1] - 22, {damping: 30, stiffness: 140}) : suave(t, M.conclusion - 6, 10);
        const visible = t >= tr - 22 && k >= iPregunta - 1;
        if (!visible) return null;
        const respuesta = paso.valor === 'si' ? 'Sí.' : 'No.';
        const marca = resorte(t, tr, {damping: 16, stiffness: 220});
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: 140,
              top: 190,
              width: 1640,
              opacity: aparecer(t, tr - 22, 6) * (1 - sale),
              transform: `translateY(${(1 - entra) * 50 - sale * 50}px)`,
            }}
          >
            <div style={{fontFamily: F.sans, fontSize: 26, color: C.apagado, letterSpacing: '0.01em'}}>
              <span style={{fontFamily: F.mono, color: C.siena, marginRight: 18}}>{String(k + 1).padStart(2, '0')}</span>
              {MOTIVO[paso.sintoma] ?? ''}
            </div>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 28, marginTop: 10}}>
              <span style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 300, fontSize: 50, color: C.carbon, letterSpacing: '-0.015em'}}>
                {paso.pregunta}
              </span>
              <span
                style={{
                  fontFamily: F.serif,
                  fontWeight: 600,
                  fontSize: 54,
                  color: paso.valor === 'si' ? C.siena : C.carbon,
                  opacity: aparecer(t, tr, 4),
                  transform: `scale(${mezclar(1.6, 1, marca)})`,
                  display: 'inline-block',
                }}
              >
                {respuesta}
              </span>
            </div>
          </div>
        );
      })}

      {/* Barras de certeza */}
      <div style={{position: 'absolute', left: 140, top: 390, width: 1640, height: FILA * IDS.length}}>
        {/* Umbral del líder: 0.80 */}
        <div
          style={{
            position: 'absolute',
            left: X_BARRA + ANCHO_BARRA * UMBRAL,
            top: -34,
            height: FILA * IDS.length + 10,
            borderLeft: `2px dashed ${C.linea}`,
            opacity: aparecer(t, M.barras + 10, 10),
          }}
        >
          <span style={{position: 'absolute', top: -6, left: 10, fontFamily: F.mono, fontSize: 22, color: C.apagado}}>0.80</span>
        </div>

        {IDS.map((id, i) => {
          const y = filaY(id) * FILA;
          const cf = cfAnimado(id);
          const entra = resorte(t, M.barras + i * 3, {damping: 26, stiffness: 140});
          const esLider = id === lider;
          const fuera = cfEn(pasoActual, id) < 0.3;
          const atenua = fuera ? 0.32 : esLider ? 1 : mezclar(1, 0.3, conclusion);
          const colorBarra = esLider && ventajaOk ? mezclarColor(C.carbon, C.naranja, suave(t, M.respuestas[1] + 10, 12)) : C.carbon;
          return (
            <div
              key={id}
              style={{
                position: 'absolute',
                top: y,
                left: 0,
                width: '100%',
                height: FILA,
                display: 'flex',
                alignItems: 'center',
                opacity: aparecer(t, M.barras + i * 3, 8) * atenua,
                transform: `translateY(${(1 - entra) * 30}px)`,
              }}
            >
              <div style={{width: X_BARRA - 40, fontFamily: F.serif, fontSize: 48, fontWeight: esLider ? 500 : 300, color: C.carbon, letterSpacing: '-0.015em', whiteSpace: 'nowrap'}}>
                {nombreCorto(NOMBRE[id] ?? id)}
              </div>
              <div style={{position: 'absolute', left: X_BARRA, width: ANCHO_BARRA, height: 2, background: C.linea}} />
              <div
                style={{
                  position: 'absolute',
                  left: X_BARRA,
                  width: Math.max(0, ANCHO_BARRA * clamp(cf)),
                  height: 14,
                  borderRadius: 7,
                  background: colorBarra,
                  boxShadow: esLider && ventajaOk ? `0 0 24px rgba(255,111,30,${0.35 * conclusion})` : 'none',
                }}
              />
              <div style={{position: 'absolute', left: X_BARRA + ANCHO_BARRA + 40, fontFamily: F.mono, fontSize: 40, color: C.carbon, fontVariantNumeric: 'tabular-nums'}}>
                {cf.toFixed(3)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Conclusión */}
      <div style={{position: 'absolute', left: 140, top: 950, opacity: aparecer(t, M.conclusion, 8)}}>
        <Frase
          palabras={[
            {texto: `${traza.final.preguntas}`, color: C.siena},
            'preguntas.',
            'Primero',
            'descartó',
            'lo',
            {texto: 'grave.', italica: true},
          ]}
          t={t}
          inicio={M.conclusion}
          base={2.6}
          tam={56}
          peso={300}
          alinear="left"
        />
      </div>
      <div
        style={{
          position: 'absolute',
          right: 140,
          top: 962,
          fontFamily: F.sans,
          fontSize: 30,
          color: C.apagado,
          opacity: aparecer(t, M.conclusion + 14, 8),
        }}
      >
        Resultado: <span style={{color: C.carbon, fontWeight: 500}}>{traza.final.triage.replace('_', ' ')}</span>
      </div>
    </AbsoluteFill>
  );
};
