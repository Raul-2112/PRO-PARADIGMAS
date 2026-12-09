// Saca fotogramas sueltos del video para revisarlos sin renderizar todo.
//   node scripts/fotogramas.mjs <carpeta> <frame> [frame...]
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const [salida, ...frames] = process.argv.slice(2);
if (!salida || frames.length === 0) {
  console.error('Uso: node scripts/fotogramas.mjs <carpeta> <frame> [frame...]');
  process.exit(1);
}

const serveUrl = await bundle({entryPoint: path.join(aqui, '../src/index.ts')});
const inputProps = {conAudio: false};
const composition = await selectComposition({serveUrl, id: 'MediLogIntro', inputProps});
for (const f of frames) {
  const output = path.join(salida, `f${String(f).padStart(4, '0')}.png`);
  await renderStill({
    composition,
    serveUrl,
    output,
    frame: Number(f),
    inputProps,
    scale: Number(process.env.ESCALA ?? 0.5),
    chromiumOptions: {gl: 'swangle'},
  });
  console.log(output);
}
