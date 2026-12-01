:- encoding(utf8).
% Sistema: endocrino y metabólico (8)
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Diabetes tipo 2
enfermedad(diabetes_t2, 'E11', 'Diabetes tipo 2', endocrino, moderada, alta).
sintoma_de(diabetes_t2, sed_excesiva,     0.55, 0.40).
sintoma_de(diabetes_t2, orinar_frecuente, 0.50, 0.30).
sintoma_de(diabetes_t2, heridas_lentas,   0.35, 0.05).
sintoma_de(diabetes_t2, vision_borrosa,   0.20, 0.00).
sintoma_de(diabetes_t2, cansancio,        0.15, 0.00).
sintoma_de(diabetes_t2, sobrepeso,        0.25, 0.05).
sintoma_de(diabetes_t2, hormigueo_pies,   0.25, 0.00).
contexto(diabetes_t2, edad_min(35), suma(0.10)).
contexto(diabetes_t2, antecedente(obesidad), suma(0.10)).
contexto(diabetes_t2, antecedente(diabetes), suma(0.40)).
examen(diabetes_t2, 'Glucemia en ayunas y hemoglobina glicosilada (HbA1c)').
especialista(diabetes_t2, 'Medicina general; Endocrinología').
recomendacion(diabetes_t2, 'Reduce azúcares y harinas, camina 30 minutos al día y controla tu peso.').
fuente(diabetes_t2, 'ADA, Standards of Care in Diabetes').

% ---------------------------------------------------------------- Diabetes tipo 1
enfermedad(diabetes_t1, 'E10', 'Diabetes tipo 1', endocrino, alta, baja).
sintoma_de(diabetes_t1, sed_excesiva,     0.55, 0.50).
sintoma_de(diabetes_t1, orinar_frecuente, 0.50, 0.40).
sintoma_de(diabetes_t1, perdida_peso,     0.55, 0.20).
sintoma_de(diabetes_t1, hambre_excesiva,  0.35, 0.05).
sintoma_de(diabetes_t1, cansancio,        0.20, 0.00).
contexto(diabetes_t1, edad_max(30), suma(0.15)).
contexto(diabetes_t1, edad_min(40), excluye).
examen(diabetes_t1, 'Glucemia, HbA1c y cetonas en sangre u orina').
especialista(diabetes_t1, 'Endocrinología (cita prioritaria)').
recomendacion(diabetes_t1, 'Consulta pronto. Si aparece vómito o aliento a fruta, ve a urgencias.').
fuente(diabetes_t1, 'ADA, Standards of Care in Diabetes').

% ---------------------------------------------------------------- Cetoacidosis
enfermedad(cetoacidosis, 'E10.1', 'Cetoacidosis diabética', endocrino, critica, baja).
sintoma_de(cetoacidosis, aliento_frutal,    0.70, 0.30).
sintoma_de(cetoacidosis, sed_excesiva,      0.40, 0.40).
sintoma_de(cetoacidosis, vomito,            0.35, 0.20).
sintoma_de(cetoacidosis, respiracion_rapida,0.35, 0.00).
sintoma_de(cetoacidosis, dolor_abdominal,   0.25, 0.00).
sintoma_de(cetoacidosis, confusion,         0.25, 0.00).
contexto(cetoacidosis, antecedente(diabetes), suma(0.25)).
examen(cetoacidosis, 'Glucemia, cetonas y gases arteriales en urgencias').
especialista(cetoacidosis, 'Urgencias').
recomendacion(cetoacidosis, 'Ve a urgencias ahora.').
fuente(cetoacidosis, 'ADA, Hyperglycemic Crises in Adult Patients with Diabetes').

% ---------------------------------------------------------------- Hipoglucemia
enfermedad(hipoglucemia, 'E16.2', 'Hipoglucemia (azúcar baja)', endocrino, alta, baja).
sintoma_de(hipoglucemia, temblor,       0.50, 0.20).
sintoma_de(hipoglucemia, sudoracion,    0.50, 0.20).
sintoma_de(hipoglucemia, hambre_excesiva, 0.30, 0.00).
sintoma_de(hipoglucemia, palpitaciones, 0.25, 0.00).
sintoma_de(hipoglucemia, mareo,         0.25, 0.00).
sintoma_de(hipoglucemia, confusion,     0.30, 0.00).
contexto(hipoglucemia, antecedente(diabetes), suma(0.35)).
examen(hipoglucemia, 'Glucometría inmediata').
especialista(hipoglucemia, 'Medicina general; Endocrinología').
recomendacion(hipoglucemia, 'Si estás consciente, toma de inmediato un vaso de jugo o 3 cucharadas de azúcar en agua y repite la glucometría en 15 minutos.').
fuente(hipoglucemia, 'ADA, Standards of Care in Diabetes: Hypoglycemia').

% ---------------------------------------------------------------- Hipotiroidismo
enfermedad(hipotiroidismo, 'E03', 'Hipotiroidismo', endocrino, leve, media).
sintoma_de(hipotiroidismo, intolerancia_frio, 0.50, 0.30).
sintoma_de(hipotiroidismo, aumento_peso,      0.40, 0.20).
sintoma_de(hipotiroidismo, cansancio,         0.35, 0.30).
sintoma_de(hipotiroidismo, piel_seca,         0.30, 0.05).
sintoma_de(hipotiroidismo, estrenimiento,     0.25, 0.00).
sintoma_de(hipotiroidismo, caida_cabello,     0.25, 0.00).
sintoma_de(hipotiroidismo, bocio,             0.25, 0.00).
contexto(hipotiroidismo, sexo(f), suma(0.10)).
examen(hipotiroidismo, 'TSH y T4 libre').
especialista(hipotiroidismo, 'Medicina general; Endocrinología').
recomendacion(hipotiroidismo, 'Confirma con exámenes; el tratamiento es sencillo y muy eficaz.').
fuente(hipotiroidismo, 'ATA, Guidelines for the Treatment of Hypothyroidism').

% ---------------------------------------------------------------- Hipertiroidismo
enfermedad(hipertiroidismo, 'E05', 'Hipertiroidismo', endocrino, moderada, baja).
sintoma_de(hipertiroidismo, intolerancia_calor, 0.50, 0.30).
sintoma_de(hipertiroidismo, perdida_peso,       0.45, 0.20).
sintoma_de(hipertiroidismo, palpitaciones,      0.40, 0.20).
sintoma_de(hipertiroidismo, temblor,            0.35, 0.05).
sintoma_de(hipertiroidismo, nerviosismo,        0.30, 0.05).
sintoma_de(hipertiroidismo, bocio,              0.30, 0.00).
sintoma_de(hipertiroidismo, diarrea,            0.10, 0.00).
contexto(hipertiroidismo, sexo(f), suma(0.10)).
examen(hipertiroidismo, 'TSH y T4 libre').
especialista(hipertiroidismo, 'Endocrinología').
recomendacion(hipertiroidismo, 'Evita el café y los energizantes hasta que te valoren.').
fuente(hipertiroidismo, 'ATA, Guidelines for Hyperthyroidism').

% ---------------------------------------------------------------- Anemia
enfermedad(anemia_ferropenica, 'D50', 'Anemia por falta de hierro', endocrino, leve, alta).
sintoma_de(anemia_ferropenica, palidez,             0.60, 0.40).
sintoma_de(anemia_ferropenica, cansancio,           0.45, 0.40).
sintoma_de(anemia_ferropenica, mareo,               0.25, 0.00).
sintoma_de(anemia_ferropenica, dificultad_respirar, 0.15, 0.00).
sintoma_de(anemia_ferropenica, caida_cabello,       0.20, 0.00).
sintoma_de(anemia_ferropenica, palpitaciones,       0.15, 0.00).
contexto(anemia_ferropenica, sexo(f), suma(0.10)).
contexto(anemia_ferropenica, embarazo, suma(0.10)).
examen(anemia_ferropenica, 'Hemograma y ferritina').
especialista(anemia_ferropenica, 'Medicina general').
recomendacion(anemia_ferropenica, 'Come carnes rojas, hígado, fríjoles y lentejas con jugos cítricos; el hierro lo formula el médico.').
fuente(anemia_ferropenica, 'OMS, Anemia: nota descriptiva').

% ---------------------------------------------------------------- Dislipidemia
enfermedad(dislipidemia, 'E78', 'Dislipidemia (colesterol o triglicéridos altos)', endocrino, leve, alta).
sintoma_de(dislipidemia, xantelasma,     0.70, 0.05).
sintoma_de(dislipidemia, sobrepeso,      0.40, 0.10).
sintoma_de(dislipidemia, presion_alta_medida, 0.20, 0.00).
sintoma_de(dislipidemia, dolor_pecho_esfuerzo, 0.10, 0.00).
contexto(dislipidemia, antecedente(obesidad), suma(0.15)).
contexto(dislipidemia, antecedente(diabetes), suma(0.10)).
contexto(dislipidemia, edad_min(40), suma(0.10)).
examen(dislipidemia, 'Perfil lipídico en ayunas (requiere estudio: no tiene síntomas propios)').
especialista(dislipidemia, 'Medicina general').
recomendacion(dislipidemia, 'Menos frituras y azúcares, más fibra y actividad física.').
fuente(dislipidemia, 'MinSalud Colombia, Guía de práctica clínica de dislipidemias').
