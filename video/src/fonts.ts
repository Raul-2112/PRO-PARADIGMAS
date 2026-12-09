import {continueRender, delayRender, staticFile} from 'remotion';

// Fuentes locales (paquetes @fontsource, licencia OFL) copiadas a public/fonts.
// El render espera a que todas carguen: ningún frame sale con la fuente de respaldo.
const CARAS: Array<[familia: string, archivo: string, peso: string, estilo: string]> = [
  ['Fraunces', 'fraunces-latin-300-normal.woff2', '300', 'normal'],
  ['Fraunces', 'fraunces-latin-400-normal.woff2', '400', 'normal'],
  ['Fraunces', 'fraunces-latin-500-normal.woff2', '500', 'normal'],
  ['Fraunces', 'fraunces-latin-600-normal.woff2', '600', 'normal'],
  ['Fraunces', 'fraunces-latin-300-italic.woff2', '300', 'italic'],
  ['Fraunces', 'fraunces-latin-400-italic.woff2', '400', 'italic'],
  ['Geist', 'geist-sans-latin-400-normal.woff2', '400', 'normal'],
  ['Geist', 'geist-sans-latin-500-normal.woff2', '500', 'normal'],
  ['Geist', 'geist-sans-latin-600-normal.woff2', '600', 'normal'],
  ['Geist Mono', 'geist-mono-latin-400-normal.woff2', '400', 'normal'],
  ['Geist Mono', 'geist-mono-latin-500-normal.woff2', '500', 'normal'],
  ['Geist Mono', 'geist-mono-latin-600-normal.woff2', '600', 'normal'],
];

let cargadas = false;

export const cargarFuentes = (): void => {
  if (cargadas || typeof document === 'undefined') return;
  cargadas = true;
  const espera = delayRender('Cargando fuentes');
  Promise.all(
    CARAS.map(([familia, archivo, peso, estilo]) =>
      new FontFace(familia, `url(${staticFile(`fonts/${archivo}`)}) format('woff2')`, {
        weight: peso,
        style: estilo,
      })
        .load()
        .then((cara) => {
          (document.fonts as unknown as Set<FontFace>).add(cara);
        }),
    ),
  )
    .then(() => continueRender(espera))
    .catch((err) => {
      console.error(err);
      continueRender(espera);
    });
};
