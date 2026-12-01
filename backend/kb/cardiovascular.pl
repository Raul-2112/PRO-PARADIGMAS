:- encoding(utf8).
% Sistema: cardiovascular (8)
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Hipertensión
enfermedad(hipertension, 'I10', 'Hipertensión arterial', cardiovascular, moderada, alta).
sintoma_de(hipertension, presion_alta_medida, 0.80, 0.70).
sintoma_de(hipertension, dolor_cabeza,        0.15, 0.00).
sintoma_de(hipertension, zumbido_oido,        0.20, 0.00).
sintoma_de(hipertension, mareo,               0.10, 0.00).
sintoma_de(hipertension, sobrepeso,           0.15, 0.00).
contexto(hipertension, edad_min(40), suma(0.10)).
contexto(hipertension, antecedente(hipertension), suma(0.40)).
contexto(hipertension, antecedente(obesidad), suma(0.05)).
examen(hipertension, 'Toma de presión en varias ocasiones o monitoreo ambulatorio (MAPA)').
examen(hipertension, 'Creatinina, glucosa, perfil lipídico y electrocardiograma').
especialista(hipertension, 'Medicina general; Medicina interna').
recomendacion(hipertension, 'Menos sal, más actividad física, no fumar y controlar el peso.').
fuente(hipertension, 'MinSalud Colombia, Guía de práctica clínica de hipertensión arterial').

% ---------------------------------------------------------------- Crisis hipertensiva
enfermedad(crisis_hipertensiva, 'I16', 'Crisis hipertensiva', cardiovascular, critica, baja).
sintoma_de(crisis_hipertensiva, presion_muy_alta,    0.85, 0.90).
sintoma_de(crisis_hipertensiva, dolor_cabeza,        0.30, 0.05).
sintoma_de(crisis_hipertensiva, vision_borrosa,      0.25, 0.00).
sintoma_de(crisis_hipertensiva, nauseas,             0.10, 0.00).
sintoma_de(crisis_hipertensiva, presion_alta_medida, 0.20, 0.00).
contexto(crisis_hipertensiva, antecedente(hipertension), suma(0.10)).
examen(crisis_hipertensiva, 'Valoración en urgencias: presión, electrocardiograma y función renal').
especialista(crisis_hipertensiva, 'Urgencias').
recomendacion(crisis_hipertensiva, 'Ve a urgencias. No tomes medicamentos extra sin indicación médica.').
fuente(crisis_hipertensiva, 'ACC/AHA, Guideline for High Blood Pressure in Adults').

% ---------------------------------------------------------------- Angina
enfermedad(angina, 'I20', 'Angina de pecho', cardiovascular, alta, media).
sintoma_de(angina, dolor_pecho_esfuerzo,  0.80, 0.80).
sintoma_de(angina, dificultad_respirar,   0.25, 0.00).
sintoma_de(angina, dolor_irradiado_brazo, 0.30, 0.00).
sintoma_de(angina, cansancio,             0.10, 0.00).
sintoma_de(angina, sudoracion,            0.15, 0.00).
contexto(angina, edad_min(40), suma(0.10)).
contexto(angina, antecedente(tabaquismo), suma(0.10)).
contexto(angina, antecedente(diabetes), suma(0.05)).
contexto(angina, antecedente(hipertension), suma(0.05)).
examen(angina, 'Electrocardiograma y prueba de esfuerzo').
especialista(angina, 'Cardiología (cita prioritaria)').
recomendacion(angina, 'Evita esfuerzos fuertes hasta que te valoren. Si el dolor dura más de 10 minutos en reposo, llama al 123.').
fuente(angina, 'ESC, Guidelines for chronic coronary syndromes').

% ---------------------------------------------------------------- Infarto
enfermedad(infarto, 'I21', 'Infarto agudo de miocardio', cardiovascular, critica, baja).
sintoma_de(infarto, dolor_pecho_opresivo,  0.80, 0.70).
sintoma_de(infarto, dolor_irradiado_brazo, 0.45, 0.05).
sintoma_de(infarto, sudoracion,            0.40, 0.05).
sintoma_de(infarto, dificultad_respirar,   0.25, 0.00).
sintoma_de(infarto, nauseas,               0.15, 0.00).
contexto(infarto, edad_min(40), suma(0.10)).
contexto(infarto, antecedente(cardiopatia), suma(0.10)).
contexto(infarto, antecedente(diabetes), suma(0.05)).
contexto(infarto, antecedente(tabaquismo), suma(0.05)).
examen(infarto, 'Electrocardiograma y troponinas en urgencias').
especialista(infarto, 'Urgencias; Cardiología').
recomendacion(infarto, 'Llama al 123 ahora. No conduzcas tú mismo.').
fuente(infarto, 'ESC, Guidelines for the management of acute coronary syndromes').

% ---------------------------------------------------------------- Insuficiencia cardíaca
enfermedad(insuficiencia_cardiaca, 'I50', 'Insuficiencia cardíaca', cardiovascular, alta, media).
sintoma_de(insuficiencia_cardiaca, falta_aire_acostado, 0.65, 0.40).
sintoma_de(insuficiencia_cardiaca, edema_piernas,       0.55, 0.40).
sintoma_de(insuficiencia_cardiaca, dificultad_respirar, 0.45, 0.50).
sintoma_de(insuficiencia_cardiaca, cansancio,           0.25, 0.00).
sintoma_de(insuficiencia_cardiaca, aumento_peso,        0.20, 0.00).
sintoma_de(insuficiencia_cardiaca, tos_seca,            0.10, 0.00).
contexto(insuficiencia_cardiaca, edad_min(50), suma(0.10)).
contexto(insuficiencia_cardiaca, antecedente(cardiopatia), suma(0.20)).
contexto(insuficiencia_cardiaca, antecedente(hipertension), suma(0.10)).
examen(insuficiencia_cardiaca, 'Ecocardiograma, péptido natriurético (BNP) y radiografía de tórax').
especialista(insuficiencia_cardiaca, 'Cardiología').
recomendacion(insuficiencia_cardiaca, 'Reduce la sal, pésate todos los días y consulta si subes más de 2 kg en 3 días.').
fuente(insuficiencia_cardiaca, 'ESC, Guidelines for heart failure').

% ---------------------------------------------------------------- Fibrilación auricular
enfermedad(fibrilacion_auricular, 'I48', 'Arritmia (fibrilación auricular)', cardiovascular, alta, media).
sintoma_de(fibrilacion_auricular, palpitaciones,       0.80, 0.70).
sintoma_de(fibrilacion_auricular, mareo,               0.25, 0.00).
sintoma_de(fibrilacion_auricular, dificultad_respirar, 0.25, 0.00).
sintoma_de(fibrilacion_auricular, cansancio,           0.20, 0.00).
sintoma_de(fibrilacion_auricular, desmayo,             0.15, 0.00).
contexto(fibrilacion_auricular, edad_min(60), suma(0.10)).
contexto(fibrilacion_auricular, antecedente(hipertension), suma(0.05)).
examen(fibrilacion_auricular, 'Electrocardiograma y Holter de 24 horas').
especialista(fibrilacion_auricular, 'Cardiología').
recomendacion(fibrilacion_auricular, 'Evita el exceso de café, alcohol y bebidas energizantes; consulta pronto.').
fuente(fibrilacion_auricular, 'ESC, Guidelines for atrial fibrillation').

% ---------------------------------------------------------------- Trombosis venosa
enfermedad(trombosis_venosa, 'I80', 'Trombosis venosa profunda', cardiovascular, alta, baja).
sintoma_de(trombosis_venosa, pierna_hinchada_un_lado, 0.75, 0.70).
sintoma_de(trombosis_venosa, dolor_pantorrilla,       0.50, 0.20).
sintoma_de(trombosis_venosa, inmovilizacion,          0.45, 0.05).
sintoma_de(trombosis_venosa, varices,                 0.10, 0.00).
sintoma_de(trombosis_venosa, piel_roja_caliente,      0.15, 0.00).
contexto(trombosis_venosa, embarazo, suma(0.10)).
examen(trombosis_venosa, 'Ecografía doppler venosa y dímero D').
especialista(trombosis_venosa, 'Urgencias; Cirugía vascular').
recomendacion(trombosis_venosa, 'Busca atención hoy. Si aparece falta de aire o dolor en el pecho, llama al 123.').
fuente(trombosis_venosa, 'ACCP, Antithrombotic Therapy for VTE Disease').

% ---------------------------------------------------------------- Insuficiencia venosa
enfermedad(insuficiencia_venosa, 'I83', 'Várices e insuficiencia venosa', cardiovascular, leve, alta).
sintoma_de(insuficiencia_venosa, varices,         0.70, 0.50).
sintoma_de(insuficiencia_venosa, pesadez_piernas, 0.55, 0.30).
sintoma_de(insuficiencia_venosa, edema_piernas,   0.35, 0.05).
sintoma_de(insuficiencia_venosa, picazon_piel,    0.10, 0.00).
sintoma_de(insuficiencia_venosa, dolor_pantorrilla, 0.10, 0.00).
contexto(insuficiencia_venosa, sexo(f), suma(0.05)).
contexto(insuficiencia_venosa, embarazo, suma(0.10)).
examen(insuficiencia_venosa, 'Ecografía doppler venosa').
especialista(insuficiencia_venosa, 'Medicina general; Cirugía vascular').
recomendacion(insuficiencia_venosa, 'Eleva las piernas, camina a diario, usa medias de compresión y evita estar mucho de pie.').
fuente(insuficiencia_venosa, 'ESVS, Clinical Practice Guidelines on Chronic Venous Disease').
