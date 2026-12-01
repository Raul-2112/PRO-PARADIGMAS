:- encoding(utf8).
% Sistema: digestivo (12)
:- discontiguous enfermedad/6, sintoma_de/4, contexto/3, examen/2,
   especialista/2, recomendacion/2, fuente/2.

% ---------------------------------------------------------------- Gastroenteritis
enfermedad(gastroenteritis, 'A09', 'Gastroenteritis aguda', digestivo, leve, alta).
sintoma_de(gastroenteritis, diarrea,         0.70, 0.60).
sintoma_de(gastroenteritis, vomito,          0.40, 0.10).
sintoma_de(gastroenteritis, nauseas,         0.35, 0.05).
sintoma_de(gastroenteritis, dolor_abdominal, 0.35, 0.05).
sintoma_de(gastroenteritis, fiebre,          0.15, 0.00).
sintoma_de(gastroenteritis, diarrea_sangre,  0.15, 0.00).
contexto(gastroenteritis, duracion_min(14), excluye).
examen(gastroenteritis, 'Coprológico si dura más de 3 días').
especialista(gastroenteritis, 'Medicina general').
recomendacion(gastroenteritis, 'Suero de rehidratación oral en tomas pequeñas y frecuentes.').
recomendacion(gastroenteritis, 'Consulta si hay sangre en las heces, no puedes tomar líquidos o hay signos de deshidratación.').
fuente(gastroenteritis, 'OMS, Tratamiento de la diarrea').

% ---------------------------------------------------------------- Gastritis
enfermedad(gastritis, 'K29', 'Gastritis', digestivo, leve, alta).
sintoma_de(gastritis, dolor_epigastrio,  0.65, 0.60).
sintoma_de(gastritis, nauseas,           0.30, 0.05).
sintoma_de(gastritis, saciedad_precoz,   0.30, 0.05).
sintoma_de(gastritis, distension_abdominal, 0.20, 0.00).
sintoma_de(gastritis, dolor_mejora_comer,0.20, 0.00).
sintoma_de(gastritis, vomito,            0.10, 0.00).
examen(gastritis, 'Prueba para Helicobacter pylori; endoscopia si hay signos de alarma o más de 50 años').
especialista(gastritis, 'Medicina general; Gastroenterología').
recomendacion(gastritis, 'Comidas pequeñas y frecuentes; evita alcohol, café, picantes y antiinflamatorios como el ibuprofeno.').
fuente(gastritis, 'ACG, Clinical Guideline: Management of Dyspepsia').

% ---------------------------------------------------------------- Reflujo
enfermedad(reflujo, 'K21', 'Enfermedad por reflujo gastroesofágico', digestivo, leve, alta).
sintoma_de(reflujo, acidez,            0.70, 0.60).
sintoma_de(reflujo, sabor_acido,       0.55, 0.20).
sintoma_de(reflujo, dolor_epigastrio,  0.20, 0.00).
sintoma_de(reflujo, tos_seca,          0.15, 0.00).
sintoma_de(reflujo, ronquera,          0.10, 0.00).
contexto(reflujo, antecedente(obesidad), suma(0.10)).
contexto(reflujo, embarazo, suma(0.10)).
examen(reflujo, 'Diagnóstico clínico; endoscopia si no mejora o hay dificultad para tragar').
especialista(reflujo, 'Medicina general; Gastroenterología').
recomendacion(reflujo, 'Cena 3 horas antes de acostarte, eleva la cabecera de la cama y evita comidas grasosas, café y alcohol.').
fuente(reflujo, 'ACG, Clinical Guideline for the Diagnosis and Management of GERD').

% ---------------------------------------------------------------- Colon irritable
enfermedad(colon_irritable, 'K58', 'Síndrome de colon irritable', digestivo, leve, alta).
sintoma_de(colon_irritable, cambio_habito_intestinal, 0.60, 0.30).
sintoma_de(colon_irritable, dolor_alivia_evacuar,     0.55, 0.30).
sintoma_de(colon_irritable, distension_abdominal,     0.45, 0.10).
sintoma_de(colon_irritable, dolor_abdominal,          0.30, 0.40).
sintoma_de(colon_irritable, evento_estresante,        0.15, 0.00).
sintoma_de(colon_irritable, estrenimiento,            0.15, 0.00).
contexto(colon_irritable, duracion_min(30), suma(0.20)).
examen(colon_irritable, 'Hemograma y sangre oculta en heces para descartar otras causas').
especialista(colon_irritable, 'Medicina general; Gastroenterología').
recomendacion(colon_irritable, 'Comidas regulares, más fibra soluble, agua y manejo del estrés; lleva un diario de alimentos.').
fuente(colon_irritable, 'Fundación Roma, Criterios Roma IV').

% ---------------------------------------------------------------- Apendicitis
enfermedad(apendicitis, 'K35', 'Apendicitis aguda', digestivo, critica, media).
sintoma_de(apendicitis, dolor_fosa_iliaca_derecha, 0.75, 0.70).
sintoma_de(apendicitis, dolor_abdominal,           0.30, 0.80).
sintoma_de(apendicitis, perdida_apetito,           0.30, 0.10).
sintoma_de(apendicitis, nauseas,                   0.20, 0.05).
sintoma_de(apendicitis, vomito,                    0.20, 0.00).
sintoma_de(apendicitis, fiebre,                    0.20, 0.00).
sintoma_de(apendicitis, dolor_abdominal_intenso,   0.30, 0.00).
examen(apendicitis, 'Valoración en urgencias, hemograma y ecografía abdominal').
especialista(apendicitis, 'Urgencias; Cirugía general').
recomendacion(apendicitis, 'Ve a urgencias. No comas, no tomes laxantes ni analgésicos que oculten el dolor.').
fuente(apendicitis, 'WSES, Jerusalem guidelines for acute appendicitis').

% ---------------------------------------------------------------- Colecistitis
enfermedad(colecistitis, 'K81', 'Colecistitis (inflamación de la vesícula)', digestivo, alta, media).
sintoma_de(colecistitis, dolor_hipocondrio_derecho, 0.70, 0.70).
sintoma_de(colecistitis, dolor_tras_comida_grasa,   0.50, 0.10).
sintoma_de(colecistitis, nauseas,                   0.25, 0.05).
sintoma_de(colecistitis, vomito,                    0.25, 0.00).
sintoma_de(colecistitis, fiebre,                    0.20, 0.00).
sintoma_de(colecistitis, ictericia,                 0.15, 0.00).
contexto(colecistitis, sexo(f), suma(0.05)).
contexto(colecistitis, antecedente(obesidad), suma(0.05)).
examen(colecistitis, 'Ecografía de vías biliares').
examen(colecistitis, 'Hemograma y pruebas hepáticas').
especialista(colecistitis, 'Urgencias; Cirugía general').
recomendacion(colecistitis, 'Busca atención médica hoy; evita comidas grasosas.').
fuente(colecistitis, 'Tokyo Guidelines 2018, Acute cholecystitis').

% ---------------------------------------------------------------- Parasitosis
enfermedad(parasitosis, 'B82', 'Parasitosis intestinal', digestivo, leve, alta).
sintoma_de(parasitosis, gusanos_heces,        0.75, 0.10).
sintoma_de(parasitosis, picazon_anal,         0.55, 0.10).
sintoma_de(parasitosis, dolor_abdominal,      0.30, 0.20).
sintoma_de(parasitosis, distension_abdominal, 0.25, 0.05).
sintoma_de(parasitosis, agua_no_potable,      0.30, 0.05).
sintoma_de(parasitosis, diarrea,              0.20, 0.00).
sintoma_de(parasitosis, perdida_apetito,      0.15, 0.00).
sintoma_de(parasitosis, diarrea_sangre,       0.15, 0.00).
contexto(parasitosis, edad_max(12), suma(0.10)).
examen(parasitosis, 'Coprológico seriado (3 muestras)').
especialista(parasitosis, 'Medicina general').
recomendacion(parasitosis, 'Lavado de manos, agua hervida, uñas cortas; el antiparasitario lo formula el médico para toda la familia.').
fuente(parasitosis, 'OMS, Geohelmintiasis: nota descriptiva').

% ---------------------------------------------------------------- Estreñimiento
enfermedad(estrenimiento_funcional, 'K59.0', 'Estreñimiento funcional', digestivo, leve, alta).
sintoma_de(estrenimiento_funcional, estrenimiento,        0.65, 0.80).
sintoma_de(estrenimiento_funcional, distension_abdominal, 0.30, 0.05).
sintoma_de(estrenimiento_funcional, dolor_abdominal,      0.15, 0.00).
sintoma_de(estrenimiento_funcional, dolor_anal,           0.15, 0.00).
sintoma_de(estrenimiento_funcional, sangre_heces,         0.10, 0.00).
examen(estrenimiento_funcional, 'Diagnóstico clínico').
especialista(estrenimiento_funcional, 'Medicina general').
recomendacion(estrenimiento_funcional, 'Más agua, frutas, verduras y fibra; actividad física y no aguantar las ganas de ir al baño.').
fuente(estrenimiento_funcional, 'World Gastroenterology Organisation, Guía de estreñimiento').

% ---------------------------------------------------------------- Hemorroides
enfermedad(hemorroides, 'K64', 'Hemorroides', digestivo, leve, alta).
sintoma_de(hemorroides, sangre_heces,  0.60, 0.40).
sintoma_de(hemorroides, bulto_anal,    0.60, 0.30).
sintoma_de(hemorroides, dolor_anal,    0.35, 0.05).
sintoma_de(hemorroides, picazon_anal,  0.20, 0.00).
sintoma_de(hemorroides, estrenimiento, 0.25, 0.00).
contexto(hemorroides, embarazo, suma(0.10)).
examen(hemorroides, 'Examen físico; colonoscopia si hay sangrado y más de 45 años').
especialista(hemorroides, 'Medicina general; Coloproctología').
recomendacion(hemorroides, 'Fibra y agua, baños de asiento con agua tibia y no pujar.').
fuente(hemorroides, 'ASCRS, Clinical Practice Guidelines for Hemorrhoids').

% ---------------------------------------------------------------- Úlcera péptica
enfermedad(ulcera_peptica, 'K27', 'Úlcera péptica', digestivo, moderada, media).
sintoma_de(ulcera_peptica, dolor_epigastrio,   0.60, 0.70).
sintoma_de(ulcera_peptica, dolor_mejora_comer, 0.50, 0.10).
sintoma_de(ulcera_peptica, nauseas,            0.20, 0.00).
sintoma_de(ulcera_peptica, heces_negras,       0.35, 0.00).
sintoma_de(ulcera_peptica, perdida_peso,       0.15, 0.00).
sintoma_de(ulcera_peptica, vomito,             0.10, 0.00).
contexto(ulcera_peptica, antecedente(tabaquismo), suma(0.05)).
examen(ulcera_peptica, 'Endoscopia digestiva alta y prueba de Helicobacter pylori').
especialista(ulcera_peptica, 'Gastroenterología').
recomendacion(ulcera_peptica, 'Evita el ibuprofeno, la aspirina, el alcohol y el cigarrillo; consulta para tratamiento.').
fuente(ulcera_peptica, 'ACG, Guideline on Management of Helicobacter pylori Infection').

% ---------------------------------------------------------------- Pancreatitis
enfermedad(pancreatitis, 'K85', 'Pancreatitis aguda', digestivo, critica, baja).
sintoma_de(pancreatitis, dolor_irradiado_espalda, 0.70, 0.40).
sintoma_de(pancreatitis, dolor_epigastrio,        0.50, 0.60).
sintoma_de(pancreatitis, vomito,                  0.35, 0.10).
sintoma_de(pancreatitis, nauseas,                 0.20, 0.05).
sintoma_de(pancreatitis, dolor_abdominal_intenso, 0.35, 0.00).
sintoma_de(pancreatitis, fiebre,                  0.10, 0.00).
examen(pancreatitis, 'Lipasa o amilasa en sangre y ecografía abdominal (en urgencias)').
especialista(pancreatitis, 'Urgencias').
recomendacion(pancreatitis, 'Ve a urgencias. No comas ni bebas alcohol.').
fuente(pancreatitis, 'ACG, Management of Acute Pancreatitis').

% ---------------------------------------------------------------- Diverticulitis
enfermedad(diverticulitis, 'K57', 'Diverticulitis', digestivo, alta, baja).
sintoma_de(diverticulitis, dolor_abajo_izquierda, 0.75, 0.70).
sintoma_de(diverticulitis, fiebre,                0.30, 0.05).
sintoma_de(diverticulitis, estrenimiento,         0.20, 0.00).
sintoma_de(diverticulitis, nauseas,               0.15, 0.00).
sintoma_de(diverticulitis, distension_abdominal,  0.15, 0.00).
contexto(diverticulitis, edad_min(40), requiere).
examen(diverticulitis, 'Tomografía de abdomen y hemograma').
especialista(diverticulitis, 'Medicina general; Cirugía general').
recomendacion(diverticulitis, 'Busca atención médica hoy; dieta líquida mientras te valoran.').
fuente(diverticulitis, 'AGA, Clinical Practice Update on Diverticulitis').
