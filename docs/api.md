# Contrato de la API JSON de MediLog

Congelado el 26 de noviembre de 2026; ampliado en la fase 3 con historial, administración y respuesta libre (sin cambiar las rutas originales). El servidor (`backend/server.pl`) sirve la API y el frontend desde el mismo origen, `http://localhost:8080`.

## Consulta

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| POST | `/api/consulta` | `{}` | `{id}` |
| GET | `/api/consulta/{id}` | — | `paso` |
| POST | `/api/consulta/{id}/paciente` | `{edad, sexo:"f"\|"m", embarazo, duracion, antecedentes[], viajes[]}` | `paso` |
| POST | `/api/consulta/{id}/sintomas` | `{ids?:[...], texto?:"..."}` | `paso` |
| POST | `/api/consulta/{id}/respuesta` | `{sintoma, valor:"si"\|"no"\|"nose"}` | `paso` |
| PUT | `/api/consulta/{id}/respuesta` | igual (corrige sin reiniciar, RF10) | `paso` |
| POST | `/api/consulta/{id}/texto` | `{texto}` (respuesta libre por voz o texto) | `{valor:"si"\|"no"\|"nose"\|null, sintomas[]}` |
| GET | `/api/consulta/{id}/porque` | — | `{sintoma, texto, hipotesis_que_separa[]}` |
| GET | `/api/consulta/{id}/explicacion` | — | `{enfermedades:[{id, nombre, cf, mb, md, a_favor[], en_contra[], contexto[]}], respuestas[]}` |
| GET | `/api/sintomas` | — | `[{id, etiqueta, zona}]` |

Datos del paciente:

- `duracion`: días desde que empezaron los síntomas (número).
- `antecedentes`: `diabetes`, `hipertension`, `asma`, `tabaquismo`, `obesidad`, `cardiopatia`, `alergias`, `inmunosupresion`.
- `viajes`: `zona_endemica`, `zona_rural`.
- `temporada` (opcional, `lluvias` o `seca`): si no se envía, sale de la fecha (lluvias en abril-mayo y octubre-noviembre).

Las consultas viven en memoria y se borran a las 3 horas.

## Historial (RF12)

Solo se guarda con consentimiento explícito (Ley 1581 de 2012). Se identifica con un alias, nunca con nombre o documento.

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| POST | `/api/historial` | `{consulta, alias, consentimiento:true}` | `{ok, id, alias}` |
| GET | `/api/historial?alias=...` | — | `[{id, fecha, alias, triage, principal}]` (más reciente primero) |
| GET | `/api/historial/{id}` | — | `{id, fecha, alias, resumen:{paciente, respuestas[], hipotesis[], triage, alarma}}` |
| DELETE | `/api/historial/{id}` | — | `{ok}` (derecho de supresión) |

## Administración (RF13)

Lo creado aquí se guarda en `backend/persist/kb_custom.db` y se carga al arrancar. Solo se puede borrar lo creado en el panel; la base de los archivos `.pl` es de solo lectura. El panel no tiene autenticación: está pensado para uso local en la demo.

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| GET | `/api/admin/resumen` | — | `{enfermedades, sintomas, alarmas, enfermedades_custom, sintomas_custom, por_sistema[], sistemas[], zonas[]}` |
| GET | `/api/admin/enfermedades` | — | `[enfermedad]` |
| GET | `/api/admin/enfermedades/{id}` | — | `enfermedad` |
| POST | `/api/admin/enfermedades` | ver abajo | `enfermedad` (201) |
| DELETE | `/api/admin/enfermedades/{id}` | — | `{ok}` |
| GET | `/api/admin/sintomas` | — | `[{id, etiqueta, pregunta, zona, custom, usos}]` |
| POST | `/api/admin/sintomas` | `{id, etiqueta, pregunta, zona, sinonimos[]}` | `{ok}` (201) |
| DELETE | `/api/admin/sintomas/{id}` | — | `{ok}` (solo si ninguna enfermedad lo usa) |

Cuerpo para crear una enfermedad (se validan las mismas reglas que las pruebas de la KB: al menos 4 síntomas existentes, pesos entre 0 y 1, CIE-10, examen y especialista):

```json
{
  "id": "hepatitis_b", "cie10": "B16", "nombre": "Hepatitis B aguda",
  "sistema": "infecciosas", "gravedad": "moderada", "prevalencia": "baja",
  "sintomas": [{"id": "ictericia", "mb": 0.6, "md": 0.3}, {"id": "orina_oscura", "mb": 0.4, "md": 0.1},
               {"id": "cansancio", "mb": 0.2, "md": 0}, {"id": "nauseas", "mb": 0.2, "md": 0}],
  "examenes": ["HBsAg y pruebas hepáticas"], "especialista": "Medicina general",
  "recomendaciones": ["No tomes alcohol."], "fuente": "OMS, Hepatitis B"
}
```

## Objeto `paso`

```json
{
  "tipo": "inicio | pregunta | resultado | emergencia",
  "pregunta": {"sintoma": "fiebre", "etiqueta": "Fiebre", "texto": "¿Has tenido fiebre...?"},
  "hipotesis": [{
    "id": "dengue", "nombre": "Dengue", "cie10": "A90", "cf": 0.62,
    "gravedad": "moderada", "sospecha": false,
    "examenes": ["..."], "especialista": "...", "recomendaciones": ["..."]
  }],
  "triage": "emergencia | urgente | cita_prioritaria | autocuidado",
  "alarma": {"id": "dolor_pecho", "mensaje": "..."},
  "estado_avatar": "saludo | hablando | preocupada | emergencia | despedida",
  "num_pregunta": 7
}
```

- `inicio`: todavía no hay síntomas reconocidos.
- `pregunta` y `alarma` son `null` cuando no aplican.
- `hipotesis` lista hasta 5 elementos, ordenados por CF de mayor a menor.
- `sospecha` es `true` para las enfermedades de gravedad crítica: no se "diagnostican", se remiten.

Errores: `{error: "mensaje"}` con estado 400, 404 o 500.
