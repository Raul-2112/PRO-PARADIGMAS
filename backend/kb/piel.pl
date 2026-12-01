:- encoding(utf8).
% Sistema: piel (10)
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Dermatitis atópica
enfermedad(dermatitis_atopica, 'L20', 'Dermatitis atópica', piel, leve, alta).
sintoma_de(dermatitis_atopica, picazon_piel,       0.55, 0.60).
sintoma_de(dermatitis_atopica, piel_seca,          0.55, 0.30).
sintoma_de(dermatitis_atopica, erupcion,           0.35, 0.20).
sintoma_de(dermatitis_atopica, contacto_alergenos, 0.20, 0.00).
sintoma_de(dermatitis_atopica, dificultad_dormir,  0.10, 0.00).
contexto(dermatitis_atopica, antecedente(alergias), suma(0.15)).
contexto(dermatitis_atopica, antecedente(asma), suma(0.10)).
contexto(dermatitis_atopica, edad_max(12), suma(0.10)).
examen(dermatitis_atopica, 'Diagnóstico clínico').
especialista(dermatitis_atopica, 'Medicina general; Dermatología').
recomendacion(dermatitis_atopica, 'Hidrata la piel 2 veces al día, baños cortos con agua tibia y jabón suave; no te rasques.').
fuente(dermatitis_atopica, 'AAD, Guidelines of care for atopic dermatitis').

% ---------------------------------------------------------------- Dermatitis de contacto
enfermedad(dermatitis_contacto, 'L25', 'Dermatitis de contacto', piel, leve, alta).
sintoma_de(dermatitis_contacto, erupcion_contacto, 0.80, 0.70).
sintoma_de(dermatitis_contacto, picazon_piel,      0.40, 0.20).
sintoma_de(dermatitis_contacto, erupcion,          0.35, 0.30).
sintoma_de(dermatitis_contacto, dolor_ardor_piel,  0.20, 0.00).
sintoma_de(dermatitis_contacto, ampollas_cuerpo,   0.05, 0.00).
examen(dermatitis_contacto, 'Diagnóstico clínico; pruebas de parche si se repite').
especialista(dermatitis_contacto, 'Medicina general; Dermatología').
recomendacion(dermatitis_contacto, 'Identifica y evita el producto que la causó; lava la zona con agua y jabón suave.').
fuente(dermatitis_contacto, 'AAD, Contact dermatitis: diagnosis and treatment').

% ---------------------------------------------------------------- Acné
enfermedad(acne, 'L70', 'Acné', piel, leve, alta).
sintoma_de(acne, granos,     0.85, 0.80).
sintoma_de(acne, piel_grasa, 0.40, 0.10).
sintoma_de(acne, menstruacion_irregular, 0.10, 0.00).
sintoma_de(acne, dolor_ardor_piel, 0.05, 0.00).
contexto(acne, edad_min(12), suma(0.10)).
contexto(acne, edad_min(40), excluye).
examen(acne, 'Diagnóstico clínico').
especialista(acne, 'Dermatología').
recomendacion(acne, 'Lava la cara 2 veces al día con jabón suave, no te exprimas los granos y usa productos "no comedogénicos".').
fuente(acne, 'AAD, Guidelines of care for the management of acne vulgaris').

% ---------------------------------------------------------------- Micosis (tiña)
enfermedad(tina, 'B35', 'Micosis de la piel (tiña)', piel, leve, alta).
sintoma_de(tina, lesion_circular, 0.75, 0.50).
sintoma_de(tina, entre_dedos,     0.60, 0.30).
sintoma_de(tina, picazon_piel,    0.40, 0.30).
sintoma_de(tina, erupcion,        0.20, 0.10).
contexto(tina, antecedente(diabetes), suma(0.05)).
examen(tina, 'Examen directo con KOH si hay dudas').
especialista(tina, 'Medicina general; Dermatología').
recomendacion(tina, 'Mantén la piel limpia y seca, sobre todo entre los dedos; no compartas toallas ni calzado.').
fuente(tina, 'AAFP, Diagnosis and Management of Tinea Infections').

% ---------------------------------------------------------------- Urticaria
enfermedad(urticaria, 'L50', 'Urticaria', piel, leve, alta).
sintoma_de(urticaria, ronchas,           0.85, 0.80).
sintoma_de(urticaria, picazon_piel,      0.40, 0.30).
sintoma_de(urticaria, alimento_alergeno, 0.15, 0.00).
sintoma_de(urticaria, contacto_alergenos,0.10, 0.00).
sintoma_de(urticaria, erupcion,          0.20, 0.00).
examen(urticaria, 'Diagnóstico clínico; estudio de alergias si se repite').
especialista(urticaria, 'Medicina general; Alergología').
recomendacion(urticaria, 'Evita lo que la desencadenó, usa ropa suave y compresas frías.').
recomendacion(urticaria, 'Ve a urgencias si se hinchan los labios o te cuesta respirar.').
fuente(urticaria, 'EAACI/GA²LEN, Guideline for urticaria').

% ---------------------------------------------------------------- Escabiosis
enfermedad(escabiosis, 'B86', 'Escabiosis (sarna)', piel, leve, media).
sintoma_de(escabiosis, picazon_nocturna, 0.80, 0.70).
sintoma_de(escabiosis, picazon_piel,     0.40, 0.60).
sintoma_de(escabiosis, erupcion,         0.30, 0.10).
sintoma_de(escabiosis, contacto_enfermo, 0.30, 0.05).
sintoma_de(escabiosis, dificultad_dormir,0.10, 0.00).
examen(escabiosis, 'Diagnóstico clínico; raspado de piel si hay dudas').
especialista(escabiosis, 'Medicina general').
recomendacion(escabiosis, 'Toda la familia debe tratarse al mismo tiempo; lava ropa y sábanas con agua caliente.').
fuente(escabiosis, 'OMS, Nota descriptiva Escabiosis').

% ---------------------------------------------------------------- Celulitis
enfermedad(celulitis, 'L03', 'Celulitis (infección de la piel)', piel, alta, media).
sintoma_de(celulitis, piel_roja_caliente, 0.80, 0.80).
sintoma_de(celulitis, herida_reciente,    0.35, 0.05).
sintoma_de(celulitis, fiebre,             0.25, 0.00).
sintoma_de(celulitis, escalofrios,        0.10, 0.00).
sintoma_de(celulitis, ganglios_inflamados,0.10, 0.00).
contexto(celulitis, antecedente(diabetes), suma(0.10)).
examen(celulitis, 'Diagnóstico clínico; hemograma si hay fiebre').
especialista(celulitis, 'Medicina general; Urgencias si avanza rápido').
recomendacion(celulitis, 'Consulta hoy: necesita antibiótico. Marca el borde de lo rojo para ver si avanza.').
fuente(celulitis, 'IDSA, Practice Guidelines for Skin and Soft Tissue Infections').

% ---------------------------------------------------------------- Herpes zóster
enfermedad(herpes_zoster, 'B02', 'Herpes zóster (culebrilla)', piel, moderada, media).
sintoma_de(herpes_zoster, ampollas_franja,  0.85, 0.80).
sintoma_de(herpes_zoster, dolor_ardor_piel, 0.50, 0.20).
sintoma_de(herpes_zoster, erupcion,         0.20, 0.05).
sintoma_de(herpes_zoster, picazon_piel,     0.10, 0.00).
sintoma_de(herpes_zoster, fiebre,           0.05, 0.00).
contexto(herpes_zoster, edad_min(50), suma(0.15)).
contexto(herpes_zoster, antecedente(inmunosupresion), suma(0.15)).
examen(herpes_zoster, 'Diagnóstico clínico').
especialista(herpes_zoster, 'Medicina general; Oftalmología urgente si afecta el ojo').
recomendacion(herpes_zoster, 'Consulta en las primeras 72 horas: el antiviral funciona mejor temprano.').
fuente(herpes_zoster, 'CDC, Shingles (Herpes Zoster) Clinical Overview').

% ---------------------------------------------------------------- Impétigo
enfermedad(impetigo, 'L01', 'Impétigo', piel, leve, media).
sintoma_de(impetigo, costras_miel,     0.85, 0.80).
sintoma_de(impetigo, picazon_piel,     0.20, 0.00).
sintoma_de(impetigo, erupcion,         0.25, 0.10).
sintoma_de(impetigo, contacto_enfermo, 0.20, 0.00).
sintoma_de(impetigo, herida_reciente,  0.15, 0.00).
contexto(impetigo, edad_max(12), suma(0.15)).
examen(impetigo, 'Diagnóstico clínico').
especialista(impetigo, 'Medicina general o Pediatría').
recomendacion(impetigo, 'Lava las lesiones con agua y jabón, uñas cortas y toallas individuales; es contagioso.').
fuente(impetigo, 'AAFP, Impetigo: Diagnosis and Treatment').

% ---------------------------------------------------------------- Psoriasis
enfermedad(psoriasis, 'L40', 'Psoriasis', piel, moderada, media).
sintoma_de(psoriasis, placas_escamosas, 0.85, 0.80).
sintoma_de(psoriasis, picazon_piel,     0.20, 0.00).
sintoma_de(psoriasis, artralgias,       0.15, 0.00).
sintoma_de(psoriasis, piel_seca,        0.20, 0.00).
sintoma_de(psoriasis, evento_estresante,0.10, 0.00).
contexto(psoriasis, duracion_min(30), suma(0.10)).
examen(psoriasis, 'Diagnóstico clínico; biopsia si hay dudas').
especialista(psoriasis, 'Dermatología').
recomendacion(psoriasis, 'Hidrata la piel, toma sol con moderación y evita el cigarrillo y el alcohol.').
fuente(psoriasis, 'AAD-NPF, Guidelines of care for psoriasis').
