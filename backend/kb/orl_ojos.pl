:- encoding(utf8).
% Sistema: ojos, oídos, nariz y garganta (7)
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Conjuntivitis
enfermedad(conjuntivitis, 'H10', 'Conjuntivitis', orl_ojos, leve, alta).
sintoma_de(conjuntivitis, ojo_rojo,         0.70, 0.80).
sintoma_de(conjuntivitis, secrecion_ocular, 0.50, 0.10).
sintoma_de(conjuntivitis, picazon_ojos,     0.35, 0.05).
sintoma_de(conjuntivitis, lagrimeo,         0.25, 0.00).
sintoma_de(conjuntivitis, contacto_enfermo, 0.15, 0.00).
examen(conjuntivitis, 'Diagnóstico clínico').
especialista(conjuntivitis, 'Medicina general; Oftalmología si hay dolor fuerte o baja la visión').
recomendacion(conjuntivitis, 'Limpia los ojos con suero fisiológico, lávate las manos y no compartas toallas.').
fuente(conjuntivitis, 'AAO, Conjunctivitis Preferred Practice Pattern').

% ---------------------------------------------------------------- Orzuelo
enfermedad(orzuelo, 'H00.0', 'Orzuelo', orl_ojos, leve, media).
sintoma_de(orzuelo, bulto_parpado, 0.85, 0.80).
sintoma_de(orzuelo, ojo_rojo,      0.20, 0.00).
sintoma_de(orzuelo, lagrimeo,      0.15, 0.00).
sintoma_de(orzuelo, picazon_ojos,  0.10, 0.00).
examen(orzuelo, 'Diagnóstico clínico').
especialista(orzuelo, 'Medicina general').
recomendacion(orzuelo, 'Compresas tibias 10 minutos, 4 veces al día; no lo exprimas ni uses maquillaje.').
fuente(orzuelo, 'AAO, Stye (hordeolum) patient guidance').

% ---------------------------------------------------------------- Otitis externa
enfermedad(otitis_externa, 'H60', 'Otitis externa', orl_ojos, leve, media).
sintoma_de(otitis_externa, dolor_al_tocar_oreja, 0.70, 0.50).
sintoma_de(otitis_externa, dolor_oido,           0.45, 0.70).
sintoma_de(otitis_externa, agua_en_oido,         0.40, 0.05).
sintoma_de(otitis_externa, picazon_oido,         0.30, 0.05).
sintoma_de(otitis_externa, secrecion_oido,       0.25, 0.00).
sintoma_de(otitis_externa, cera_oido,            0.15, 0.00).
examen(otitis_externa, 'Otoscopia').
especialista(otitis_externa, 'Medicina general').
recomendacion(otitis_externa, 'Mantén el oído seco y no uses copitos.').
fuente(otitis_externa, 'AAO-HNS, Clinical Practice Guideline: Acute Otitis Externa').

% ---------------------------------------------------------------- Amigdalitis
enfermedad(amigdalitis, 'J03', 'Amigdalitis bacteriana', orl_ojos, leve, alta).
sintoma_de(amigdalitis, placas_amigdalas,   0.65, 0.40).
sintoma_de(amigdalitis, dolor_garganta,     0.45, 0.80).
sintoma_de(amigdalitis, fiebre,             0.35, 0.30).
sintoma_de(amigdalitis, ganglios_inflamados,0.30, 0.05).
sintoma_de(amigdalitis, dificultad_tragar,  0.25, 0.00).
examen(amigdalitis, 'Prueba rápida o cultivo para estreptococo').
especialista(amigdalitis, 'Medicina general').
recomendacion(amigdalitis, 'Consulta: si es bacteriana necesita antibiótico formulado. Líquidos y comidas blandas.').
fuente(amigdalitis, 'IDSA, Guideline for Group A Streptococcal Pharyngitis').

% ---------------------------------------------------------------- Faringitis viral
enfermedad(faringitis_viral, 'J02.9', 'Faringitis viral', orl_ojos, leve, alta).
sintoma_de(faringitis_viral, dolor_garganta,   0.65, 0.80).
sintoma_de(faringitis_viral, tos,              0.25, 0.05).
sintoma_de(faringitis_viral, congestion_nasal, 0.25, 0.05).
sintoma_de(faringitis_viral, ronquera,         0.20, 0.00).
sintoma_de(faringitis_viral, dificultad_tragar,0.20, 0.00).
sintoma_de(faringitis_viral, fiebre,           0.10, 0.00).
examen(faringitis_viral, 'No requiere exámenes').
especialista(faringitis_viral, 'Medicina general').
recomendacion(faringitis_viral, 'Gárgaras con agua tibia y sal, líquidos y reposo. No necesita antibiótico.').
fuente(faringitis_viral, 'NICE, Sore throat (acute): antimicrobial prescribing').

% ---------------------------------------------------------------- Rinitis alérgica
enfermedad(rinitis_alergica, 'J30', 'Rinitis alérgica', orl_ojos, leve, alta).
sintoma_de(rinitis_alergica, estornudos,         0.50, 0.40).
sintoma_de(rinitis_alergica, picazon_nariz,      0.50, 0.10).
sintoma_de(rinitis_alergica, contacto_alergenos, 0.50, 0.20).
sintoma_de(rinitis_alergica, congestion_nasal,   0.35, 0.30).
sintoma_de(rinitis_alergica, picazon_ojos,       0.30, 0.05).
sintoma_de(rinitis_alergica, lagrimeo,           0.15, 0.00).
contexto(rinitis_alergica, antecedente(alergias), suma(0.15)).
contexto(rinitis_alergica, antecedente(asma), suma(0.05)).
examen(rinitis_alergica, 'Diagnóstico clínico; pruebas de alergia si es persistente').
especialista(rinitis_alergica, 'Medicina general; Alergología').
recomendacion(rinitis_alergica, 'Lavados nasales, evita el polvo y las mascotas en el cuarto; lava la ropa de cama cada semana.').
fuente(rinitis_alergica, 'ARIA, Allergic Rhinitis and its Impact on Asthma guidelines').

% ---------------------------------------------------------------- Tapón de cerumen
enfermedad(tapon_cerumen, 'H61.2', 'Tapón de cerumen', orl_ojos, leve, media).
sintoma_de(tapon_cerumen, oido_tapado,   0.75, 0.80).
sintoma_de(tapon_cerumen, cera_oido,     0.45, 0.10).
sintoma_de(tapon_cerumen, zumbido_oido,  0.25, 0.00).
sintoma_de(tapon_cerumen, dolor_oido,    0.10, 0.00).
sintoma_de(tapon_cerumen, mareo,         0.05, 0.00).
examen(tapon_cerumen, 'Otoscopia').
especialista(tapon_cerumen, 'Medicina general').
recomendacion(tapon_cerumen, 'No uses copitos ni objetos; unas gotas de aceite mineral pueden ablandarlo. El lavado lo hace el médico.').
fuente(tapon_cerumen, 'AAO-HNS, Clinical Practice Guideline: Earwax (Cerumen Impaction)').
