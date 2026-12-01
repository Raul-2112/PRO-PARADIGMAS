:- encoding(utf8).
% Sistema: musculoesquelético (8)
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Lumbalgia
enfermedad(lumbalgia, 'M54.5', 'Lumbalgia mecánica', musculoesqueletico, leve, alta).
sintoma_de(lumbalgia, dolor_lumbar,              0.75, 0.80).
sintoma_de(lumbalgia, dolor_al_esfuerzo_espalda, 0.50, 0.10).
sintoma_de(lumbalgia, dolor_irradiado_pierna,    0.25, 0.00).
sintoma_de(lumbalgia, mialgias,                  0.05, 0.00).
sintoma_de(lumbalgia, sobrepeso,                 0.10, 0.00).
examen(lumbalgia, 'Diagnóstico clínico; imágenes solo si dura más de 6 semanas o hay signos de alarma').
especialista(lumbalgia, 'Medicina general; Fisioterapia').
recomendacion(lumbalgia, 'Mantente activo (el reposo en cama empeora), calor local y estiramientos suaves.').
fuente(lumbalgia, 'NICE, Low back pain and sciatica in over 16s').

% ---------------------------------------------------------------- Artritis reumatoide
enfermedad(artritis_reumatoide, 'M06', 'Artritis reumatoide', musculoesqueletico, moderada, media).
sintoma_de(artritis_reumatoide, articulaciones_manos,  0.65, 0.50).
sintoma_de(artritis_reumatoide, rigidez_matutina,      0.55, 0.40).
sintoma_de(artritis_reumatoide, articulacion_hinchada, 0.40, 0.10).
sintoma_de(artritis_reumatoide, artralgias,            0.25, 0.30).
sintoma_de(artritis_reumatoide, cansancio,             0.15, 0.00).
contexto(artritis_reumatoide, sexo(f), suma(0.10)).
contexto(artritis_reumatoide, duracion_min(42), suma(0.15)).
examen(artritis_reumatoide, 'Factor reumatoide, anti-CCP, VSG y PCR').
especialista(artritis_reumatoide, 'Reumatología').
recomendacion(artritis_reumatoide, 'Consulta pronto: el tratamiento temprano evita daño en las articulaciones.').
fuente(artritis_reumatoide, 'ACR/EULAR, Criterios de clasificación de artritis reumatoide').

% ---------------------------------------------------------------- Artrosis
enfermedad(artrosis, 'M19', 'Artrosis', musculoesqueletico, leve, alta).
sintoma_de(artrosis, dolor_articular_mecanico, 0.70, 0.60).
sintoma_de(artrosis, crujido_articular,        0.40, 0.05).
sintoma_de(artrosis, artralgias,               0.25, 0.30).
sintoma_de(artrosis, rigidez_matutina,         0.10, 0.00).
sintoma_de(artrosis, sobrepeso,                0.15, 0.00).
contexto(artrosis, edad_min(50), suma(0.15)).
contexto(artrosis, edad_max(30), excluye).
examen(artrosis, 'Radiografía de la articulación').
especialista(artrosis, 'Medicina general; Ortopedia o Fisiatría').
recomendacion(artrosis, 'Ejercicio de bajo impacto (caminar, nadar), control del peso y fisioterapia.').
fuente(artrosis, 'OARSI, Guidelines for the non-surgical management of osteoarthritis').

% ---------------------------------------------------------------- Gota
enfermedad(gota, 'M10', 'Gota', musculoesqueletico, moderada, media).
sintoma_de(gota, dolor_dedo_gordo,           0.80, 0.40).
sintoma_de(gota, articulacion_roja_caliente, 0.55, 0.40).
sintoma_de(gota, articulacion_hinchada,      0.40, 0.20).
sintoma_de(gota, artralgias,                 0.15, 0.00).
sintoma_de(gota, sobrepeso,                  0.10, 0.00).
contexto(gota, sexo(m), suma(0.10)).
contexto(gota, edad_min(30), suma(0.05)).
examen(gota, 'Ácido úrico en sangre; análisis del líquido articular si hay dudas').
especialista(gota, 'Medicina general; Reumatología').
recomendacion(gota, 'Reposo de la articulación, hielo, mucha agua; evita licor, cerveza, vísceras y mariscos.').
fuente(gota, 'ACR, Guideline for the Management of Gout').

% ---------------------------------------------------------------- Tendinitis
enfermedad(tendinitis, 'M77', 'Tendinitis', musculoesqueletico, leve, alta).
sintoma_de(tendinitis, dolor_al_mover,        0.75, 0.70).
sintoma_de(tendinitis, movimiento_repetitivo, 0.45, 0.10).
sintoma_de(tendinitis, articulacion_hinchada, 0.15, 0.00).
sintoma_de(tendinitis, crujido_articular,     0.10, 0.00).
examen(tendinitis, 'Diagnóstico clínico; ecografía si no mejora').
especialista(tendinitis, 'Medicina general; Fisioterapia').
recomendacion(tendinitis, 'Reposo relativo, hielo 15 minutos varias veces al día y pausas en la actividad repetitiva.').
fuente(tendinitis, 'AAFP, Tendinopathies of the Upper Extremity').

% ---------------------------------------------------------------- Esguince
enfermedad(esguince, 'S93.4', 'Esguince (torcedura)', musculoesqueletico, leve, alta).
sintoma_de(esguince, torcedura,             0.80, 0.80).
sintoma_de(esguince, hinchazon_tras_golpe,  0.50, 0.20).
sintoma_de(esguince, hematoma,              0.35, 0.05).
sintoma_de(esguince, dolor_al_mover,        0.25, 0.05).
sintoma_de(esguince, articulacion_hinchada, 0.20, 0.00).
examen(esguince, 'Radiografía si no puedes apoyar el pie o hay dolor en el hueso').
especialista(esguince, 'Medicina general; Ortopedia').
recomendacion(esguince, 'Reposo, hielo, vendaje compresivo y pierna elevada las primeras 48 horas.').
fuente(esguince, 'Reglas de Ottawa para tobillo y rodilla').

% ---------------------------------------------------------------- Fibromialgia
enfermedad(fibromialgia, 'M79.7', 'Fibromialgia', musculoesqueletico, leve, media).
sintoma_de(fibromialgia, dolor_generalizado,      0.75, 0.70).
sintoma_de(fibromialgia, cansancio,               0.35, 0.10).
sintoma_de(fibromialgia, dificultad_dormir,       0.30, 0.05).
sintoma_de(fibromialgia, dificultad_concentrarse, 0.20, 0.00).
sintoma_de(fibromialgia, mialgias,                0.25, 0.10).
sintoma_de(fibromialgia, tristeza,                0.10, 0.00).
contexto(fibromialgia, sexo(f), suma(0.10)).
contexto(fibromialgia, duracion_min(90), suma(0.15)).
examen(fibromialgia, 'Diagnóstico clínico; exámenes para descartar otras causas (TSH, VSG, hemograma)').
especialista(fibromialgia, 'Medicina general; Reumatología').
recomendacion(fibromialgia, 'Ejercicio aeróbico suave y progresivo, buen sueño y apoyo psicológico.').
fuente(fibromialgia, 'EULAR, Recommendations for the management of fibromyalgia').

% ---------------------------------------------------------------- Cervicalgia
enfermedad(cervicalgia, 'M54.2', 'Cervicalgia (dolor de cuello)', musculoesqueletico, leve, alta).
sintoma_de(cervicalgia, dolor_cuello,          0.80, 0.80).
sintoma_de(cervicalgia, dolor_cabeza,          0.15, 0.00).
sintoma_de(cervicalgia, evento_estresante,     0.15, 0.00).
sintoma_de(cervicalgia, movimiento_repetitivo, 0.20, 0.00).
sintoma_de(cervicalgia, hormigueo_manos,       0.10, 0.00).
examen(cervicalgia, 'Diagnóstico clínico').
especialista(cervicalgia, 'Medicina general; Fisioterapia').
recomendacion(cervicalgia, 'Calor local, estiramientos suaves, buena postura frente a pantallas y almohada baja.').
fuente(cervicalgia, 'APTA, Neck Pain Clinical Practice Guidelines').
