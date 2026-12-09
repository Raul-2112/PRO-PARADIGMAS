// Banda sonora original del video, sintetizada sin dependencias.
//   node scripts/sintetizar-audio.mjs   ->  public/audio/banda.wav
//
// Lee la misma línea de tiempo que el video (src/timeline.ts), así cada
// golpe cae en el frame exacto en que pasa algo en pantalla.
// Capas: latidos, colchón armónico, arpegio a 120 BPM, pulso grave, ticks,
// barridos de transición, tecleo, campanas de respuesta y tono de alarma.

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {DURACION, ESCENAS, FPS, MOMENTOS} from '../src/timeline.ts';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const SR = 44100;
const SEG = DURACION / FPS + 0.5;
const N = Math.ceil(SEG * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);
// Bus de reverberación (envío).
const RevL = new Float32Array(N);
const RevR = new Float32Array(N);

const ini = Object.fromEntries(ESCENAS.map((e) => [e.id, e.inicio]));
const fin = Object.fromEntries(ESCENAS.map((e) => [e.id, e.fin]));
const s = (frame) => frame / FPS; // frame absoluto -> segundos
const en = (id, f) => s(ini[id] + f); // momento de una escena -> segundos

// Generador con semilla: el audio sale idéntico en cada ejecución.
let semilla = 20261209;
const azar = () => {
  semilla = (semilla * 1664525 + 1013904223) >>> 0;
  return semilla / 4294967296;
};

const nota = (n) => 440 * Math.pow(2, (n - 69) / 12); // MIDI -> Hz

function sumar(i, l, r, envio = 0) {
  if (i < 0 || i >= N) return;
  L[i] += l;
  R[i] += r;
  if (envio) {
    RevL[i] += l * envio;
    RevR[i] += r * envio;
  }
}

// ------------------------------------------------------------------ voces

/** Latido: seno grave con caída de tono ("lub" y "dub"). */
function latido(t0, vol = 0.9) {
  for (const [dt, v, f0] of [[0, 1, 62], [0.16, 0.6, 55]]) {
    const a = Math.floor((t0 + dt) * SR);
    const dur = 0.32;
    let fase = 0;
    for (let k = 0; k < dur * SR; k++) {
      const t = k / SR;
      const f = f0 * (1 + 1.6 * Math.exp(-t * 40));
      fase += (2 * Math.PI * f) / SR;
      const env = Math.min(1, t / 0.004) * Math.exp(-t * 14);
      const x = Math.sin(fase) * env * vol * v;
      sumar(a + k, x, x, 0.05);
    }
  }
}

/** Pitido de monitor cardíaco. */
function pitido(t0, vol = 0.12) {
  const a = Math.floor(t0 * SR);
  for (let k = 0; k < 0.12 * SR; k++) {
    const t = k / SR;
    const env = Math.min(1, t / 0.003) * Math.exp(-t * 30);
    const x = Math.sin(2 * Math.PI * 1046.5 * t) * env * vol;
    sumar(a + k, x * 0.8, x, 0.35);
  }
}

/** Cuerda pulsada (Karplus-Strong) con paneo. */
function pulso(t0, frecuencia, vol = 0.18, pan = 0, dur = 1.6) {
  const a = Math.floor(t0 * SR);
  const p = Math.max(2, Math.round(SR / frecuencia));
  const buf = new Float32Array(p);
  for (let i = 0; i < p; i++) buf[i] = azar() * 2 - 1;
  let idx = 0;
  let prev = 0;
  for (let k = 0; k < dur * SR; k++) {
    const actual = buf[idx];
    const sig = (actual + prev) * 0.5 * 0.996;
    prev = actual;
    buf[idx] = sig;
    idx = (idx + 1) % p;
    const env = Math.min(1, k / 80);
    const x = actual * vol * env;
    sumar(a + k, x * (1 - pan) * 0.9, x * (1 + pan) * 0.9, 0.3);
  }
}

/** Campana: parciales inarmónicos que decaen. */
function campana(t0, f, vol = 0.12, dur = 2.2) {
  const a = Math.floor(t0 * SR);
  const parciales = [[1, 1], [2.01, 0.5], [2.76, 0.32], [5.4, 0.12]];
  for (let k = 0; k < dur * SR; k++) {
    const t = k / SR;
    let x = 0;
    for (const [m, g] of parciales) x += Math.sin(2 * Math.PI * f * m * t) * g * Math.exp(-t * (2.2 + m * 0.9));
    x *= vol * Math.min(1, t / 0.002);
    sumar(a + k, x, x, 0.5);
  }
}

/** Ruido filtrado (pasa bajos de un polo) con envolvente: barridos, ticks y tecleo. */
function ruido(t0, dur, vol, {ataque = 0.01, corteIni = 800, corteFin = 6000, pan = 0, envio = 0.2, forma = 'swell'} = {}) {
  const a = Math.floor(t0 * SR);
  let y = 0;
  const n = Math.floor(dur * SR);
  for (let k = 0; k < n; k++) {
    const u = k / n;
    const corte = corteIni + (corteFin - corteIni) * u;
    const alfa = 1 - Math.exp((-2 * Math.PI * corte) / SR);
    y += alfa * (azar() * 2 - 1 - y);
    let env;
    if (forma === 'swell') env = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 2);
    else env = Math.min(1, (k / SR) / ataque) * Math.exp(-(k / SR) * 60);
    const x = y * vol * env;
    sumar(a + k, x * (1 - pan), x * (1 + pan), envio);
  }
}

/** Golpe grave de encaje: seno descendente + cola de ruido. */
function impacto(t0, vol = 0.7) {
  const a = Math.floor(t0 * SR);
  let fase = 0;
  for (let k = 0; k < 1.2 * SR; k++) {
    const t = k / SR;
    const f = 48 + 90 * Math.exp(-t * 18);
    fase += (2 * Math.PI * f) / SR;
    const x = Math.sin(fase) * Math.exp(-t * 4.5) * vol * Math.min(1, t / 0.003);
    sumar(a + k, x, x, 0.15);
  }
  ruido(t0, 0.5, 0.12, {forma: 'golpe', corteIni: 3000, corteFin: 900, envio: 0.4});
}

/** Colchón armónico: osciladores de sierra suavizados y desafinados. */
function colchon(t0, dur, notas, vol = 0.05, ataque = 1.2, salida = 1.2) {
  const a = Math.floor(t0 * SR);
  const n = Math.floor(dur * SR);
  const voces = notas.flatMap((m) => [-0.08, 0.08].map((d) => ({f: nota(m + d * 0.12), fase: azar() * 6.28})));
  let yl = 0;
  let yr = 0;
  const alfa = 1 - Math.exp((-2 * Math.PI * 1400) / SR);
  for (let k = 0; k < n; k++) {
    const t = k / SR;
    let xl = 0;
    let xr = 0;
    voces.forEach((v, i) => {
      v.fase += (2 * Math.PI * v.f) / SR;
      // Sierra suave: suma de 4 armónicos.
      const sierra = Math.sin(v.fase) + Math.sin(2 * v.fase) / 2.2 + Math.sin(3 * v.fase) / 3.6 + Math.sin(4 * v.fase) / 5.5;
      if (i % 2) xr += sierra;
      else xl += sierra;
    });
    yl += alfa * (xl - yl);
    yr += alfa * (xr - yr);
    const env = Math.min(1, t / ataque) * Math.min(1, (dur - t) / salida);
    const g = (vol * env) / voces.length;
    sumar(a + k, yl * g * 2, yr * g * 2, 0.45);
  }
}

/** Tono de alarma: dos notas alternadas, triangular. */
function alarma(t0, repeticiones = 3, vol = 0.1) {
  const tri = (x) => (2 / Math.PI) * Math.asin(Math.sin(x));
  for (let r = 0; r < repeticiones; r++) {
    for (const [dt, f] of [[0, 880], [0.18, 659.25]]) {
      const a = Math.floor((t0 + r * 0.42 + dt) * SR);
      for (let k = 0; k < 0.16 * SR; k++) {
        const t = k / SR;
        const env = Math.min(1, t / 0.006) * Math.min(1, (0.16 - t) / 0.03);
        const x = tri(2 * Math.PI * f * t) * env * vol;
        sumar(a + k, x, x, 0.3);
      }
    }
  }
}

/** Tecleo: clics cortos en una ventana, con variación. */
function tecleo(t0, dur, vol = 0.05) {
  let t = t0;
  while (t < t0 + dur) {
    ruido(t, 0.03, vol * (0.6 + azar() * 0.6), {forma: 'golpe', ataque: 0.001, corteIni: 5000, corteFin: 2500, pan: azar() * 0.4 - 0.2, envio: 0.05});
    t += 0.045 + azar() * 0.05;
  }
}

// ------------------------------------------------------------------ partitura

const BPM = 120;
const PULSO = 60 / BPM; // 0.5 s = 15 frames

// Progresión en Re: Dmaj7 - Bm7 - Gmaj7 - A (sus) ; 4 pulsos cada acorde.
const ACORDES = [
  [50, 57, 61, 64], // D A C# E
  [47, 54, 57, 62], // B F# A D
  [43, 50, 54, 57], // G D F# A
  [45, 52, 57, 59], // A E A B
];
const ARPEGIO = [0, 2, 1, 3, 2, 1, 3, 2]; // índices dentro del acorde

// 1. Apertura: latidos y pitidos del ECG.
const ML = MOMENTOS.latido;
for (const b of ML.latidos) latido(en('latido', b), b < ML.trazo ? 0.5 : 0.4);
pitido(en('latido', ML.latidos[2]));
pitido(en('latido', ML.latidos[3]));
colchon(0, s(fin.latido) + 0.6, [38, 45], 0.09, 1.5, 0.8); // dron grave en Re

// 2. Desde los hechos hasta antes de la alarma: colchón + arpegio + pulso.
const tMusica = en('hechos', 0);
const tAlarma = en('alarma', 0);
const tVuelta = en('porque', 0);
const tCierre = en('cierre', 0);
const tRemate = en('remate', 0);

function seccionMusical(desde, hasta, {arpegio = true, bombo = false, ticks = false, vol = 1} = {}) {
  const compas = 4 * PULSO;
  let c = 0;
  for (let t = desde; t < hasta - 0.05; t += compas, c++) {
    const acorde = ACORDES[c % ACORDES.length];
    const dur = Math.min(compas + 0.6, hasta - t + 0.6);
    colchon(t, dur, acorde.map((m) => m + 12), 0.06 * vol, 0.5, 0.6);
    for (let p = 0; p < 8; p++) {
      const tp = t + p * (PULSO / 2);
      if (tp >= hasta) break;
      if (arpegio) {
        const m = acorde[ARPEGIO[p]] + 24;
        pulso(tp, nota(m), 0.24 * vol * (p % 2 ? 0.7 : 1), p % 2 ? 0.35 : -0.35, 1.1);
      }
      if (bombo && p % 2 === 0) latido(tp, 0.2 * vol);
      if (ticks && p % 2 === 1) ruido(tp, 0.04, 0.05 * vol, {forma: 'golpe', ataque: 0.001, corteIni: 9000, corteFin: 7000, pan: 0.3, envio: 0.05});
    }
  }
}

seccionMusical(tMusica, en('titulo', 0), {arpegio: true, vol: 0.8});
seccionMusical(en('titulo', 0), en('conocimiento', 0), {arpegio: true, bombo: true, vol: 0.95});
seccionMusical(en('conocimiento', 0), tAlarma, {arpegio: true, bombo: true, ticks: true, vol: 1});

// 3. Alarma: se corta la música; dron tenso y tono de alarma.
colchon(tAlarma, s(fin.alarma - ini.alarma) + 0.4, [37, 44, 49], 0.11, 0.3, 0.5); // C# disonante
const MA = MOMENTOS.alarma;
for (const h of MA.hechos) ruido(en('alarma', h), 0.05, 0.08, {forma: 'golpe', ataque: 0.001, corteIni: 4000, corteFin: 2000});
impacto(en('alarma', MA.disparo), 0.4);
alarma(en('alarma', MA.disparo) + 0.05, 3, 0.085);
for (let i = 0; i < 4; i++) latido(en('alarma', MA.escala) + i * (8 / FPS), 0.25 + i * 0.08);
tecleo(en('alarma', MA.emergencia + 4), 1.6, 0.03);

// 4. Explicación y cierre: vuelve la música, más abierta.
seccionMusical(tVuelta, tCierre, {arpegio: true, bombo: true, vol: 0.85});
seccionMusical(tCierre, tRemate, {arpegio: true, bombo: false, vol: 0.9});
colchon(tCierre, s(fin.cierre - ini.cierre) + 1.5, [38, 45, 50, 54, 57], 0.08, 1.0, 1.4);

// 5. Remate: dos latidos y silencio.
for (const b of MOMENTOS.remate.latidos) latido(en('remate', b), 0.45);
campana(en('remate', MOMENTOS.remate.latidos[0]), nota(74), 0.06, 2.5);

// ------------------------------------------------------------------ efectos sincronizados

// Barridos en cada transición.
for (const e of ESCENAS.slice(1)) {
  const t = s(e.inicio);
  const fuerte = e.entrada === 'corte' ? 0 : e.entrada === 'asentar' ? 0.5 : 0.7;
  if (fuerte) ruido(t - 0.35, 0.55, 0.09 * fuerte, {corteIni: 500, corteFin: 5000, envio: 0.3});
}

// Hechos: resaltado de palabras clave y tecleo de los hechos Prolog.
const MH = MOMENTOS.hechos;
for (let i = 0; i < 4; i++) campana(en('hechos', MH.resaltado + i * 5), nota(81 + [0, 2, 4, 7][i]), 0.035, 1.2);
tecleo(en('hechos', MH.transformacion + 8), 1.2, 0.045);

// Título: la cruz encaja.
impacto(en('titulo', MOMENTOS.titulo.encaje - 10), 0.38);
campana(en('titulo', MOMENTOS.titulo.marca), nota(78), 0.05, 2.5);

// Lia: chispas de construcción y un tono por verbo.
const MLia = MOMENTOS.lia;
for (let i = 0; i < 40; i++) {
  const t = en('lia', -8 + i * 1.5);
  pulso(t, nota(84 + Math.floor(azar() * 12)), 0.025, azar() * 1.2 - 0.6, 0.4);
}
campana(en('lia', MLia.saludo), nota(76), 0.05);
campana(en('lia', MLia.escucha), nota(79), 0.04);
campana(en('lia', MLia.pregunta), nota(81), 0.04);
campana(en('lia', MLia.razona), nota(83), 0.04);

// Conocimiento: un blip por contador.
MOMENTOS.conocimiento.contadores.forEach((c, i) => campana(en('conocimiento', c), nota(86 + i * 2), 0.03, 0.9));

// Razonamiento: tecleo de la fórmula, respuestas y fijación del líder.
const MR = MOMENTOS.razonamiento;
tecleo(en('razonamiento', 4), 0.85, 0.04);
MR.respuestas.forEach((r, i) => campana(en('razonamiento', r), nota(i === 1 ? 83 : 76), i === 1 ? 0.07 : 0.045, 1.4));
campana(en('razonamiento', MR.respuestas[1] + 10), nota(88), 0.05, 2.4);
campana(en('razonamiento', MR.conclusion), nota(74), 0.05, 2.5);

// Por qué: tecleo de la explicación y cifras.
const MP = MOMENTOS.porque;
tecleo(en('porque', MP.respuesta), 1.5, 0.035);
MP.cifras.forEach((c, i) => campana(en('porque', c), nota(79 + i * 2), 0.035, 1.0));

// Cierre: la cruz y el logotipo.
campana(en('cierre', MOMENTOS.cierre.marca - 6), nota(74), 0.06, 2.6);

// ------------------------------------------------------------------ reverberación (Schroeder)

function reverb(entrada) {
  const salida = new Float32Array(N);
  const combs = [1557, 1617, 1491, 1422].map((d) => ({buf: new Float32Array(d), i: 0, f: 0}));
  const alls = [225, 556, 441].map((d) => ({buf: new Float32Array(d), i: 0}));
  for (let k = 0; k < N; k++) {
    let x = 0;
    for (const c of combs) {
      const y = c.buf[c.i];
      c.f = y * 0.75 + c.f * 0.25;
      c.buf[c.i] = entrada[k] + c.f * 0.82;
      c.i = (c.i + 1) % c.buf.length;
      x += y;
    }
    x *= 0.25;
    for (const a of alls) {
      const y = a.buf[a.i];
      const v = x + y * 0.5;
      a.buf[a.i] = v;
      a.i = (a.i + 1) % a.buf.length;
      x = y - v * 0.5;
    }
    salida[k] = x;
  }
  return salida;
}
const rl = reverb(RevL);
semilla = 7;
const rr = reverb(RevR);
for (let k = 0; k < N; k++) {
  L[k] += rl[k] * 0.55;
  R[k] += rr[k] * 0.55;
}

// ------------------------------------------------------------------ master

// Compresor (umbral -20 dBFS, 3:1) que acerca las partes suaves a las
// fuertes, luego saturación suave y normalización del pico a -2 dBFS (margen para el codificador AAC).
{
  const umbral = Math.pow(10, -20 / 20);
  const ataque = Math.exp(-1 / (0.005 * SR));
  const relajo = Math.exp(-1 / (0.15 * SR));
  let envolvente = 0;
  let maxPrevio = 0;
  for (let k = 0; k < N; k++) maxPrevio = Math.max(maxPrevio, Math.abs(L[k]), Math.abs(R[k]));
  const escala = 1 / (maxPrevio || 1);
  for (let k = 0; k < N; k++) {
    L[k] *= escala;
    R[k] *= escala;
    const x = Math.max(Math.abs(L[k]), Math.abs(R[k]));
    envolvente = x > envolvente ? ataque * envolvente + (1 - ataque) * x : relajo * envolvente + (1 - relajo) * x;
    const g = envolvente > umbral ? Math.pow(envolvente / umbral, 1 / 3 - 1) : 1;
    L[k] *= g;
    R[k] *= g;
  }
}
let pico = 0;
for (let k = 0; k < N; k++) {
  L[k] = Math.tanh(L[k] * 1.4);
  R[k] = Math.tanh(R[k] * 1.4);
  pico = Math.max(pico, Math.abs(L[k]), Math.abs(R[k]));
}
const ganancia = Math.pow(10, -2 / 20) / (pico || 1);
// Fundido final de 0.4 s.
const fundido = Math.floor(0.4 * SR);

const datos = Buffer.alloc(N * 4);
for (let k = 0; k < N; k++) {
  const f = k > N - fundido ? (N - k) / fundido : 1;
  datos.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[k] * ganancia * f)) * 32767), k * 4);
  datos.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[k] * ganancia * f)) * 32767), k * 4 + 2);
}
const cab = Buffer.alloc(44);
cab.write('RIFF', 0);
cab.writeUInt32LE(36 + datos.length, 4);
cab.write('WAVE', 8);
cab.write('fmt ', 12);
cab.writeUInt32LE(16, 16);
cab.writeUInt16LE(1, 20);
cab.writeUInt16LE(2, 22);
cab.writeUInt32LE(SR, 24);
cab.writeUInt32LE(SR * 4, 28);
cab.writeUInt16LE(4, 32);
cab.writeUInt16LE(16, 34);
cab.write('data', 36);
cab.writeUInt32LE(datos.length, 40);

const destino = path.join(aqui, '../public/audio/banda.wav');
fs.mkdirSync(path.dirname(destino), {recursive: true});
fs.writeFileSync(destino, Buffer.concat([cab, datos]));
console.log(`Escrito ${destino} (${SEG.toFixed(1)} s, pico previo ${pico.toFixed(2)})`);
