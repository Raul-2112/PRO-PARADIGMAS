:- encoding(utf8).
% Sistema: salud mental (5). Solo tamizaje y remisión: no es un diagnóstico
% psiquiátrico. Cada resultado se presenta como "posible" y remite a un
% profesional de salud mental.
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Ansiedad
enfermedad(ansiedad, 'F41.1', 'Ansiedad generalizada (tamizaje)', salud_mental, leve, alta).
sintoma_de(ansiedad, preocupacion_excesiva,   0.70, 0.70).
sintoma_de(ansiedad, nerviosismo,             0.50, 0.30).
sintoma_de(ansiedad, dificultad_dormir,       0.25, 0.05).
sintoma_de(ansiedad, dificultad_concentrarse, 0.25, 0.05).
sintoma_de(ansiedad, irritabilidad,           0.20, 0.00).
sintoma_de(ansiedad, palpitaciones,           0.15, 0.00).
contexto(ansiedad, duracion_min(30), suma(0.10)).
examen(ansiedad, 'Cuestionario GAD-7 con un profesional de salud').
especialista(ansiedad, 'Psicología; Psiquiatría si no mejora').
recomendacion(ansiedad, 'Respiración lenta, actividad física, menos café y hablar con alguien de confianza.').
fuente(ansiedad, 'OMS, Guía de intervención mhGAP').

% ---------------------------------------------------------------- Depresión
enfermedad(depresion, 'F32', 'Depresión (tamizaje)', salud_mental, moderada, alta).
sintoma_de(depresion, tristeza,                0.70, 0.60).
sintoma_de(depresion, perdida_interes,         0.65, 0.50).
sintoma_de(depresion, cansancio,               0.20, 0.05).
sintoma_de(depresion, dificultad_dormir,       0.20, 0.05).
sintoma_de(depresion, dificultad_concentrarse, 0.20, 0.00).
sintoma_de(depresion, perdida_apetito,         0.15, 0.00).
contexto(depresion, duracion_min(14), suma(0.10)).
examen(depresion, 'Cuestionario PHQ-9 con un profesional de salud').
especialista(depresion, 'Psicología; Psiquiatría').
recomendacion(depresion, 'Pide una cita con tu EPS para valoración por psicología. No estás solo: habla con alguien de confianza.').
fuente(depresion, 'OMS, Guía de intervención mhGAP').

% ---------------------------------------------------------------- Insomnio
enfermedad(insomnio, 'G47.0', 'Insomnio', salud_mental, leve, alta).
sintoma_de(insomnio, dificultad_dormir,       0.80, 0.80).
sintoma_de(insomnio, somnolencia_diurna,      0.45, 0.10).
sintoma_de(insomnio, irritabilidad,           0.20, 0.00).
sintoma_de(insomnio, dificultad_concentrarse, 0.20, 0.00).
sintoma_de(insomnio, cansancio,               0.15, 0.00).
contexto(insomnio, duracion_min(30), suma(0.10)).
examen(insomnio, 'Diario de sueño por 2 semanas').
especialista(insomnio, 'Medicina general; Psicología').
recomendacion(insomnio, 'Horario fijo para dormir, sin pantallas 1 hora antes, sin café después del mediodía.').
fuente(insomnio, 'AASM, Clinical Practice Guideline for Chronic Insomnia').

% ---------------------------------------------------------------- Estrés
enfermedad(estres, 'F43.2', 'Estrés o trastorno de adaptación (tamizaje)', salud_mental, leve, alta).
sintoma_de(estres, evento_estresante,       0.75, 0.70).
sintoma_de(estres, irritabilidad,           0.30, 0.05).
sintoma_de(estres, nerviosismo,             0.25, 0.05).
sintoma_de(estres, dificultad_dormir,       0.25, 0.05).
sintoma_de(estres, dolor_cabeza_opresivo,   0.15, 0.00).
sintoma_de(estres, dificultad_concentrarse, 0.15, 0.00).
examen(estres, 'Valoración por psicología').
especialista(estres, 'Psicología').
recomendacion(estres, 'Organiza tus prioridades, haz pausas activas, duerme bien y busca apoyo en tu red cercana.').
fuente(estres, 'OMS, En tiempos de estrés, haz lo que importa: guía ilustrada').

% ---------------------------------------------------------------- Crisis de pánico
enfermedad(crisis_panico, 'F41.0', 'Crisis de pánico (tamizaje)', salud_mental, moderada, media).
sintoma_de(crisis_panico, ataque_panico,         0.80, 0.80).
sintoma_de(crisis_panico, palpitaciones,         0.35, 0.10).
sintoma_de(crisis_panico, dificultad_respirar,   0.20, 0.00).
sintoma_de(crisis_panico, temblor,               0.20, 0.00).
sintoma_de(crisis_panico, mareo,                 0.15, 0.00).
sintoma_de(crisis_panico, preocupacion_excesiva, 0.15, 0.00).
examen(crisis_panico, 'Valoración médica para descartar causas del corazón y luego por salud mental').
especialista(crisis_panico, 'Psicología; Psiquiatría').
recomendacion(crisis_panico, 'Durante una crisis: respira lento (4 segundos inhalar, 6 exhalar) y recuerda que pasa en minutos.').
fuente(crisis_panico, 'OMS, Guía de intervención mhGAP').
