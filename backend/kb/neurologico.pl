:- encoding(utf8).
% Sistema: neurológico (8)
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Migraña
enfermedad(migrana, 'G43', 'Migraña', neurologico, leve, media).
sintoma_de(migrana, dolor_cabeza,          0.50, 0.70).
sintoma_de(migrana, dolor_cabeza_pulsatil, 0.60, 0.10).
sintoma_de(migrana, sensibilidad_luz,      0.45, 0.05).
sintoma_de(migrana, aura_visual,           0.50, 0.00).
sintoma_de(migrana, nauseas,               0.25, 0.00).
contexto(migrana, sexo(f), suma(0.05)).
examen(migrana, 'Diagnóstico clínico; imágenes solo si hay signos de alarma').
especialista(migrana, 'Medicina general; Neurología si es frecuente').
recomendacion(migrana, 'Descansa en un lugar oscuro y silencioso; lleva un diario de los dolores.').
fuente(migrana, 'OMS, Cefaleas: nota descriptiva').

% ---------------------------------------------------------------- Cefalea tensional
enfermedad(cefalea_tensional, 'G44.2', 'Cefalea tensional', neurologico, leve, alta).
sintoma_de(cefalea_tensional, dolor_cabeza_opresivo, 0.70, 0.40).
sintoma_de(cefalea_tensional, dolor_cabeza,          0.45, 0.70).
sintoma_de(cefalea_tensional, dolor_cuello,          0.30, 0.05).
sintoma_de(cefalea_tensional, evento_estresante,     0.25, 0.05).
sintoma_de(cefalea_tensional, dificultad_dormir,     0.10, 0.00).
examen(cefalea_tensional, 'Diagnóstico clínico').
especialista(cefalea_tensional, 'Medicina general').
recomendacion(cefalea_tensional, 'Pausas activas, buena postura, dormir bien y técnicas de relajación.').
fuente(cefalea_tensional, 'OMS, Cefaleas: nota descriptiva').

% ---------------------------------------------------------------- Vértigo posicional
enfermedad(vertigo_posicional, 'H81.1', 'Vértigo posicional paroxístico benigno', neurologico, leve, media).
sintoma_de(vertigo_posicional, vertigo,            0.60, 0.80).
sintoma_de(vertigo_posicional, vertigo_posicional, 0.70, 0.30).
sintoma_de(vertigo_posicional, nauseas,            0.25, 0.00).
sintoma_de(vertigo_posicional, mareo,              0.15, 0.00).
sintoma_de(vertigo_posicional, vomito,             0.10, 0.00).
contexto(vertigo_posicional, edad_min(40), suma(0.05)).
examen(vertigo_posicional, 'Maniobra de Dix-Hallpike en consulta').
especialista(vertigo_posicional, 'Medicina general; Otorrinolaringología').
recomendacion(vertigo_posicional, 'Levántate despacio y evita conducir durante las crisis; tiene tratamiento con maniobras.').
fuente(vertigo_posicional, 'AAO-HNS, Clinical Practice Guideline: BPPV').

% ---------------------------------------------------------------- Epilepsia
enfermedad(epilepsia, 'G40', 'Epilepsia', neurologico, alta, baja).
sintoma_de(epilepsia, convulsiones,       0.75, 0.60).
sintoma_de(epilepsia, ausencias,          0.55, 0.20).
sintoma_de(epilepsia, perdida_conciencia, 0.35, 0.05).
sintoma_de(epilepsia, confusion,          0.20, 0.00).
sintoma_de(epilepsia, dolor_cabeza,       0.05, 0.00).
examen(epilepsia, 'Electroencefalograma y resonancia cerebral').
especialista(epilepsia, 'Neurología').
recomendacion(epilepsia, 'Durante una convulsión: acuesta a la persona de lado, no le metas nada en la boca y mide el tiempo.').
fuente(epilepsia, 'OMS, Nota descriptiva Epilepsia').

% ---------------------------------------------------------------- ACV
enfermedad(acv, 'I64', 'Ataque cerebrovascular (ACV)', neurologico, critica, baja).
sintoma_de(acv, debilidad_un_lado,  0.80, 0.50).
sintoma_de(acv, dificultad_hablar,  0.60, 0.30).
sintoma_de(acv, cara_caida,         0.55, 0.20).
sintoma_de(acv, vision_borrosa,     0.20, 0.00).
sintoma_de(acv, dolor_cabeza_subito,0.30, 0.00).
sintoma_de(acv, confusion,          0.25, 0.00).
contexto(acv, edad_min(50), suma(0.10)).
contexto(acv, antecedente(hipertension), suma(0.10)).
contexto(acv, antecedente(diabetes), suma(0.05)).
examen(acv, 'Tomografía cerebral urgente').
especialista(acv, 'Urgencias; Neurología').
recomendacion(acv, 'Llama al 123 ya y anota la hora en que empezaron los síntomas.').
fuente(acv, 'AHA/ASA, Guidelines for the Early Management of Acute Ischemic Stroke').

% ---------------------------------------------------------------- Meningitis
enfermedad(meningitis, 'G03', 'Meningitis', neurologico, critica, baja).
sintoma_de(meningitis, rigidez_nuca,     0.75, 0.60).
sintoma_de(meningitis, fiebre,           0.45, 0.60).
sintoma_de(meningitis, dolor_cabeza,     0.40, 0.40).
sintoma_de(meningitis, sensibilidad_luz, 0.25, 0.00).
sintoma_de(meningitis, vomito,           0.20, 0.00).
sintoma_de(meningitis, confusion,        0.25, 0.00).
sintoma_de(meningitis, erupcion,         0.10, 0.00).
examen(meningitis, 'Punción lumbar y hemocultivos en urgencias').
especialista(meningitis, 'Urgencias').
recomendacion(meningitis, 'Llama al 123 o ve a urgencias ya: es una emergencia.').
fuente(meningitis, 'OMS, Nota descriptiva Meningitis').

% ---------------------------------------------------------------- Parálisis facial
enfermedad(paralisis_facial, 'G51.0', 'Parálisis facial periférica (de Bell)', neurologico, moderada, baja).
sintoma_de(paralisis_facial, cara_caida,         0.75, 0.80).
sintoma_de(paralisis_facial, dolor_detras_oreja, 0.40, 0.05).
sintoma_de(paralisis_facial, lagrimeo,           0.20, 0.00).
sintoma_de(paralisis_facial, sensibilidad_luz,   0.05, 0.00).
sintoma_de(paralisis_facial, oido_tapado,        0.10, 0.00).
examen(paralisis_facial, 'Valoración médica el mismo día para descartar un ACV').
especialista(paralisis_facial, 'Medicina general; Neurología').
recomendacion(paralisis_facial, 'Consulta hoy: el tratamiento temprano mejora la recuperación. Protege el ojo con lágrimas artificiales.').
fuente(paralisis_facial, 'AAO-HNS, Clinical Practice Guideline: Bell\'s Palsy').

% ---------------------------------------------------------------- Túnel carpiano
enfermedad(tunel_carpiano, 'G56.0', 'Síndrome del túnel carpiano', neurologico, leve, alta).
sintoma_de(tunel_carpiano, hormigueo_manos,       0.60, 0.70).
sintoma_de(tunel_carpiano, hormigueo_nocturno,    0.60, 0.20).
sintoma_de(tunel_carpiano, debilidad_agarre,      0.35, 0.05).
sintoma_de(tunel_carpiano, movimiento_repetitivo, 0.30, 0.05).
sintoma_de(tunel_carpiano, dolor_al_mover,        0.10, 0.00).
contexto(tunel_carpiano, sexo(f), suma(0.05)).
contexto(tunel_carpiano, embarazo, suma(0.10)).
examen(tunel_carpiano, 'Electromiografía y neuroconducción si persiste').
especialista(tunel_carpiano, 'Medicina general; Ortopedia o Fisiatría').
recomendacion(tunel_carpiano, 'Férula de muñeca para dormir y pausas en el trabajo repetitivo.').
fuente(tunel_carpiano, 'AAOS, Management of Carpal Tunnel Syndrome Guideline').
