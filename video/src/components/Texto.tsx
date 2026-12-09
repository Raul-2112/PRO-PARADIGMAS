import React from 'react';
import {aparecer, escalon, mezclar, resorte} from '../motion';
import {C, F} from '../theme';

// Texto cinético: cada palabra sube desde detrás de una máscara con un
// resorte, mientras su opacidad entra con una rampa corta y un leve desenfoque.

export type Palabra = string | {texto: string; color?: string; italica?: boolean; peso?: number};

export const Frase: React.FC<{
  palabras: Palabra[];
  t: number;
  inicio: number;
  base?: number; // escalón entre palabras, en frames
  tam?: number;
  familia?: string;
  peso?: number;
  color?: string;
  italica?: boolean;
  alinear?: 'left' | 'center' | 'right';
  interlineado?: number;
  ancho?: number;
  salida?: number; // frame en que todas se van
  style?: React.CSSProperties;
}> = ({
  palabras,
  t,
  inicio,
  base = 3,
  tam = 96,
  familia = F.serif,
  peso = 400,
  color = C.carbon,
  italica = false,
  alinear = 'center',
  interlineado = 1.08,
  ancho,
  salida,
  style,
}) => {
  return (
    <div
      style={{
        fontFamily: familia,
        fontSize: tam,
        fontWeight: peso,
        fontStyle: italica ? 'italic' : 'normal',
        color,
        lineHeight: interlineado,
        textAlign: alinear,
        letterSpacing: familia === F.serif ? '-0.02em' : '-0.01em',
        maxWidth: ancho,
        ...style,
      }}
    >
      {palabras.map((p, i) => {
        const datos = typeof p === 'string' ? {texto: p} : p;
        const t0 = inicio + escalon(i, base);
        const y = 1 - resorte(t, t0, {damping: 24, stiffness: 140});
        let op = aparecer(t, t0, 7);
        let ySalida = 0;
        if (salida !== undefined) {
          const ts = salida + escalon(i, 1.5);
          const k = resorte(t, ts, {damping: 30, stiffness: 150});
          ySalida = -k * 0.6;
          op *= 1 - aparecer(t, ts, 6);
        }
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'top',
              paddingBottom: '0.12em',
              marginBottom: '-0.12em',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                transform: `translateY(${(y + ySalida) * 105}%)`,
                opacity: op,
                filter: `blur(${mezclar(0, 6, 1 - op)}px)`,
                color: datos.color ?? color,
                fontStyle: datos.italica ? 'italic' : undefined,
                fontWeight: datos.peso ?? undefined,
              }}
            >
              {datos.texto}
            </span>
            {i < palabras.length - 1 ? ' ' : null}
          </span>
        );
      })}
    </div>
  );
};

/** Texto que se escribe carácter por carácter, con cursor. */
export const Tecleo: React.FC<{
  texto: string;
  t: number;
  inicio: number;
  velocidad?: number; // caracteres por frame
  cursor?: boolean;
  colorear?: (texto: string) => React.ReactNode;
  style?: React.CSSProperties;
}> = ({texto, t, inicio, velocidad = 1.2, cursor = true, colorear, style}) => {
  const n = Math.max(0, Math.min(texto.length, Math.floor((t - inicio) * velocidad)));
  const visible = texto.slice(0, n);
  const terminado = n >= texto.length;
  const parpadeo = terminado ? Math.floor((t - inicio) / 12) % 2 === 0 : true;
  return (
    <span style={{whiteSpace: 'pre', ...style}}>
      {colorear ? colorear(visible) : visible}
      {cursor && t >= inicio ? (
        <span style={{opacity: parpadeo ? 1 : 0, color: C.naranja}}>▍</span>
      ) : null}
    </span>
  );
};

/** Número que cuenta desde 0 hasta `valor` con una curva exponencial. */
export const Contador: React.FC<{
  valor: number;
  t: number;
  inicio: number;
  dur?: number;
  decimales?: number;
  style?: React.CSSProperties;
}> = ({valor, t, inicio, dur = 34, decimales = 0, style}) => {
  const k = t < inicio ? 0 : Math.min(1, 1 - Math.pow(1 - (t - inicio) / dur, 3));
  const v = valor * Math.max(0, k);
  return <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>{v.toFixed(decimales)}</span>;
};
