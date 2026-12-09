# Video introductorio de MediLog

Video de 65 segundos (1920x1080, 30 fps) que presenta MediLog, hecho con [Remotion](https://www.remotion.dev/) (React). Todo lo que aparece en pantalla sobre el motor sale del propio proyecto:

- **Cifras de la base de conocimiento** (115 enfermedades, 220 síntomas, 643 reglas, 27 alarmas, 14 sistemas): las exporta `scripts/exportar.pl` desde `backend/kb`.
- **La constelación de la escena 5**: es el grafo real de `sintoma_de/4`; cada nodo es una enfermedad o un síntoma y cada arista una regla.
- **La consulta de la escena 6**: es una consulta simulada con el motor real. Las preguntas, las respuestas y los factores de certeza (por ejemplo, la meningitis que cae de 0.677 a 0.077) salen de `src/data/traza.json`.
- **El mensaje de alarma y la explicación del "por qué"**: son los textos que devuelve el motor.
- **La Dra. Lia**: es el avatar voxel de `frontend/js/avatar3d_voxel.js`, portado a `src/three/liaVoxel.ts` con la pose calculada a partir del frame.
- **Las cifras de validación** (33/33, 7/7, 4.6 preguntas, 45/45 pruebas): salen de `casos/validar.pl` y de `backend/tests/test_motor.pl`. Son del banco de casos del propio proyecto, no una medida de precisión clínica.

## Requisitos

- Node.js 18 o superior (probado con 22).
- SWI-Prolog, solo para regenerar los datos.

## Uso

```sh
cd video
npm install
npm run datos     # opcional: vuelve a exportar src/data/*.json desde el motor Prolog
npm run audio     # genera public/audio/banda.wav (obligatorio antes de renderizar)
npm run studio    # vista previa interactiva en el navegador
npm run render    # escribe out/medilog-intro.mp4
```

El render usa WebGL por software (`swangle`, ver `remotion.config.ts`) para las escenas 3D, así que funciona sin GPU.

## Estructura

| Ruta | Contenido |
|---|---|
| `src/timeline.ts` | Escenas, transiciones y momentos clave. La comparten el video y el audio. |
| `src/theme.ts` | Colores y tipografías del sistema de diseño de la app (`frontend/css/estilos.css`). |
| `src/motion.ts` | Resortes, rampas, escalonado `pow(i, 0.8)` y azar con semilla (cada frame es determinista). |
| `src/components/` | Contenedor de escena con transiciones, texto cinético, contadores, grano y viñeta. |
| `src/three/` | La Dra. Lia, la cruz del logo y la constelación, en three.js. |
| `src/scenes/` | Las 10 escenas, de `S01Latido` a `S10Remate`. |
| `scripts/exportar.pl` | Exporta los datos del motor a `src/data/`. |
| `scripts/sintetizar-audio.mjs` | Banda sonora original sintetizada por código, sin muestras externas. |
| `scripts/fotogramas.mjs` | Saca fotogramas sueltos para revisar sin renderizar todo. |

## Guion

| Tiempo | Escena |
|---|---|
| 0:00 | Un latido se vuelve electrocardiograma y luego la frase "Me duele la cabeza." |
| 0:04 | La frase completa del paciente se convierte en hechos Prolog. |
| 0:10 | La cruz voxel se arma y aparece el logotipo MediLog. |
| 0:15 | La Dra. Lia se construye voxel a voxel: escucha, pregunta, razona. |
| 0:23 | La base de conocimiento como constelación, con sus cifras. |
| 0:32 | La fórmula MYCIN y la carrera de hipótesis de una consulta real. |
| 0:43 | Alarma: fiebre + rigidez de nuca lleva el triage a emergencia. |
| 0:49 | La explicación del "por qué" y las cifras de validación. |
| 0:56 | Cierre con la Dra. Lia, el logotipo y el aviso médico. |
| 1:03 | Remate: la cruz late una vez. |

## Fuentes y licencias

- Fraunces, Geist y Geist Mono vienen de los paquetes `@fontsource` (SIL Open Font License) y se copiaron a `public/fonts/`.
- La música y los efectos se sintetizan en `scripts/sintetizar-audio.mjs`; no hay audio de terceros.
- Remotion tiene su propia licencia: es gratuita para personas, equipos pequeños y proyectos sin fines de lucro. Ver [remotion.dev/license](https://www.remotion.dev/license).
