:- encoding(utf8).
% Sistema: salud de la mujer (6)
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Vaginosis bacteriana
enfermedad(vaginosis, 'N76.0', 'Vaginosis bacteriana', mujer, leve, alta).
sintoma_de(vaginosis, flujo_mal_olor,  0.80, 0.70).
sintoma_de(vaginosis, picazon_vaginal, 0.20, 0.00).
sintoma_de(vaginosis, ardor_orinar,    0.10, 0.00).
sintoma_de(vaginosis, relaciones_sin_proteccion, 0.10, 0.00).
contexto(vaginosis, sexo(f), requiere).
contexto(vaginosis, edad_min(12), requiere).
examen(vaginosis, 'Examen del flujo (pH y frotis)').
especialista(vaginosis, 'Medicina general; Ginecología').
recomendacion(vaginosis, 'Evita duchas vaginales y jabones perfumados; consulta para tratamiento.').
fuente(vaginosis, 'CDC, Sexually Transmitted Infections Treatment Guidelines: Bacterial Vaginosis').

% ---------------------------------------------------------------- Candidiasis vaginal
enfermedad(candidiasis_vaginal, 'B37.3', 'Candidiasis vaginal', mujer, leve, alta).
sintoma_de(candidiasis_vaginal, flujo_grumoso,   0.75, 0.50).
sintoma_de(candidiasis_vaginal, picazon_vaginal, 0.65, 0.60).
sintoma_de(candidiasis_vaginal, ardor_orinar,    0.20, 0.00).
sintoma_de(candidiasis_vaginal, erupcion,        0.05, 0.00).
contexto(candidiasis_vaginal, sexo(f), requiere).
contexto(candidiasis_vaginal, edad_min(12), requiere).
contexto(candidiasis_vaginal, antecedente(diabetes), suma(0.10)).
contexto(candidiasis_vaginal, embarazo, suma(0.10)).
examen(candidiasis_vaginal, 'Examen del flujo (frotis con KOH)').
especialista(candidiasis_vaginal, 'Medicina general; Ginecología').
recomendacion(candidiasis_vaginal, 'Ropa interior de algodón, evita prendas muy ajustadas y duchas vaginales.').
fuente(candidiasis_vaginal, 'CDC, Sexually Transmitted Infections Treatment Guidelines: Vulvovaginal Candidiasis').

% ---------------------------------------------------------------- Dismenorrea
enfermedad(dismenorrea, 'N94.6', 'Dismenorrea (cólicos menstruales)', mujer, leve, alta).
sintoma_de(dismenorrea, colico_menstrual,   0.85, 0.80).
sintoma_de(dismenorrea, dolor_bajo_vientre, 0.30, 0.05).
sintoma_de(dismenorrea, dolor_lumbar,       0.15, 0.00).
sintoma_de(dismenorrea, nauseas,            0.10, 0.00).
sintoma_de(dismenorrea, dolor_cabeza,       0.05, 0.00).
contexto(dismenorrea, sexo(f), requiere).
contexto(dismenorrea, edad_min(10), requiere).
contexto(dismenorrea, embarazo, excluye).
examen(dismenorrea, 'Ecografía pélvica si el dolor es muy fuerte o empezó después de los 25 años').
especialista(dismenorrea, 'Medicina general; Ginecología').
recomendacion(dismenorrea, 'Calor local, ejercicio suave; consulta si el dolor no te deja hacer tus actividades.').
fuente(dismenorrea, 'ACOG, Dysmenorrhea and Endometriosis in the Adolescent').

% ---------------------------------------------------------------- Ovario poliquístico
enfermedad(ovario_poliquistico, 'E28.2', 'Síndrome de ovario poliquístico', mujer, leve, media).
sintoma_de(ovario_poliquistico, menstruacion_irregular, 0.70, 0.70).
sintoma_de(ovario_poliquistico, exceso_vello,           0.55, 0.20).
sintoma_de(ovario_poliquistico, granos,                 0.30, 0.05).
sintoma_de(ovario_poliquistico, sobrepeso,              0.25, 0.05).
sintoma_de(ovario_poliquistico, caida_cabello,          0.15, 0.00).
contexto(ovario_poliquistico, sexo(f), requiere).
contexto(ovario_poliquistico, edad_min(12), requiere).
contexto(ovario_poliquistico, embarazo, excluye).
examen(ovario_poliquistico, 'Ecografía pélvica y perfil hormonal (requiere estudio)').
especialista(ovario_poliquistico, 'Ginecología; Endocrinología').
recomendacion(ovario_poliquistico, 'Alimentación saludable y ejercicio; bajar un poco de peso ayuda a regular la menstruación.').
fuente(ovario_poliquistico, 'International evidence-based guideline for PCOS (2023)').

% ---------------------------------------------------------------- Preeclampsia
enfermedad(preeclampsia, 'O14', 'Preeclampsia (alarma en el embarazo)', mujer, critica, baja).
sintoma_de(preeclampsia, presion_alta_medida, 0.55, 0.40).
sintoma_de(preeclampsia, dolor_cabeza,        0.40, 0.20).
sintoma_de(preeclampsia, vision_borrosa,      0.45, 0.05).
sintoma_de(preeclampsia, edema_piernas,       0.25, 0.00).
sintoma_de(preeclampsia, dolor_epigastrio,    0.30, 0.00).
sintoma_de(preeclampsia, zumbido_oido,        0.15, 0.00).
contexto(preeclampsia, embarazo, requiere).
examen(preeclampsia, 'Toma de presión y proteínas en orina (en urgencias obstétricas)').
especialista(preeclampsia, 'Urgencias obstétricas').
recomendacion(preeclampsia, 'Ve a urgencias obstétricas ahora.').
fuente(preeclampsia, 'MinSalud Colombia, Guía de práctica clínica de complicaciones hipertensivas del embarazo').

% ---------------------------------------------------------------- Amenaza de aborto
enfermedad(amenaza_aborto, 'O20.0', 'Sangrado en el embarazo (amenaza de aborto)', mujer, critica, baja).
sintoma_de(amenaza_aborto, sangrado_vaginal,   0.75, 0.70).
sintoma_de(amenaza_aborto, colico_embarazo,    0.45, 0.20).
sintoma_de(amenaza_aborto, dolor_bajo_vientre, 0.30, 0.05).
sintoma_de(amenaza_aborto, dolor_lumbar,       0.15, 0.00).
contexto(amenaza_aborto, embarazo, requiere).
examen(amenaza_aborto, 'Ecografía obstétrica y valoración en urgencias').
especialista(amenaza_aborto, 'Urgencias obstétricas').
recomendacion(amenaza_aborto, 'Ve a urgencias obstétricas ahora; reposo mientras llegas.').
fuente(amenaza_aborto, 'MinSalud Colombia, Guía de práctica clínica de complicaciones del embarazo').
