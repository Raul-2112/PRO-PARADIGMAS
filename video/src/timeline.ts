// Línea de tiempo del video: fuente única para la imagen (Remotion) y para
// el audio (scripts/sintetizar-audio.mjs la importa directamente).
// Solo constantes y tipos simples, para que Node pueda leerla sin compilar.

export const FPS = 30;
export const ANCHO = 1920;
export const ALTO = 1080;

export type Transicion = 'corte' | 'asentar' | 'deslizar' | 'subir';

export type Escena = {
  id: string;
  inicio: number; // frame en que la escena queda visible
  fin: number; // frame en que la reemplaza la siguiente
  entrada: Transicion;
  salida: Transicion;
};

// Duraciones: 4 + 6 + 5 + 8 + 9 + 11 + 6 + 7 + 7 + 2 = 65 s
export const ESCENAS: Escena[] = [
  {id: 'latido', inicio: 0, fin: 120, entrada: 'corte', salida: 'asentar'},
  {id: 'hechos', inicio: 120, fin: 300, entrada: 'asentar', salida: 'deslizar'},
  {id: 'titulo', inicio: 300, fin: 450, entrada: 'deslizar', salida: 'subir'},
  {id: 'lia', inicio: 450, fin: 690, entrada: 'subir', salida: 'asentar'},
  {id: 'conocimiento', inicio: 690, fin: 960, entrada: 'asentar', salida: 'asentar'},
  {id: 'razonamiento', inicio: 960, fin: 1290, entrada: 'asentar', salida: 'corte'},
  {id: 'alarma', inicio: 1290, fin: 1470, entrada: 'corte', salida: 'asentar'},
  {id: 'porque', inicio: 1470, fin: 1680, entrada: 'asentar', salida: 'deslizar'},
  {id: 'cierre', inicio: 1680, fin: 1890, entrada: 'deslizar', salida: 'asentar'},
  {id: 'remate', inicio: 1890, fin: 1950, entrada: 'asentar', salida: 'corte'},
];

export const DURACION = 1950;

export const inicioDe = (id: string): number => {
  const e = ESCENAS.find((x) => x.id === id);
  if (!e) throw new Error(`Escena desconocida: ${id}`);
  return e.inicio;
};

// Momentos clave dentro de cada escena, en frames relativos a su inicio.
// Los usan las escenas y el audio, así un golpe de sonido cae en el frame
// exacto en que pasa algo en pantalla.
export const MOMENTOS = {
  latido: {latidos: [6, 18, 38, 50], trazo: 24, frase: 60},
  hechos: {palabras: 0, resaltado: 62, transformacion: 98, cierre: 150},
  titulo: {vuelo: 0, encaje: 46, marca: 58, subtitulo: 92},
  lia: {construccion: 0, halo: 44, saludo: 58, escucha: 112, pregunta: 150, razona: 188},
  conocimiento: {nodos: 0, contadores: [40, 78, 116, 154], sistemas: 196},
  razonamiento: {formula: 0, barras: 78, respuestas: [112, 162, 206, 238], conclusion: 270},
  alarma: {frase: 0, hechos: [40, 52, 64], disparo: 78, escala: 92, emergencia: 124},
  porque: {frase: 0, pregunta: 30, respuesta: 48, cifras: [110, 122, 134, 146]},
  cierre: {lia: 0, marca: 22, lema: 60, creditos: 96, aviso: 124},
  remate: {latidos: [10, 24]},
} as const;
