:- encoding(utf8).
% Sistema: infecciosas y tropicales (14)
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Dengue
enfermedad(dengue, 'A90', 'Dengue', infecciosas, moderada, alta).
sintoma_de(dengue, fiebre,            0.70, 0.60).
sintoma_de(dengue, dolor_retroocular, 0.50, 0.10).
sintoma_de(dengue, mialgias,          0.40, 0.10).
sintoma_de(dengue, artralgias,        0.30, 0.05).
sintoma_de(dengue, erupcion,          0.30, 0.05).
sintoma_de(dengue, dolor_cabeza,      0.25, 0.05).
contexto(dengue, viaje(zona_endemica), suma(0.20)).
contexto(dengue, temporada(lluvias),   suma(0.05)).
examen(dengue, 'Hemograma con recuento de plaquetas').
examen(dengue, 'Prueba NS1 o IgM para dengue').
especialista(dengue, 'Medicina general').
recomendacion(dengue, 'Hidratación abundante y reposo.').
recomendacion(dengue, 'Evita el ibuprofeno y la aspirina; consulta si hay sangrado o dolor abdominal intenso.').
fuente(dengue, 'MinSalud Colombia, Guía de práctica clínica de dengue').

% ---------------------------------------------------------------- Chikungunya
enfermedad(chikungunya, 'A92.0', 'Chikungunya', infecciosas, moderada, media).
sintoma_de(chikungunya, artralgias,           0.65, 0.60).
sintoma_de(chikungunya, fiebre_alta,          0.45, 0.10).
sintoma_de(chikungunya, fiebre,               0.40, 0.50).
sintoma_de(chikungunya, articulacion_hinchada,0.45, 0.05).
sintoma_de(chikungunya, erupcion,             0.25, 0.05).
sintoma_de(chikungunya, rigidez_matutina,     0.20, 0.00).
sintoma_de(chikungunya, mialgias,             0.15, 0.00).
contexto(chikungunya, viaje(zona_endemica), suma(0.20)).
examen(chikungunya, 'RT-PCR o IgM para chikungunya').
examen(chikungunya, 'Hemograma').
especialista(chikungunya, 'Medicina general').
recomendacion(chikungunya, 'Reposo, hidratación y acetaminofén para el dolor; no uses aspirina hasta descartar dengue.').
fuente(chikungunya, 'INS Colombia, Protocolo de vigilancia de chikungunya').

% ---------------------------------------------------------------- Zika
enfermedad(zika, 'A92.5', 'Zika', infecciosas, leve, media).
sintoma_de(zika, erupcion,      0.60, 0.50).
sintoma_de(zika, ojo_rojo,      0.50, 0.10).
sintoma_de(zika, picazon_piel,  0.35, 0.05).
sintoma_de(zika, fiebre,        0.20, 0.00).
sintoma_de(zika, artralgias,    0.30, 0.05).
sintoma_de(zika, dolor_cabeza,  0.15, 0.00).
contexto(zika, viaje(zona_endemica), suma(0.20)).
examen(zika, 'RT-PCR para zika').
especialista(zika, 'Medicina general; control prenatal si hay embarazo').
recomendacion(zika, 'Reposo, líquidos y protección contra mosquitos para no contagiar a otros.').
recomendacion(zika, 'Si estás embarazada, avisa en tu control prenatal.').
fuente(zika, 'OMS, Nota descriptiva Enfermedad por el virus de Zika').

% ---------------------------------------------------------------- Malaria
enfermedad(malaria, 'B54', 'Malaria (paludismo)', infecciosas, alta, baja).
sintoma_de(malaria, fiebre_intermitente, 0.70, 0.40).
sintoma_de(malaria, escalofrios,         0.50, 0.30).
sintoma_de(malaria, fiebre,              0.40, 0.70).
sintoma_de(malaria, sudoracion,          0.30, 0.05).
sintoma_de(malaria, dolor_cabeza,        0.20, 0.00).
sintoma_de(malaria, cansancio,           0.15, 0.00).
sintoma_de(malaria, palidez,             0.20, 0.00).
contexto(malaria, viaje(zona_endemica), requiere).
contexto(malaria, viaje(zona_rural),    suma(0.15)).
examen(malaria, 'Gota gruesa o prueba rápida de malaria (el mismo día)').
especialista(malaria, 'Medicina general; Infectología en casos graves').
recomendacion(malaria, 'Consulta el mismo día: el tratamiento es gratuito en Colombia y no debe retrasarse.').
fuente(malaria, 'MinSalud Colombia, Guía de atención clínica de malaria').

% ---------------------------------------------------------------- Leptospirosis
enfermedad(leptospirosis, 'A27', 'Leptospirosis', infecciosas, alta, baja).
sintoma_de(leptospirosis, contacto_agua_estancada, 0.60, 0.50).
sintoma_de(leptospirosis, fiebre,                  0.40, 0.60).
sintoma_de(leptospirosis, dolor_pantorrilla,       0.45, 0.10).
sintoma_de(leptospirosis, ojo_rojo,                0.30, 0.05).
sintoma_de(leptospirosis, mialgias,                0.25, 0.05).
sintoma_de(leptospirosis, ictericia,               0.30, 0.00).
sintoma_de(leptospirosis, dolor_cabeza,            0.15, 0.00).
contexto(leptospirosis, temporada(lluvias), suma(0.10)).
contexto(leptospirosis, viaje(zona_rural), suma(0.10)).
examen(leptospirosis, 'IgM para leptospira (ELISA) y función renal').
especialista(leptospirosis, 'Medicina general; Infectología').
recomendacion(leptospirosis, 'Consulta pronto: necesita antibiótico formulado por un médico.').
fuente(leptospirosis, 'INS Colombia, Protocolo de vigilancia de leptospirosis').

% ---------------------------------------------------------------- Fiebre amarilla
enfermedad(fiebre_amarilla, 'A95', 'Fiebre amarilla', infecciosas, critica, baja).
sintoma_de(fiebre_amarilla, ictericia,      0.60, 0.30).
sintoma_de(fiebre_amarilla, fiebre,         0.40, 0.70).
sintoma_de(fiebre_amarilla, dolor_lumbar,   0.25, 0.00).
sintoma_de(fiebre_amarilla, vomito,         0.25, 0.00).
sintoma_de(fiebre_amarilla, sangrado,       0.30, 0.00).
sintoma_de(fiebre_amarilla, mialgias,       0.15, 0.00).
contexto(fiebre_amarilla, viaje(zona_endemica), requiere).
contexto(fiebre_amarilla, viaje(zona_rural),    suma(0.10)).
examen(fiebre_amarilla, 'RT-PCR o IgM para fiebre amarilla; pruebas de función hepática').
especialista(fiebre_amarilla, 'Urgencias; Infectología').
recomendacion(fiebre_amarilla, 'Requiere valoración hospitalaria. La vacuna (una sola dosis) la previene.').
fuente(fiebre_amarilla, 'OMS, Nota descriptiva Fiebre amarilla').

% ---------------------------------------------------------------- Varicela
enfermedad(varicela, 'B01', 'Varicela', infecciosas, leve, media).
sintoma_de(varicela, ampollas_cuerpo, 0.80, 0.70).
sintoma_de(varicela, picazon_piel,    0.35, 0.05).
sintoma_de(varicela, fiebre,          0.25, 0.05).
sintoma_de(varicela, erupcion,        0.25, 0.10).
sintoma_de(varicela, contacto_enfermo,0.25, 0.00).
sintoma_de(varicela, cansancio,       0.10, 0.00).
examen(varicela, 'Diagnóstico clínico; no suele requerir exámenes').
especialista(varicela, 'Medicina general o Pediatría').
recomendacion(varicela, 'Acetaminofén para la fiebre (nunca aspirina), uñas cortas y baños con agua tibia.').
recomendacion(varicela, 'No vayas al colegio o al trabajo hasta que todas las lesiones tengan costra.').
fuente(varicela, 'OMS, Varicela y herpes zóster: documento de posición').

% ---------------------------------------------------------------- Sarampión
enfermedad(sarampion, 'B05', 'Sarampión', infecciosas, alta, baja).
sintoma_de(sarampion, manchas_cara_tronco, 0.70, 0.60).
sintoma_de(sarampion, fiebre_alta,         0.40, 0.20).
sintoma_de(sarampion, fiebre,              0.30, 0.60).
sintoma_de(sarampion, ojo_rojo,            0.35, 0.10).
sintoma_de(sarampion, tos,                 0.30, 0.10).
sintoma_de(sarampion, congestion_nasal,    0.20, 0.05).
sintoma_de(sarampion, erupcion,            0.30, 0.40).
examen(sarampion, 'IgM para sarampión (notificación obligatoria)').
especialista(sarampion, 'Medicina general; Pediatría').
recomendacion(sarampion, 'Aislamiento y valoración médica el mismo día; revisa el carné de vacunas de la familia.').
fuente(sarampion, 'INS Colombia, Protocolo de vigilancia de sarampión y rubéola').

% ---------------------------------------------------------------- Rubéola
enfermedad(rubeola, 'B06', 'Rubéola', infecciosas, moderada, baja).
sintoma_de(rubeola, erupcion,             0.50, 0.60).
sintoma_de(rubeola, ganglios_inflamados,  0.50, 0.20).
sintoma_de(rubeola, manchas_cara_tronco,  0.40, 0.10).
sintoma_de(rubeola, fiebre,               0.20, 0.05).
sintoma_de(rubeola, artralgias,           0.20, 0.00).
sintoma_de(rubeola, ojo_rojo,             0.15, 0.00).
examen(rubeola, 'IgM para rubéola (notificación obligatoria)').
especialista(rubeola, 'Medicina general; control prenatal si hay embarazo').
recomendacion(rubeola, 'Evita el contacto con embarazadas; consulta para confirmar el diagnóstico.').
fuente(rubeola, 'INS Colombia, Protocolo de vigilancia de sarampión y rubéola').

% ---------------------------------------------------------------- Parotiditis
enfermedad(parotiditis, 'B26', 'Parotiditis (paperas)', infecciosas, leve, baja).
sintoma_de(parotiditis, paperas_hinchazon, 0.85, 0.70).
sintoma_de(parotiditis, fiebre,            0.25, 0.05).
sintoma_de(parotiditis, dificultad_tragar, 0.25, 0.00).
sintoma_de(parotiditis, dolor_cabeza,      0.10, 0.00).
sintoma_de(parotiditis, dolor_oido,        0.20, 0.00).
examen(parotiditis, 'Diagnóstico clínico; IgM si hay dudas').
especialista(parotiditis, 'Medicina general').
recomendacion(parotiditis, 'Reposo, compresas tibias, comidas blandas y aislamiento por 5 días.').
fuente(parotiditis, 'OMS, Parotiditis: documento de posición').

% ---------------------------------------------------------------- Mononucleosis
enfermedad(mononucleosis, 'B27', 'Mononucleosis infecciosa', infecciosas, leve, baja).
sintoma_de(mononucleosis, ganglios_inflamados, 0.55, 0.50).
sintoma_de(mononucleosis, dolor_garganta,      0.40, 0.30).
sintoma_de(mononucleosis, cansancio,           0.45, 0.30).
sintoma_de(mononucleosis, fiebre,              0.30, 0.20).
sintoma_de(mononucleosis, placas_amigdalas,    0.25, 0.00).
sintoma_de(mononucleosis, dolor_hipocondrio_derecho, 0.15, 0.00).
contexto(mononucleosis, edad_min(12), suma(0.05)).
contexto(mononucleosis, edad_min(35), excluye).
examen(mononucleosis, 'Hemograma y prueba de anticuerpos heterófilos (Monospot)').
especialista(mononucleosis, 'Medicina general').
recomendacion(mononucleosis, 'Reposo y líquidos; evita deportes de contacto por 4 semanas.').
fuente(mononucleosis, 'CDC, About Infectious Mononucleosis').

% ---------------------------------------------------------------- Hepatitis A
enfermedad(hepatitis_a, 'B15', 'Hepatitis A', infecciosas, moderada, media).
sintoma_de(hepatitis_a, ictericia,                 0.70, 0.40).
sintoma_de(hepatitis_a, orina_oscura,              0.50, 0.10).
sintoma_de(hepatitis_a, dolor_hipocondrio_derecho, 0.35, 0.05).
sintoma_de(hepatitis_a, nauseas,                   0.25, 0.05).
sintoma_de(hepatitis_a, perdida_apetito,           0.25, 0.05).
sintoma_de(hepatitis_a, cansancio,                 0.20, 0.00).
sintoma_de(hepatitis_a, fiebre,                    0.15, 0.00).
sintoma_de(hepatitis_a, agua_no_potable,           0.20, 0.00).
examen(hepatitis_a, 'IgM anti-VHA y pruebas de función hepática').
especialista(hepatitis_a, 'Medicina general').
recomendacion(hepatitis_a, 'Reposo, no tomar alcohol ni medicamentos sin fórmula; lavado de manos estricto.').
fuente(hepatitis_a, 'OMS, Nota descriptiva Hepatitis A').

% ---------------------------------------------------------------- Fiebre tifoidea
enfermedad(fiebre_tifoidea, 'A01.0', 'Fiebre tifoidea', infecciosas, alta, baja).
sintoma_de(fiebre_tifoidea, fiebre,          0.45, 0.70).
sintoma_de(fiebre_tifoidea, fiebre_alta,     0.30, 0.10).
sintoma_de(fiebre_tifoidea, dolor_abdominal, 0.35, 0.10).
sintoma_de(fiebre_tifoidea, agua_no_potable, 0.40, 0.10).
sintoma_de(fiebre_tifoidea, estrenimiento,   0.20, 0.00).
sintoma_de(fiebre_tifoidea, dolor_cabeza,    0.20, 0.00).
sintoma_de(fiebre_tifoidea, cansancio,       0.15, 0.00).
contexto(fiebre_tifoidea, duracion_min(5), suma(0.15)).
examen(fiebre_tifoidea, 'Hemocultivo').
examen(fiebre_tifoidea, 'Hemograma').
especialista(fiebre_tifoidea, 'Medicina general; Infectología').
recomendacion(fiebre_tifoidea, 'Consulta pronto: requiere antibiótico formulado. Bebe solo agua hervida o tratada.').
fuente(fiebre_tifoidea, 'OMS, Nota descriptiva Fiebre tifoidea').

% ---------------------------------------------------------------- Leishmaniasis
enfermedad(leishmaniasis, 'B55.1', 'Leishmaniasis cutánea', infecciosas, moderada, baja).
sintoma_de(leishmaniasis, ulcera_piel,         0.80, 0.80).
sintoma_de(leishmaniasis, picadura_insecto,    0.25, 0.00).
sintoma_de(leishmaniasis, ganglios_inflamados, 0.20, 0.00).
sintoma_de(leishmaniasis, herida_reciente,     0.10, 0.00).
contexto(leishmaniasis, viaje(zona_rural),    suma(0.25)).
contexto(leishmaniasis, viaje(zona_endemica), suma(0.10)).
contexto(leishmaniasis, duracion_min(14), suma(0.10)).
examen(leishmaniasis, 'Frotis directo o biopsia de la lesión').
especialista(leishmaniasis, 'Medicina general; Dermatología').
recomendacion(leishmaniasis, 'Mantén la lesión limpia y cubierta; el tratamiento lo entrega gratis el programa de ETV.').
fuente(leishmaniasis, 'MinSalud Colombia, Guía de atención clínica de leishmaniasis').
