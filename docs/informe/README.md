# Informe técnico de MediLog

Asistente médico con avatar en Prolog. Proyecto final de Paradigmas de Programación, diciembre de 2026.

> MediLog orienta; no diagnostica con validez médica. Los porcentajes son estimaciones del modelo, no probabilidades clínicas.

## 1. Resumen

MediLog es un sistema experto en SWI-Prolog. Entrevista al usuario por voz o con botones, razona con factores de certeza estilo MYCIN y entrega:

- las 5 enfermedades más probables, con su porcentaje;
- un nivel de urgencia de 4 niveles;
- una explicación de cada conclusión.

Lo presenta un avatar 3D, la "Dra. Lia", con un respaldo en 2D.

| Indicador | Meta del alcance | Obtenido |
|---|---|---|
| Enfermedades en la base | ≥ 115, en 14 sistemas | 115, en 14 sistemas, cada una con CIE-10 y al menos 4 síntomas |
| Síntomas | ~300 | 220 síntomas, con sinónimos para texto libre y voz |
| Señales de alarma | ~25 | 27 reglas y 19 preguntas de tamizaje |
| Casos clínicos | ≥ 30 | 40 casos |
| Enfermedad correcta en el top 3 | ≥ 80 % | 100 % (33/33) |
| Casos de alarma en emergencia | 100 % | 100 % (7/7) |
| Preguntas por consulta | promedio ≤ 12, máximo 20 | promedio 4,6; máximo 17 |
| Respuesta del motor | < 1 s por pregunta | milisegundos (la prueba exige < 1 s) |
| Pruebas unitarias (`plunit`) | — | 42/42 |

Las cifras de validación salen de `swipl casos/validar.pl`, que escribe el detalle en [`casos/resultados.md`](../../casos/resultados.md).

## 2. Arquitectura

```
┌──────────────────────── Navegador ────────────────────────┐
│ index.html / admin.html                                    │
│ app.js (estados de la consulta) · voz.js (Web Speech API)  │
│ avatar3d.js (Three.js) · avatar2d.js (SVG)                 │
│ mapa_cuerpo.js · reporte.js (jsPDF) · api.js               │
└───────────────┬────────────────────────────────────────────┘
                │ JSON (mismo origen, sin CORS)
┌───────────────▼──────────── SWI-Prolog ───────────────────┐
│ server.pl (library(http)) → api.pl                         │
│ motor/: sesion · certeza · entrevista · alarmas · triage   │
│         explicacion · texto                                │
│ kb/: 14 archivos por sistema + sintomas + alarmas_kb       │
│ persist/: historial.db y kb_custom.db (library(persistency))│
└────────────────────────────────────────────────────────────┘
```

El navegador solo muestra, habla y escucha. **Toda decisión médica la toma Prolog**: qué preguntar, cuándo parar, el diagnóstico diferencial, el triage y las alarmas.

El estado de cada consulta vive en la base dinámica con `assert` y `retract`:

- `consulta/2`, `paciente/3`, `respuesta/3`, `pregunta_hecha/2` y `pregunta_actual/2`;
- las consultas se borran a las 3 horas.

El CF se **recalcula desde cero en cada turno** a partir de las respuestas. Por eso:

- corregir una respuesta no exige reiniciar la consulta (RF10);
- la explicación siempre coincide con el resultado.

## 3. Base de conocimiento

Hay un archivo `.pl` por sistema del cuerpo. Todos los predicados son `dynamic` (el panel de administración agrega hechos en ejecución) y `multifile`.

```prolog
enfermedad(dengue, 'A90', 'Dengue', infecciosas, moderada, alta).   % gravedad, prevalencia
sintoma_de(dengue, fiebre, 0.70, 0.60).            % MB si está presente, MD si está ausente
contexto(dengue, viaje(zona_endemica), suma(0.20)). % requiere | excluye | suma(W)
examen(dengue, 'Hemograma con recuento de plaquetas').
especialista(dengue, 'Medicina general').
recomendacion(dengue, 'Hidratación abundante y reposo.').
fuente(dengue, 'MinSalud Colombia, Guía de práctica clínica de dengue').
```

| Sistema | Enfermedades | Sistema | Enfermedades |
|---|---|---|---|
| Infecciosas y tropicales | 14 | Endocrino y metabólico | 8 |
| Respiratorio | 12 | Musculoesquelético | 8 |
| Digestivo | 12 | Ojos, oídos, nariz y garganta | 7 |
| Piel | 10 | Urinario y renal | 6 |
| Cardiovascular | 8 | Salud de la mujer | 6 |
| Neurológico | 8 | Pediatría | 6 |
| Salud mental (tamizaje) | 5 | Alergias e intoxicaciones | 5 |

### Catálogo de síntomas

Cada síntoma está definido así:

```prolog
sintoma(Id, Etiqueta, Pregunta, Zona).
sinonimo(Id, Frase).
```

- La **zona** organiza el mapa del cuerpo.
- Los **sinónimos** permiten reconocer texto libre y voz, por ejemplo: "calentura" → `fiebre`, "me aprieta el pecho" → `dolor_pecho_opresivo`.
- El texto se normaliza: minúsculas, sin tildes y comparación por palabras completas.

### Contexto del paciente

Las condiciones de contexto son:

- edad (`edad_min/1`, `edad_max/1`);
- sexo y embarazo;
- viajes (`zona_endemica`, `zona_rural`);
- antecedentes;
- duración de los síntomas (`duracion_min/1`, `duracion_max/1`);
- temporada de lluvias.

Cada condición puede tener uno de tres efectos:

- **requiere**: la enfermedad se descarta si no se cumple. Por ejemplo, la malaria requiere viaje a zona endémica, la bronquiolitis requiere menos de 2 años y la hiperplasia prostática requiere sexo masculino y 45 años o más.
- **excluye**: la enfermedad se descarta si se cumple. Por ejemplo, el resfriado se descarta si los síntomas duran más de 14 días.
- **suma(W)**: la condición suma evidencia a favor, como un síntoma presente. Por ejemplo, el antecedente de asma suma 0.40 al asma.

## 4. Motor de inferencia

### 4.1 Factores de certeza (MYCIN)

Para cada enfermedad *d*:

```
MB₀ = prior(prevalencia)              alta 0.10 · media 0.05 · baja 0.02
MB  ← MB + w·(1 − MB)                 por cada síntoma presente y cada contexto suma(w) que se cumple
MD  ← MD + w·(1 − MD)                 por cada síntoma ausente con MD = w > 0
CF  = max(0, MB − MD)
```

La combinación `MB₁ + MB₂(1 − MB₁)` es conmutativa y asociativa, así que el orden de las respuestas no cambia el resultado.

Las respuestas "no sé" no suman ni restan.

### 4.2 Encadenamiento hacia adelante y hacia atrás

- **Hacia adelante**: una enfermedad es hipótesis si al menos uno de sus síntomas está presente y el contexto no la descarta. El ranking ordena las hipótesis por CF y toma las 5 primeras.
- **Hacia atrás**: si el líder supera 0.60, el motor intenta confirmarlo preguntando su síntoma de mayor peso aún no preguntado.

### 4.3 Entrevista dinámica

En cada turno, `siguiente_pregunta/3` elige la pregunta en este orden:

1. **Tamizaje de alarma**: si sus disparadores se cumplen, por ejemplo fiebre + dolor de cabeza → ¿rigidez de nuca?
2. **Hacia atrás**: si el líder supera 0.60, el síntoma de mayor peso del líder.
3. **Separar a los dos primeros**: si el líder supera 0.80 sin ventaja suficiente, el síntoma que más separa a las 2 primeras hipótesis. Si no queda ninguno, la entrevista termina.
4. **Discriminación general**: el síntoma que más separa a las 5 hipótesis principales:

```
score(S) = Σ_d CF_d · |w(d,S) − w̄(S)|  +  0.1 · Σ_d CF_d · w(d,S)
```

El primer término premia los síntomas cuyo peso difiere entre hipótesis (separan). El segundo término desempata a favor de los síntomas que confirman las hipótesis más probables.

### 4.4 Criterio de parada y verificación de seguridad

La entrevista se detiene en cualquiera de estos casos:

- se activó una alarma;
- tras al menos 3 preguntas, el líder supera 0.80 y le saca 0.20 al segundo;
- se llegó a 20 preguntas;
- no quedan preguntas útiles.

**Verificación de seguridad (`pregunta_seguridad/2`).** Antes de dar el resultado, el motor busca alarmas a las que solo les falta un síntoma no preguntado y que ya tienen al menos un síntoma presente, y hace esa pregunta.

Esta regla surgió de la validación. En el caso del golpe de calor, el líder ya superaba el umbral con la queja inicial. Sin la regla, el sistema concluía sin preguntar por la fiebre alta, que completaba la alarma.

### 4.5 Señales de alarma y tamizaje

Las 27 reglas tienen esta forma:

```prolog
alarma(Id, Condiciones, Mensaje, emergencia).
```

Las condiciones son síntomas o `ctx(C)` (contexto), por ejemplo:

```prolog
alarma(preeclampsia, [ctx(embarazo), dolor_cabeza, vision_borrosa], ...).
```

Cubren:

- dolor de pecho e infarto con irradiación;
- dificultad respiratoria grave;
- ACV (debilidad de un lado, dificultad para hablar);
- meningitis, convulsiones, pérdida de conciencia y confusión;
- anafilaxia y golpe de calor;
- sangrado digestivo y abdomen agudo;
- dengue grave y cetoacidosis;
- embolia pulmonar, crisis hipertensiva y bebé con dificultad respiratoria;
- sangrado o preeclampsia en el embarazo;
- riesgo suicida.

Una alarma activa interrumpe la entrevista en cualquier momento y fuerza el nivel **emergencia**.

### 4.6 Triage en 4 niveles

Los niveles, de mayor a menor, son: emergencia (123) > urgente (< 24 h) > cita prioritaria > autocuidado.

El nivel es el máximo entre:

- la alarma activa;
- la gravedad de las hipótesis relevantes: las 3 primeras con CF ≥ 0.30 **y** CF ≥ 75 % del CF del líder.

La gravedad se traduce así:

| Gravedad | Nivel |
|---|---|
| leve | autocuidado |
| moderada | cita prioritaria |
| alta | urgente |
| crítica | urgente como mínimo, presentada como "sospecha" |

La condición relativa al líder también salió de la calibración. Sin ella, una varicela clara subía a "urgente" porque la fiebre activaba la pielonefritis con un CF muy inferior.

### 4.7 Explicación

- **"¿Por qué me preguntas eso?"** (`porque/2`): dice si es una pregunta de seguridad o qué hipótesis ayuda a distinguir.
- **"¿Cómo llegaste a este resultado?"** (`explicacion_consulta/2`): muestra, por enfermedad, el MB, el MD y el CF; los síntomas a favor y en contra con su peso; y el contexto aplicado.

## 5. Interfaz y avatar

### 5.1 Pantalla de consulta

- **Datos del paciente**: edad, sexo, embarazo, duración, antecedentes y viajes.
- **Síntomas iniciales** por tres vías: texto libre, dictado por voz, o el **mapa del cuerpo** (SVG con regiones que filtran el catálogo por zona).
- **Preguntas**: botones Sí / No / No sé; también se puede responder con texto libre o por voz, y el backend interpreta "sí, un poco", "para nada", "no sé"…
- **Panel lateral** con las hipótesis en vivo y las respuestas, que se pueden corregir con un selector (RF10).
- **Resultado**: top 5 con barras, triage, exámenes, especialista, cuidados y explicación; reporte PDF (jsPDF, RF11); guardado en el historial con consentimiento (RF12).

### 5.2 Avatar

El avatar 3D usa Three.js con geometría propia (cabeza, ojos, gafas, cejas, boca, bata, estetoscopio y brazo). Tiene:

- respiración y parpadeo;
- un estado por momento de la consulta: saluda con la mano, inclina la cabeza al escuchar, mira hacia arriba al pensar, frunce las cejas, asiente al despedirse.

Si WebGL no está disponible, se usa el avatar 2D en SVG, que tiene la misma interfaz (`setEstado`, `boca`).

### 5.3 Voz

- **Hablar**: `speechSynthesis` con voz en español; se prefiere es-CO y luego otras voces latinas. La velocidad, el tono y la voz se pueden configurar.
- **Sincronización de labios**: la boca se abre y se cierra con los eventos `boundary` de cada palabra. Si la voz no emite esos eventos, hay una animación de respaldo.
- **Escuchar**: `SpeechRecognition` con `lang = es-CO`, disponible en Chrome y Edge.
- **Sonidos**: generados con Web Audio para el saludo, el micrófono, el procesamiento, el aviso y la alarma.

**Modo voz.** Toda la consulta se hace hablando:

1. edad, sexo, embarazo y días de evolución;
2. qué siente;
3. cada pregunta (puede decir "por qué" o "repite");
4. lectura del resultado y explicación si la pide.

Si falla el micrófono, el sistema vuelve a los botones. Los subtítulos y el botón de silencio están siempre disponibles.

## 6. Persistencia

`library(persistency)` usa un archivo por módulo; por eso `historial` y `kb_custom` son módulos propios.

- **Historial** (`persist/historial.pl`):
  - se guarda solo con consentimiento explícito y bajo un alias, no con nombre ni documento;
  - se puede consultar y borrar (derecho de supresión, Ley 1581 de 2012).
- **KB del panel** (`persist/kb_custom.pl`):
  - al crear una enfermedad o un síntoma se validan las mismas reglas que las pruebas de la KB;
  - se persiste y se agrega con `assertz` a los predicados dinámicos, así que el motor lo usa de inmediato;
  - al arrancar, se recarga;
  - la base de los archivos `.pl` es de solo lectura desde el panel.

## 7. Pruebas y validación

### Pruebas unitarias

`swipl -g run_tests -t halt backend/tests/test_motor.pl` ejecuta 42 pruebas en 6 grupos:

- **kb**: estructura de la base (≥ 4 síntomas, síntomas existentes, pesos en rango, CIE-10, examen, especialista, recomendación, fuente, ids únicos, 14 sistemas, ≥ 115 enfermedades, ≥ 25 alarmas, sin síntomas huérfanos).
- **certeza**: la fórmula MYCIN, la evidencia en contra y la corrección.
- **alarmas**: alarmas con contexto de embarazo, tamizaje, verificación de seguridad y riesgo suicida.
- **contexto**: `requiere`, `excluye`, `suma`, duración y triage relativo.
- **entrevista**: el límite de 20 preguntas, `porque` y el texto libre.
- **validacion**: el banco de casos completo (top 3 ≥ 80 %, alarmas 100 %, promedio ≤ 12, máximo ≤ 20) y un tiempo menor a 1 s por paso.

### Banco de casos

`casos/casos_clinicos.pl` tiene 40 casos ficticios: 33 diagnósticos y 7 alarmas. La simulación de `casos/validar.pl` funciona así:

- los 2 primeros síntomas del caso son la queja inicial;
- el motor pregunta;
- el "paciente" responde "sí" a los síntomas del caso y "no" a todo lo demás.

### Calibración

La primera corrida ya daba 100 % en el top 3, pero tenía tres fallas:

1. muchas consultas terminaban con **0 preguntas**;
2. un caso de alarma (golpe de calor) **no llegaba a emergencia**;
3. el triage **sobrestimaba** la urgencia en 12 de 40 casos.

Cambios:

- mínimo de 3 preguntas de confirmación;
- verificación de seguridad antes del resultado (§4.4);
- discriminación entre los 2 primeros cuando el líder ya está seguro (§4.3);
- triage relativo al líder (§4.6);
- se bajó el peso de un síntoma de una enfermedad (estreñimiento funcional) que competía de más.

Resultado final: 100 % en el top 3, 100 % de las alarmas en emergencia, 40/40 en el triage esperado y un promedio de 4,6 preguntas.

**Limitación de la validación.** Los casos los escribió el equipo a partir de las mismas fuentes que la base, y el paciente simulado responde sin errores ni ambigüedad. Por eso los porcentajes son optimistas frente a usuarios reales. Se recomienda que un profesional de la salud revise los casos y los pesos.

## 8. Limitaciones y fuera del alcance

- Los porcentajes son estimaciones del modelo, no probabilidades clínicas. Los pesos los fijó el equipo; no se entrenaron con datos.
- No formula medicamentos ni dosis, ni lee exámenes o imágenes. La salud mental solo tiene tamizaje y remisión.
- Las enfermedades sin síntomas propios (dislipidemia, ovario poliquístico) se presentan como "requiere estudio".
- El reconocimiento de voz depende del navegador (Chrome o Edge) y de la conexión del servicio de voz del navegador.
- El panel de administración no tiene autenticación: está pensado para uso local en la demo.

## 9. Fuentes

Ver [`docs/fuentes.md`](../fuentes.md): la tabla de fuentes por enfermedad se genera desde los hechos `fuente/2` de la base de conocimiento. Las fuentes principales son las guías del Ministerio de Salud de Colombia, el INS, la OMS y guías de sociedades científicas (CDC, NICE, ESC, ADA, IDSA, GINA, GOLD, entre otras).
