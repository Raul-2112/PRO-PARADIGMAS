:- encoding(utf8).
% Sistema: alergias e intoxicaciones (5)
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Anafilaxia
enfermedad(anafilaxia, 'T78.2', 'Anafilaxia (reacción alérgica grave)', alergias_intox, critica, baja).
sintoma_de(anafilaxia, labios_hinchados,    0.75, 0.40).
sintoma_de(anafilaxia, ronchas,             0.45, 0.30).
sintoma_de(anafilaxia, dificultad_respirar, 0.45, 0.30).
sintoma_de(anafilaxia, mareo,               0.20, 0.00).
sintoma_de(anafilaxia, alimento_alergeno,   0.25, 0.00).
sintoma_de(anafilaxia, picadura_insecto,    0.25, 0.00).
contexto(anafilaxia, antecedente(alergias), suma(0.15)).
examen(anafilaxia, 'Atención inmediata en urgencias').
especialista(anafilaxia, 'Urgencias; Alergología después').
recomendacion(anafilaxia, 'Llama al 123. Si la persona tiene adrenalina autoinyectable, úsala ya.').
fuente(anafilaxia, 'WAO, Anaphylaxis Guidance').

% ---------------------------------------------------------------- Alergia alimentaria
enfermedad(alergia_alimentaria, 'T78.1', 'Alergia alimentaria', alergias_intox, moderada, media).
sintoma_de(alergia_alimentaria, alimento_alergeno, 0.75, 0.80).
sintoma_de(alergia_alimentaria, ronchas,           0.40, 0.10).
sintoma_de(alergia_alimentaria, picazon_piel,      0.25, 0.00).
sintoma_de(alergia_alimentaria, vomito,            0.20, 0.00).
sintoma_de(alergia_alimentaria, dolor_abdominal,   0.20, 0.00).
sintoma_de(alergia_alimentaria, diarrea,           0.10, 0.00).
contexto(alergia_alimentaria, antecedente(alergias), suma(0.15)).
examen(alergia_alimentaria, 'Pruebas de alergia (prick test o IgE específica)').
especialista(alergia_alimentaria, 'Alergología').
recomendacion(alergia_alimentaria, 'Evita el alimento sospechoso y lee las etiquetas; ve a urgencias si se hinchan los labios o falta el aire.').
fuente(alergia_alimentaria, 'EAACI, Guidelines on Food Allergy').

% ---------------------------------------------------------------- Intoxicación alimentaria
enfermedad(intoxicacion_alimentaria, 'A05', 'Intoxicación alimentaria', alergias_intox, leve, alta).
sintoma_de(intoxicacion_alimentaria, comida_sospechosa, 0.70, 0.60).
sintoma_de(intoxicacion_alimentaria, vomito,            0.45, 0.20).
sintoma_de(intoxicacion_alimentaria, diarrea,           0.40, 0.20).
sintoma_de(intoxicacion_alimentaria, nauseas,           0.30, 0.05).
sintoma_de(intoxicacion_alimentaria, dolor_abdominal,   0.30, 0.05).
sintoma_de(intoxicacion_alimentaria, fiebre,            0.05, 0.00).
contexto(intoxicacion_alimentaria, duracion_max(3), suma(0.10)).
examen(intoxicacion_alimentaria, 'Generalmente no requiere; coprológico si dura más de 3 días').
especialista(intoxicacion_alimentaria, 'Medicina general').
recomendacion(intoxicacion_alimentaria, 'Suero de rehidratación oral y dieta blanda; consulta si no toleras líquidos.').
fuente(intoxicacion_alimentaria, 'OMS, Inocuidad de los alimentos: nota descriptiva').

% ---------------------------------------------------------------- Golpe de calor
enfermedad(golpe_calor, 'T67.0', 'Golpe de calor', alergias_intox, critica, baja).
sintoma_de(golpe_calor, exposicion_sol,     0.65, 0.70).
sintoma_de(golpe_calor, piel_caliente_seca, 0.60, 0.20).
sintoma_de(golpe_calor, fiebre_alta,        0.45, 0.20).
sintoma_de(golpe_calor, dolor_cabeza,       0.20, 0.00).
sintoma_de(golpe_calor, mareo,              0.25, 0.00).
sintoma_de(golpe_calor, confusion,          0.30, 0.00).
sintoma_de(golpe_calor, nauseas,            0.10, 0.00).
contexto(golpe_calor, edad_min(65), suma(0.05)).
examen(golpe_calor, 'Atención inmediata en urgencias').
especialista(golpe_calor, 'Urgencias').
recomendacion(golpe_calor, 'Lleva a la persona a la sombra, quítale ropa, enfríala con agua y llama al 123.').
fuente(golpe_calor, 'OMS, Calor y salud: nota descriptiva').

% ---------------------------------------------------------------- Picadura de insecto
enfermedad(reaccion_picadura, 'T63.4', 'Reacción local por picadura de insecto', alergias_intox, leve, alta).
sintoma_de(reaccion_picadura, picadura_insecto, 0.80, 0.80).
sintoma_de(reaccion_picadura, hinchazon_local,  0.50, 0.20).
sintoma_de(reaccion_picadura, picazon_piel,     0.25, 0.00).
sintoma_de(reaccion_picadura, dolor_ardor_piel, 0.25, 0.00).
sintoma_de(reaccion_picadura, ronchas,          0.10, 0.00).
examen(reaccion_picadura, 'No requiere exámenes').
especialista(reaccion_picadura, 'Medicina general').
recomendacion(reaccion_picadura, 'Retira el aguijón raspando, lava con agua y jabón y aplica frío.').
recomendacion(reaccion_picadura, 'Llama al 123 si aparecen hinchazón de labios, ronchas en todo el cuerpo o falta de aire.').
fuente(reaccion_picadura, 'AAAAI, Stinging Insect Allergy').
