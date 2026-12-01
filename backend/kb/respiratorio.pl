:- encoding(utf8).
% Sistema: respiratorio (12)
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Gripe
enfermedad(gripe, 'J11', 'Gripe (influenza)', respiratorio, leve, alta).
sintoma_de(gripe, fiebre,         0.50, 0.40).
sintoma_de(gripe, mialgias,       0.40, 0.10).
sintoma_de(gripe, tos,            0.40, 0.20).
sintoma_de(gripe, escalofrios,    0.35, 0.05).
sintoma_de(gripe, cansancio,      0.30, 0.05).
sintoma_de(gripe, dolor_cabeza,   0.25, 0.05).
sintoma_de(gripe, dolor_garganta, 0.20, 0.05).
examen(gripe, 'Generalmente no requiere exámenes').
especialista(gripe, 'Medicina general').
recomendacion(gripe, 'Reposo, líquidos y control de la fiebre.').
recomendacion(gripe, 'Consulta si la fiebre dura más de 3 días o aparece dificultad para respirar.').
fuente(gripe, 'OMS, Nota descriptiva Gripe estacional').

% ---------------------------------------------------------------- Resfriado
enfermedad(resfriado, 'J00', 'Resfriado común', respiratorio, leve, alta).
sintoma_de(resfriado, congestion_nasal, 0.60, 0.40).
sintoma_de(resfriado, estornudos,       0.50, 0.20).
sintoma_de(resfriado, dolor_garganta,   0.35, 0.05).
sintoma_de(resfriado, tos,              0.25, 0.05).
sintoma_de(resfriado, fiebre,           0.05, 0.00).
contexto(resfriado, duracion_min(14), excluye).
examen(resfriado, 'No requiere exámenes').
especialista(resfriado, 'Medicina general').
recomendacion(resfriado, 'Líquidos, lavados nasales con suero fisiológico y reposo.').
fuente(resfriado, 'MinSalud Colombia, Infección respiratoria aguda').

% ---------------------------------------------------------------- COVID-19
enfermedad(covid19, 'U07.1', 'COVID-19', respiratorio, moderada, media).
sintoma_de(covid19, perdida_olfato,   0.70, 0.10).
sintoma_de(covid19, fiebre,           0.35, 0.20).
sintoma_de(covid19, tos_seca,         0.35, 0.05).
sintoma_de(covid19, tos,              0.25, 0.20).
sintoma_de(covid19, cansancio,        0.25, 0.05).
sintoma_de(covid19, contacto_enfermo, 0.25, 0.00).
sintoma_de(covid19, dificultad_respirar, 0.25, 0.00).
sintoma_de(covid19, dolor_garganta,   0.15, 0.00).
contexto(covid19, edad_min(60), suma(0.05)).
examen(covid19, 'Prueba de antígeno o PCR para SARS-CoV-2').
especialista(covid19, 'Medicina general').
recomendacion(covid19, 'Aislamiento, tapabocas, líquidos y control de la fiebre.').
recomendacion(covid19, 'Consulta si te falta el aire, sobre todo si eres mayor de 60 o tienes enfermedades crónicas.').
fuente(covid19, 'MinSalud Colombia, Lineamientos para el manejo clínico de COVID-19').

% ---------------------------------------------------------------- Sinusitis
enfermedad(sinusitis, 'J01', 'Sinusitis aguda', respiratorio, leve, media).
sintoma_de(sinusitis, dolor_facial,     0.65, 0.50).
sintoma_de(sinusitis, moco_espeso,      0.50, 0.20).
sintoma_de(sinusitis, congestion_nasal, 0.35, 0.30).
sintoma_de(sinusitis, dolor_cabeza,     0.20, 0.00).
sintoma_de(sinusitis, perdida_olfato,   0.15, 0.00).
sintoma_de(sinusitis, fiebre,           0.10, 0.00).
contexto(sinusitis, duracion_min(10), suma(0.20)).
examen(sinusitis, 'Diagnóstico clínico; imágenes solo si no mejora').
especialista(sinusitis, 'Medicina general; Otorrinolaringología si se repite').
recomendacion(sinusitis, 'Lavados nasales con suero fisiológico, vapor y líquidos.').
fuente(sinusitis, 'IDSA, Guía de práctica clínica de rinosinusitis aguda').

% ---------------------------------------------------------------- Bronquitis aguda
enfermedad(bronquitis_aguda, 'J20', 'Bronquitis aguda', respiratorio, leve, alta).
sintoma_de(bronquitis_aguda, tos,           0.50, 0.70).
sintoma_de(bronquitis_aguda, tos_flema,     0.45, 0.20).
sintoma_de(bronquitis_aguda, sibilancias,   0.25, 0.00).
sintoma_de(bronquitis_aguda, dolor_pecho_respirar, 0.15, 0.00).
sintoma_de(bronquitis_aguda, cansancio,     0.10, 0.00).
sintoma_de(bronquitis_aguda, fiebre,        0.05, 0.00).
contexto(bronquitis_aguda, duracion_min(5), suma(0.10)).
examen(bronquitis_aguda, 'Diagnóstico clínico; radiografía solo si se sospecha neumonía').
especialista(bronquitis_aguda, 'Medicina general').
recomendacion(bronquitis_aguda, 'Líquidos, miel (no en menores de 1 año) y no fumar. La tos puede durar hasta 3 semanas.').
fuente(bronquitis_aguda, 'NICE, Cough (acute): antimicrobial prescribing').

% ---------------------------------------------------------------- Neumonía
enfermedad(neumonia, 'J18', 'Neumonía', respiratorio, alta, media).
sintoma_de(neumonia, fiebre,              0.40, 0.40).
sintoma_de(neumonia, tos_flema,           0.40, 0.20).
sintoma_de(neumonia, dolor_pecho_respirar,0.40, 0.05).
sintoma_de(neumonia, dificultad_respirar, 0.40, 0.10).
sintoma_de(neumonia, fiebre_alta,         0.30, 0.05).
sintoma_de(neumonia, tos,                 0.25, 0.60).
sintoma_de(neumonia, escalofrios,         0.20, 0.00).
sintoma_de(neumonia, respiracion_rapida,  0.30, 0.00).
contexto(neumonia, edad_min(65), suma(0.10)).
contexto(neumonia, antecedente(tabaquismo), suma(0.05)).
examen(neumonia, 'Radiografía de tórax').
examen(neumonia, 'Hemograma y saturación de oxígeno').
especialista(neumonia, 'Medicina general; Urgencias si hay dificultad para respirar').
recomendacion(neumonia, 'Busca atención médica pronto: puede necesitar antibiótico.').
fuente(neumonia, 'MinSalud Colombia, Guía de práctica clínica de neumonía adquirida en la comunidad').

% ---------------------------------------------------------------- Asma
enfermedad(asma, 'J45', 'Asma', respiratorio, moderada, media).
sintoma_de(asma, sibilancias,        0.70, 0.60).
sintoma_de(asma, dificultad_respirar,0.45, 0.20).
sintoma_de(asma, tos_seca,           0.30, 0.05).
sintoma_de(asma, contacto_alergenos, 0.35, 0.05).
sintoma_de(asma, tos,                0.20, 0.05).
contexto(asma, antecedente(asma),     suma(0.40)).
contexto(asma, antecedente(alergias), suma(0.10)).
examen(asma, 'Espirometría con broncodilatador').
especialista(asma, 'Medicina general; Neumología').
recomendacion(asma, 'Evita el humo, el polvo y los desencadenantes; usa tu inhalador como te lo formularon.').
recomendacion(asma, 'Ve a urgencias si el inhalador de rescate no te alivia.').
fuente(asma, 'GINA, Global Strategy for Asthma Management').

% ---------------------------------------------------------------- EPOC
enfermedad(epoc, 'J44', 'EPOC (enfermedad pulmonar obstructiva crónica)', respiratorio, moderada, media).
sintoma_de(epoc, dificultad_respirar, 0.50, 0.50).
sintoma_de(epoc, tos_cronica,         0.45, 0.20).
sintoma_de(epoc, tos_flema,           0.35, 0.05).
sintoma_de(epoc, sibilancias,         0.30, 0.05).
sintoma_de(epoc, cansancio,           0.15, 0.00).
contexto(epoc, antecedente(tabaquismo), suma(0.40)).
contexto(epoc, edad_min(40), requiere).
examen(epoc, 'Espirometría').
examen(epoc, 'Radiografía de tórax').
especialista(epoc, 'Neumología').
recomendacion(epoc, 'Dejar de fumar es lo más importante; evita el humo de leña.').
fuente(epoc, 'GOLD, Global Strategy for COPD').

% ---------------------------------------------------------------- Tuberculosis
enfermedad(tuberculosis, 'A15', 'Tuberculosis pulmonar', respiratorio, alta, baja).
sintoma_de(tuberculosis, tos_cronica,         0.65, 0.70).
sintoma_de(tuberculosis, sudoracion_nocturna, 0.45, 0.10).
sintoma_de(tuberculosis, perdida_peso,        0.45, 0.10).
sintoma_de(tuberculosis, fiebre,              0.25, 0.05).
sintoma_de(tuberculosis, tos_flema,           0.20, 0.00).
sintoma_de(tuberculosis, cansancio,           0.15, 0.00).
contexto(tuberculosis, duracion_min(21), suma(0.20)).
contexto(tuberculosis, antecedente(inmunosupresion), suma(0.15)).
examen(tuberculosis, 'Baciloscopia de esputo seriada y prueba molecular (GeneXpert)').
examen(tuberculosis, 'Radiografía de tórax').
especialista(tuberculosis, 'Medicina general; programa de tuberculosis').
recomendacion(tuberculosis, 'Consulta pronto y usa tapabocas; el tratamiento es gratuito y cura la enfermedad.').
fuente(tuberculosis, 'MinSalud Colombia, Lineamientos del programa de tuberculosis').

% ---------------------------------------------------------------- Laringitis
enfermedad(laringitis, 'J04.0', 'Laringitis aguda', respiratorio, leve, media).
sintoma_de(laringitis, ronquera,        0.80, 0.70).
sintoma_de(laringitis, dolor_garganta,  0.30, 0.05).
sintoma_de(laringitis, tos_seca,        0.30, 0.05).
sintoma_de(laringitis, congestion_nasal,0.10, 0.00).
sintoma_de(laringitis, fiebre,          0.05, 0.00).
examen(laringitis, 'No requiere exámenes').
especialista(laringitis, 'Medicina general; Otorrinolaringología si dura más de 3 semanas').
recomendacion(laringitis, 'Reposo de la voz (sin susurrar), líquidos tibios y no fumar.').
fuente(laringitis, 'AAFP, Hoarseness in Adults').

% ---------------------------------------------------------------- Tos ferina
enfermedad(tos_ferina, 'A37', 'Tos ferina', respiratorio, alta, baja).
sintoma_de(tos_ferina, tos_paroxistica, 0.80, 0.70).
sintoma_de(tos_ferina, vomito,          0.25, 0.00).
sintoma_de(tos_ferina, tos,             0.20, 0.80).
sintoma_de(tos_ferina, congestion_nasal,0.15, 0.00).
sintoma_de(tos_ferina, contacto_enfermo,0.20, 0.00).
contexto(tos_ferina, edad_max(1), suma(0.15)).
contexto(tos_ferina, duracion_min(14), suma(0.10)).
examen(tos_ferina, 'PCR para Bordetella pertussis en secreción nasofaríngea').
especialista(tos_ferina, 'Medicina general; Pediatría').
recomendacion(tos_ferina, 'Consulta pronto, sobre todo si hay bebés en casa; revisa el esquema de vacunas.').
fuente(tos_ferina, 'INS Colombia, Protocolo de vigilancia de tos ferina').

% ---------------------------------------------------------------- Tromboembolismo pulmonar
enfermedad(tromboembolismo_pulmonar, 'I26', 'Tromboembolismo pulmonar', respiratorio, critica, baja).
sintoma_de(tromboembolismo_pulmonar, dificultad_respirar,     0.55, 0.60).
sintoma_de(tromboembolismo_pulmonar, dolor_pecho_respirar,    0.40, 0.05).
sintoma_de(tromboembolismo_pulmonar, pierna_hinchada_un_lado, 0.40, 0.05).
sintoma_de(tromboembolismo_pulmonar, inmovilizacion,          0.35, 0.05).
sintoma_de(tromboembolismo_pulmonar, palpitaciones,           0.20, 0.00).
sintoma_de(tromboembolismo_pulmonar, tos_con_sangre,          0.25, 0.00).
examen(tromboembolismo_pulmonar, 'Dímero D y angiotomografía de tórax (en urgencias)').
especialista(tromboembolismo_pulmonar, 'Urgencias').
recomendacion(tromboembolismo_pulmonar, 'Ve a urgencias de inmediato.').
fuente(tromboembolismo_pulmonar, 'ESC, Guidelines on acute pulmonary embolism').
