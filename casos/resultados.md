# Resultados de la validación con casos clínicos

Generado por `swipl casos/validar.pl`. Los 2 primeros síntomas de cada caso son la queja inicial; el resto se descubre con las preguntas del motor.

| Caso | Esperada | Posición | Top 3 obtenido | Triage esperado | Triage obtenido | Fin | Preguntas |
|---|---|---|---|---|---|---|---|
| c01 | dengue | 1 | dengue, chikungunya, leptospirosis | cita_prioritaria | cita_prioritaria | resultado | 10 |
| c08 | chikungunya | 1 | chikungunya, dengue, fiebre_tifoidea | cita_prioritaria | cita_prioritaria | resultado | 6 |
| c09 | malaria | 1 | malaria, dengue, gripe | urgente | urgente | resultado | 10 |
| c19 | varicela | 1 | varicela, dengue, gripe | autocuidado | autocuidado | resultado | 7 |
| c02 | gripe | 1 | gripe, dengue, leptospirosis | autocuidado | autocuidado | resultado | 13 |
| c03 | resfriado | 1 | resfriado, faringitis_viral, rinitis_alergica | autocuidado | autocuidado | resultado | 5 |
| c10 | covid19 | 1 | covid19, gripe, dengue | cita_prioritaria | cita_prioritaria | resultado | 9 |
| c11 | neumonia | 1 | neumonia, bronquitis_aguda, tromboembolismo_pulmonar | urgente | urgente | resultado | 17 |
| c12 | asma | 1 | asma, rinitis_alergica, covid19 | cita_prioritaria | cita_prioritaria | resultado | 5 |
| c13 | tuberculosis | 1 | tuberculosis, dengue, gripe | urgente | urgente | resultado | 5 |
| c04 | gastroenteritis | 1 | gastroenteritis, apendicitis, parasitosis | autocuidado | autocuidado | resultado | 6 |
| c14 | apendicitis | 1 | apendicitis, parasitosis, colon_irritable | urgente | urgente | resultado | 3 |
| c15 | reflujo | 1 | reflujo, covid19, asma | autocuidado | autocuidado | resultado | 3 |
| c16 | colecistitis | 1 | colecistitis, intoxicacion_alimentaria, gastroenteritis | urgente | urgente | resultado | 4 |
| c05 | migrana | 1 | migrana, meningitis, cefalea_tensional | autocuidado | autocuidado | resultado | 4 |
| c17 | infeccion_urinaria | 1 | infeccion_urinaria, diabetes_t1, diabetes_t2 | autocuidado | autocuidado | resultado | 3 |
| c18 | calculos_renales | 1 | calculos_renales, intoxicacion_alimentaria, gastroenteritis | cita_prioritaria | cita_prioritaria | resultado | 4 |
| c38 | hiperplasia_prostatica | 1 | hiperplasia_prostatica, prostatitis | autocuidado | autocuidado | resultado | 3 |
| c20 | herpes_zoster | 1 | herpes_zoster, reaccion_picadura, dermatitis_contacto | cita_prioritaria | cita_prioritaria | resultado | 3 |
| c21 | conjuntivitis | 1 | conjuntivitis, zika, rinitis_alergica | autocuidado | autocuidado | resultado | 3 |
| c40 | amigdalitis | 1 | amigdalitis, faringitis_viral, escarlatina | autocuidado | autocuidado | resultado | 7 |
| c22 | otitis_media | 1 | otitis_media, dengue, gripe | autocuidado | autocuidado | resultado | 7 |
| c23 | bronquiolitis | 1 | bronquiolitis, bronquitis_aguda, asma | cita_prioritaria | cita_prioritaria | resultado | 6 |
| c39 | deshidratacion_infantil | 1 | deshidratacion_infantil, gastroenteritis, parasitosis | urgente | urgente | resultado | 4 |
| c24 | lumbalgia | 1 | lumbalgia, pielonefritis | autocuidado | autocuidado | resultado | 3 |
| c25 | gota | 1 | gota, esguince, tendinitis | cita_prioritaria | cita_prioritaria | resultado | 3 |
| c37 | esguince | 1 | esguince | autocuidado | autocuidado | resultado | 3 |
| c26 | hipotiroidismo | 1 | hipotiroidismo, estrenimiento_funcional, dermatitis_atopica | autocuidado | autocuidado | resultado | 3 |
| c27 | diabetes_t2 | 1 | diabetes_t2, dislipidemia, infeccion_urinaria | cita_prioritaria | cita_prioritaria | resultado | 3 |
| c29 | candidiasis_vaginal | 1 | candidiasis_vaginal, uretritis, vaginosis | autocuidado | autocuidado | resultado | 3 |
| c28 | depresion | 1 | depresion, insomnio, fibromialgia | cita_prioritaria | cita_prioritaria | resultado | 7 |
| c36 | insomnio | 1 | insomnio, estres, ansiedad | autocuidado | autocuidado | resultado | 3 |
| c35 | intoxicacion_alimentaria | 1 | intoxicacion_alimentaria, gastroenteritis, colecistitis | autocuidado | autocuidado | resultado | 6 |
| c06 | ninguna | — | meningitis, dengue, gripe | emergencia | emergencia | emergencia | 1 |
| c07 | ninguna | — | infarto | emergencia | emergencia | emergencia | 0 |
| c30 | ninguna | — | acv, paralisis_facial | emergencia | emergencia | emergencia | 0 |
| c31 | ninguna | — | anafilaxia, urticaria, alergia_alimentaria | emergencia | emergencia | emergencia | 0 |
| c32 | ninguna | — | preeclampsia, migrana, cefalea_tensional | emergencia | emergencia | emergencia | 0 |
| c33 | ninguna | — | depresion, fibromialgia | emergencia | emergencia | emergencia | 1 |
| c34 | ninguna | — | golpe_calor, chikungunya, sarampion | emergencia | emergencia | emergencia | 1 |

## Métricas

| Criterio | Meta | Obtenido | ¿Cumple? |
|---|---|---|---|
| Enfermedad correcta en el top 3 | ≥ 80 % | 33/33 (100.0 %) | Sí |
| Casos de alarma en emergencia | 100 % | 7/7 (100.0 %) | Sí |
| Promedio de preguntas | ≤ 12 | 4.60 | Sí |
| Máximo de preguntas | ≤ 20 | 17 | Sí |
| Triage igual al esperado (informativo) | — | 40/40 (100.0 %) | — |
