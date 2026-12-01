:- encoding(utf8).
% Sistema: pediatría (6)
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Bronquiolitis
enfermedad(bronquiolitis, 'J21', 'Bronquiolitis', pediatria, moderada, alta).
sintoma_de(bronquiolitis, sibilancias,        0.55, 0.40).
sintoma_de(bronquiolitis, respiracion_rapida, 0.50, 0.30).
sintoma_de(bronquiolitis, tos,                0.35, 0.50).
sintoma_de(bronquiolitis, congestion_nasal,   0.35, 0.10).
sintoma_de(bronquiolitis, rechazo_alimento,   0.25, 0.00).
sintoma_de(bronquiolitis, fiebre,             0.10, 0.00).
contexto(bronquiolitis, edad_max(2), requiere).
examen(bronquiolitis, 'Diagnóstico clínico; saturación de oxígeno').
especialista(bronquiolitis, 'Pediatría').
recomendacion(bronquiolitis, 'Lavados nasales con suero antes de comer, tomas pequeñas y frecuentes; vigila cómo respira.').
recomendacion(bronquiolitis, 'Ve a urgencias si respira muy rápido, se le hunden las costillas o deja de comer.').
fuente(bronquiolitis, 'MinSalud Colombia, Guía de práctica clínica de bronquiolitis').

% ---------------------------------------------------------------- Mano-pie-boca
enfermedad(mano_pie_boca, 'B08.4', 'Enfermedad mano-pie-boca', pediatria, leve, media).
sintoma_de(mano_pie_boca, ampollas_manos_pies, 0.80, 0.70).
sintoma_de(mano_pie_boca, llagas_boca,         0.60, 0.40).
sintoma_de(mano_pie_boca, fiebre,              0.25, 0.05).
sintoma_de(mano_pie_boca, rechazo_alimento,    0.20, 0.00).
sintoma_de(mano_pie_boca, contacto_enfermo,    0.15, 0.00).
contexto(mano_pie_boca, edad_max(10), requiere).
examen(mano_pie_boca, 'Diagnóstico clínico').
especialista(mano_pie_boca, 'Pediatría o Medicina general').
recomendacion(mano_pie_boca, 'Líquidos fríos, comidas blandas y lavado de manos; no va al jardín hasta que no tenga fiebre.').
fuente(mano_pie_boca, 'CDC, Hand, Foot, and Mouth Disease: Clinical Overview').

% ---------------------------------------------------------------- Deshidratación infantil
enfermedad(deshidratacion_infantil, 'E86', 'Deshidratación infantil', pediatria, alta, media).
sintoma_de(deshidratacion_infantil, orina_escasa,   0.55, 0.40).
sintoma_de(deshidratacion_infantil, boca_seca,      0.50, 0.30).
sintoma_de(deshidratacion_infantil, ojos_hundidos,  0.50, 0.10).
sintoma_de(deshidratacion_infantil, diarrea,        0.30, 0.10).
sintoma_de(deshidratacion_infantil, vomito,         0.25, 0.05).
sintoma_de(deshidratacion_infantil, sed_excesiva,   0.20, 0.00).
sintoma_de(deshidratacion_infantil, vomito_persistente, 0.35, 0.00).
contexto(deshidratacion_infantil, edad_max(5), requiere).
examen(deshidratacion_infantil, 'Valoración clínica del grado de deshidratación').
especialista(deshidratacion_infantil, 'Pediatría; Urgencias si no recibe líquidos').
recomendacion(deshidratacion_infantil, 'Suero de rehidratación oral con cuchara o jeringa, poquito y seguido; no suspendas la leche materna.').
fuente(deshidratacion_infantil, 'OMS/UNICEF, Atención Integrada a las Enfermedades Prevalentes de la Infancia (AIEPI)').

% ---------------------------------------------------------------- Otitis media
enfermedad(otitis_media, 'H66', 'Otitis media aguda', pediatria, leve, alta).
sintoma_de(otitis_media, dolor_oido,       0.65, 0.60).
sintoma_de(otitis_media, jalarse_oreja,    0.45, 0.10).
sintoma_de(otitis_media, fiebre,           0.30, 0.10).
sintoma_de(otitis_media, oido_tapado,      0.25, 0.05).
sintoma_de(otitis_media, congestion_nasal, 0.20, 0.00).
sintoma_de(otitis_media, secrecion_oido,   0.20, 0.00).
contexto(otitis_media, edad_max(12), suma(0.15)).
examen(otitis_media, 'Otoscopia').
especialista(otitis_media, 'Pediatría o Medicina general').
recomendacion(otitis_media, 'Acetaminofén para el dolor; consulta para valorar si necesita antibiótico.').
fuente(otitis_media, 'AAP, Clinical Practice Guideline: Acute Otitis Media').

% ---------------------------------------------------------------- Crup
enfermedad(crup, 'J05.0', 'Crup (laringotraqueítis)', pediatria, moderada, media).
sintoma_de(crup, tos_perruna,      0.80, 0.70).
sintoma_de(crup, estridor,         0.50, 0.10).
sintoma_de(crup, ronquera,         0.35, 0.05).
sintoma_de(crup, fiebre,           0.15, 0.00).
sintoma_de(crup, congestion_nasal, 0.15, 0.00).
contexto(crup, edad_max(6), requiere).
examen(crup, 'Diagnóstico clínico').
especialista(crup, 'Pediatría; Urgencias si hace ruido al respirar en reposo').
recomendacion(crup, 'Mantén al niño tranquilo y en brazos; el aire frío de la noche puede aliviarlo.').
fuente(crup, 'Alberta Medical Association, Guideline for the Diagnosis and Management of Croup').

% ---------------------------------------------------------------- Escarlatina
enfermedad(escarlatina, 'A38', 'Escarlatina', pediatria, moderada, baja).
sintoma_de(escarlatina, erupcion_aspera, 0.75, 0.60).
sintoma_de(escarlatina, lengua_fresa,    0.55, 0.10).
sintoma_de(escarlatina, dolor_garganta,  0.40, 0.30).
sintoma_de(escarlatina, fiebre,          0.30, 0.20).
sintoma_de(escarlatina, erupcion,        0.25, 0.40).
sintoma_de(escarlatina, placas_amigdalas,0.20, 0.00).
contexto(escarlatina, edad_max(15), requiere).
examen(escarlatina, 'Prueba rápida o cultivo para estreptococo').
especialista(escarlatina, 'Pediatría o Medicina general').
recomendacion(escarlatina, 'Consulta: necesita antibiótico. Puede volver al colegio 24 horas después de iniciarlo.').
fuente(escarlatina, 'CDC, Scarlet Fever: Clinical Overview').
