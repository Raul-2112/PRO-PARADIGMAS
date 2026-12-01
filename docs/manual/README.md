# Manual de usuario de MediLog

> MediLog es una **orientación** y no reemplaza la valoración de un profesional de la salud. En una emergencia, llama al **123**.

## 1. Requisitos

- **SWI-Prolog 9 o superior.** En Windows se instala con `winget install SWI-Prolog.SWI-Prolog`.
- **Google Chrome o Microsoft Edge de escritorio** para usar la voz y el micrófono. En otros navegadores y en el celular funciona con botones y texto.
- **Un micrófono**, solo si quieres hacer la consulta por voz.

## 2. Iniciar MediLog

Desde la carpeta del proyecto:

```sh
swipl backend/server.pl
```

Si `swipl` no está en el PATH de Windows, usa la ruta completa:

```sh
"C:\Program Files\swipl\bin\swipl.exe" backend/server.pl
```

Cuando aparezca `MediLog escuchando en http://localhost:8080`, abre esa dirección en Chrome o Edge.

Para usar otro puerto: `swipl backend/server.pl 9000`.

No hace falta internet: Three.js y jsPDF están copiados en `frontend/vendor`. Lo único que puede necesitar internet es el reconocimiento de voz del navegador.

## 3. Hacer una consulta

### 3.1 Tus datos

Llena tu edad, tu sexo y hace cuánto empezaron los síntomas.

Si aplica, marca también:

- embarazo;
- antecedentes (diabetes, hipertensión, asma…);
- si viajaste a una zona cálida o rural.

Estos datos cambian el razonamiento. Por ejemplo, la malaria solo se considera si viajaste a zona endémica, y la bronquiolitis solo en menores de 2 años.

### 3.2 ¿Qué sientes?

Tienes tres formas, y puedes combinarlas:

- **Escribir** con tus palabras: «tengo calentura y me duele detrás de los ojos».
- **Dictar** con el botón 🎙.
- **Tocar el mapa del cuerpo**: al tocar una región aparecen sus síntomas. Los botones de abajo muestran los síntomas generales, de piel, de espalda, de ánimo y sueño, y de exposiciones (viajes, comida, picaduras). También puedes buscar un síntoma por nombre.

Luego pulsa **Empezar consulta**.

### 3.3 Las preguntas de la Dra. Lia

En cada turno, la Dra. Lia hace la pregunta que más le ayuda a decidir. Puedes responder de tres formas:

- con los botones **Sí**, **No** o **No sé**;
- escribiendo («sí, un poco», «para nada») y pulsando Enter;
- con el botón 🎙.

Si quieres saber por qué te pregunta algo, pulsa **¿Por qué me preguntas eso?**.

Son máximo 20 preguntas; normalmente bastan menos de 10.

Mientras respondes, el panel **Hipótesis actuales** muestra cómo cambian las probabilidades.

### 3.4 Corregir una respuesta

En **Tus respuestas** cambia cualquier valor con su selector. El resultado se recalcula al instante, sin reiniciar la consulta.

### 3.5 Resultado

Verás:

- el **nivel de urgencia**:

  | Nivel | Qué hacer |
  |---|---|
  | Emergencia | Llama al 123 o ve a urgencias ahora |
  | Urgente | Busca atención antes de 24 horas |
  | Cita prioritaria | Pide una cita médica pronto |
  | Autocuidado | Cuídate en casa y consulta si empeoras |

- las **5 causas más probables**, con su porcentaje, los exámenes sugeridos, el especialista y los cuidados generales. Las enfermedades graves aparecen como «Sospecha de…».

Además puedes:

- pulsar **¿Cómo llegaste a este resultado?** para ver qué síntomas apoyan cada causa y cuáles la debilitan;
- pulsar **Descargar reporte PDF** para guardar o imprimir la consulta.

### 3.6 Señal de alarma

Si respondes que tienes un síntoma de alarma, la consulta se detiene: la pantalla se pone roja y la Dra. Lia te indica llamar al 123. Ejemplos de síntomas de alarma:

- dolor opresivo en el pecho;
- debilidad de un lado del cuerpo;
- fiebre con cuello rígido;
- labios hinchados.

## 4. Consulta por voz

1. Pulsa **🎙 Modo voz** y acepta el permiso del micrófono.
2. Habla cuando veas **● Escuchando…**. La Dra. Lia te preguntará:
   1. tu edad;
   2. si eres hombre o mujer;
   3. si estás embarazada (si aplica);
   4. hace cuántos días empezaron los síntomas;
   5. qué sientes.
3. Responde cada pregunta con «sí», «no» o «no sé». También puedes decir:
   - **«por qué»**, para saber por qué te pregunta algo;
   - **«repite»**, para que repita la pregunta.
4. Al final te lee el resultado y te ofrece explicar cómo llegó a él.

**Otros controles:**

- **🔊 Voz**: silencia o activa la voz. Los subtítulos siempre están visibles.
- **Ajustes de voz**: velocidad, tono y voz (se recomienda una voz en español de Colombia o latinoamericana).
- **3D / 2D**: cambia entre el avatar 3D y el 2D. Si tu equipo no soporta 3D, se usa el 2D automáticamente.

## 5. Historial

Para guardar una consulta:

1. Al terminar, pulsa **Guardar en mi historial**.
2. Escribe un **alias**. No uses tu nombre real ni tu documento.
3. Acepta el consentimiento (Ley 1581 de 2012).

Para ver tus consultas, pulsa **Mi historial** arriba a la derecha y escribe tu alias. Puedes ver el detalle de cada consulta o **borrarla** cuando quieras.

El historial se guarda en `backend/persist/historial.db`, en el mismo equipo del servidor.

## 6. Panel de administración

Entra a **Administración**, arriba a la derecha (`/admin.html`). Allí puedes:

- **Consultar la base**: las 115 enfermedades, con filtros por sistema y gravedad. Al hacer clic en una ves sus síntomas con los pesos MB y MD, el contexto, los exámenes y las fuentes.
- **Agregar un síntoma**:
  - id en minúsculas, por ejemplo `dolor_dental`;
  - etiqueta;
  - la pregunta que hará la Dra. Lia;
  - la zona del cuerpo;
  - sinónimos para el texto libre y la voz.
- **Agregar una enfermedad**:
  - id, CIE-10, nombre, sistema, gravedad y prevalencia;
  - al menos 4 síntomas, con su MB (cuánto sube la certeza si está presente) y su MD (cuánto baja si está ausente), entre 0 y 1;
  - exámenes, especialista, recomendaciones y fuente.
- **Borrar** lo que agregaste en el panel. La base original no se puede borrar desde aquí.

Lo nuevo se usa de inmediato en las consultas nuevas y se conserva al reiniciar el servidor.

## 7. Problemas frecuentes

| Problema | Solución |
|---|---|
| `swipl` no se reconoce | Usa la ruta completa `"C:\Program Files\swipl\bin\swipl.exe"` o agrega `C:\Program Files\swipl\bin` al PATH |
| «Address already in use» | Ya hay un servidor abierto en ese puerto: ciérralo o usa `swipl backend/server.pl 9000` |
| La Dra. Lia no habla | Revisa que **🔊 Voz** esté activa y el volumen del equipo; en Ajustes de voz elige una voz en español |
| El micrófono no funciona | Usa Chrome o Edge, permite el micrófono en el candado de la barra de direcciones y abre la página por `http://localhost` |
| El avatar se ve en 2D | Tu navegador no tiene WebGL activo; el 2D funciona igual |
| «La consulta no existe o expiró» | Pasaron más de 3 horas o se reinició el servidor: pulsa **Nueva consulta** |

## 8. Para el equipo de desarrollo

```sh
swipl -g run_tests -t halt backend/tests/test_motor.pl   # 42 pruebas plunit
swipl casos/validar.pl                                   # banco de 40 casos → casos/resultados.md
```
