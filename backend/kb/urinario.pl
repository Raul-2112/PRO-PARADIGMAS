:- encoding(utf8).
% Sistema: urinario y renal (6)
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Infección urinaria
enfermedad(infeccion_urinaria, 'N39.0', 'Infección urinaria (cistitis)', urinario, leve, alta).
sintoma_de(infeccion_urinaria, ardor_orinar,      0.70, 0.70).
sintoma_de(infeccion_urinaria, orinar_frecuente,  0.45, 0.10).
sintoma_de(infeccion_urinaria, urgencia_orinar,   0.40, 0.10).
sintoma_de(infeccion_urinaria, dolor_bajo_vientre,0.30, 0.05).
sintoma_de(infeccion_urinaria, orina_turbia,      0.30, 0.05).
sintoma_de(infeccion_urinaria, sangre_orina,      0.15, 0.00).
contexto(infeccion_urinaria, sexo(f), suma(0.10)).
examen(infeccion_urinaria, 'Parcial de orina y urocultivo').
especialista(infeccion_urinaria, 'Medicina general').
recomendacion(infeccion_urinaria, 'Toma abundante agua y consulta: necesita antibiótico formulado.').
fuente(infeccion_urinaria, 'IDSA, Guidelines for uncomplicated cystitis and pyelonephritis').

% ---------------------------------------------------------------- Pielonefritis
enfermedad(pielonefritis, 'N10', 'Pielonefritis (infección del riñón)', urinario, alta, media).
sintoma_de(pielonefritis, dolor_costado,    0.50, 0.40).
sintoma_de(pielonefritis, fiebre,           0.45, 0.60).
sintoma_de(pielonefritis, ardor_orinar,     0.40, 0.20).
sintoma_de(pielonefritis, escalofrios,      0.30, 0.05).
sintoma_de(pielonefritis, dolor_lumbar,     0.25, 0.05).
sintoma_de(pielonefritis, vomito,           0.20, 0.00).
sintoma_de(pielonefritis, orinar_frecuente, 0.15, 0.00).
contexto(pielonefritis, sexo(f), suma(0.05)).
contexto(pielonefritis, embarazo, suma(0.10)).
examen(pielonefritis, 'Parcial de orina, urocultivo y hemograma').
especialista(pielonefritis, 'Medicina general; Urgencias si hay vómito o mal estado general').
recomendacion(pielonefritis, 'Busca atención médica hoy: necesita antibiótico y a veces hospitalización.').
fuente(pielonefritis, 'IDSA, Guidelines for uncomplicated cystitis and pyelonephritis').

% ---------------------------------------------------------------- Cálculos renales
enfermedad(calculos_renales, 'N20', 'Cálculos renales (cólico renal)', urinario, moderada, media).
sintoma_de(calculos_renales, dolor_costado, 0.80, 0.70).
sintoma_de(calculos_renales, sangre_orina,  0.40, 0.05).
sintoma_de(calculos_renales, nauseas,       0.25, 0.00).
sintoma_de(calculos_renales, vomito,        0.20, 0.00).
sintoma_de(calculos_renales, urgencia_orinar, 0.15, 0.00).
contexto(calculos_renales, sexo(m), suma(0.05)).
examen(calculos_renales, 'Parcial de orina y ecografía renal o tomografía').
especialista(calculos_renales, 'Urgencias si el dolor es intenso; Urología').
recomendacion(calculos_renales, 'Toma abundante agua. Ve a urgencias si hay fiebre o el dolor no cede.').
fuente(calculos_renales, 'EAU, Guidelines on Urolithiasis').

% ---------------------------------------------------------------- Hiperplasia prostática
enfermedad(hiperplasia_prostatica, 'N40', 'Hiperplasia prostática benigna', urinario, leve, alta).
sintoma_de(hiperplasia_prostatica, chorro_debil,        0.65, 0.50).
sintoma_de(hiperplasia_prostatica, orinar_noche,        0.50, 0.20).
sintoma_de(hiperplasia_prostatica, vaciado_incompleto,  0.45, 0.10).
sintoma_de(hiperplasia_prostatica, orinar_frecuente,    0.25, 0.05).
sintoma_de(hiperplasia_prostatica, urgencia_orinar,     0.20, 0.00).
contexto(hiperplasia_prostatica, sexo(m), requiere).
contexto(hiperplasia_prostatica, edad_min(45), requiere).
examen(hiperplasia_prostatica, 'Antígeno prostático (PSA) y ecografía de vías urinarias').
especialista(hiperplasia_prostatica, 'Urología').
recomendacion(hiperplasia_prostatica, 'Reduce líquidos en la noche, el café y el alcohol; consulta para estudio.').
fuente(hiperplasia_prostatica, 'AUA, Management of Lower Urinary Tract Symptoms Attributed to BPH').

% ---------------------------------------------------------------- Prostatitis
enfermedad(prostatitis, 'N41', 'Prostatitis', urinario, moderada, baja).
sintoma_de(prostatitis, dolor_perineal,   0.70, 0.60).
sintoma_de(prostatitis, ardor_orinar,     0.40, 0.20).
sintoma_de(prostatitis, fiebre,           0.30, 0.05).
sintoma_de(prostatitis, chorro_debil,     0.20, 0.00).
sintoma_de(prostatitis, orinar_frecuente, 0.20, 0.00).
contexto(prostatitis, sexo(m), requiere).
contexto(prostatitis, edad_min(18), requiere).
examen(prostatitis, 'Parcial de orina, urocultivo y valoración médica').
especialista(prostatitis, 'Medicina general; Urología').
recomendacion(prostatitis, 'Consulta pronto: necesita antibiótico por varias semanas.').
fuente(prostatitis, 'EAU, Guidelines on Urological Infections').

% ---------------------------------------------------------------- Uretritis
enfermedad(uretritis, 'N34', 'Uretritis (infección de transmisión sexual)', urinario, moderada, media).
sintoma_de(uretritis, secrecion_uretral,         0.75, 0.50).
sintoma_de(uretritis, relaciones_sin_proteccion, 0.50, 0.40).
sintoma_de(uretritis, ardor_orinar,              0.40, 0.30).
sintoma_de(uretritis, picazon_vaginal,           0.10, 0.00).
sintoma_de(uretritis, dolor_bajo_vientre,        0.10, 0.00).
contexto(uretritis, edad_min(12), requiere).
examen(uretritis, 'Pruebas para gonorrea y clamidia; ofrecer prueba de VIH y sífilis').
especialista(uretritis, 'Medicina general').
recomendacion(uretritis, 'Consulta junto con tu pareja; usa preservativo hasta terminar el tratamiento.').
fuente(uretritis, 'MinSalud Colombia, Guía de práctica clínica de infecciones de transmisión sexual').
