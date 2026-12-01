:- encoding(utf8).
/*  Señales de alarma: interrumpen la entrevista en cualquier momento.
      alarma(Id, Condiciones, Mensaje, Nivel).
    Preguntas de tamizaje: se hacen apenas se cumplen sus disparadores,
    para no dejar pasar una alarma.
      tamizaje(SintomaDeAlarma, Disparadores).

    Cada condición o disparador es un síntoma (respondido "si") o
    ctx(C), una condición del paciente (embarazo, edad_max(5), ...).
*/
:- discontiguous alarma/4, tamizaje/2.

% ------------------------------------------------------------- Corazón y vasos
alarma(dolor_pecho, [dolor_pecho_opresivo],
       'El dolor de pecho opresivo puede indicar un infarto. Llama al 123 o ve a urgencias ahora.',
       emergencia).
alarma(infarto_irradiado, [dolor_irradiado_brazo, sudoracion],
       'Dolor que se corre al brazo o la mandíbula con sudor frío puede ser un infarto. Llama al 123 ahora.',
       emergencia).
alarma(embolia_pulmonar, [pierna_hinchada_un_lado, dificultad_respirar],
       'Una pierna hinchada con falta de aire puede ser un coágulo en el pulmón. Llama al 123 o ve a urgencias ahora.',
       emergencia).
alarma(hipertension_severa, [presion_muy_alta, dolor_cabeza],
       'Presión muy alta con dolor de cabeza es una crisis hipertensiva. Ve a urgencias ahora.',
       emergencia).
alarma(desmayo_palpitaciones, [desmayo, palpitaciones],
       'Desmayo con palpitaciones puede ser una arritmia peligrosa. Llama al 123 o ve a urgencias ahora.',
       emergencia).

% ---------------------------------------------------------------- Respiración
alarma(dificultad_respiratoria, [dificultad_respirar_grave],
       'La dificultad grave para respirar requiere atención inmediata. Llama al 123 o ve a urgencias ahora.',
       emergencia).
alarma(tos_con_sangre, [tos_con_sangre],
       'Toser sangre requiere valoración inmediata. Ve a urgencias.',
       emergencia).
alarma(nino_respiracion, [ctx(edad_max(2)), respiracion_rapida, rechazo_alimento],
       'Un bebé que respira rápido y no come necesita atención inmediata. Ve a urgencias ahora.',
       emergencia).

% ---------------------------------------------------------------- Neurológicas
alarma(meningitis_sospecha, [fiebre, rigidez_nuca],
       'Fiebre con rigidez de nuca puede ser una meningitis. Llama al 123 o ve a urgencias ahora.',
       emergencia).
alarma(acv_debilidad, [debilidad_un_lado],
       'La debilidad súbita de un lado del cuerpo puede ser un ataque cerebral (ACV). Llama al 123 ahora: cada minuto cuenta.',
       emergencia).
alarma(acv_habla, [dificultad_hablar],
       'La dificultad súbita para hablar puede ser un ataque cerebral (ACV). Llama al 123 ahora.',
       emergencia).
alarma(cefalea_subita, [dolor_cabeza_subito],
       'Un dolor de cabeza súbito y muy intenso puede ser un sangrado cerebral. Llama al 123 o ve a urgencias ahora.',
       emergencia).
alarma(convulsion, [convulsiones],
       'Las convulsiones requieren valoración urgente. Llama al 123 si duran más de 5 minutos o se repiten; si no, ve a urgencias.',
       emergencia).
alarma(perdida_conciencia, [perdida_conciencia],
       'La pérdida del conocimiento requiere valoración urgente. Llama al 123 o ve a urgencias ahora.',
       emergencia).
alarma(confusion, [confusion],
       'La confusión o desorientación súbita es una señal de alarma. Llama al 123 o ve a urgencias ahora.',
       emergencia).

% ------------------------------------------------------------ Alergia y calor
alarma(anafilaxia_angioedema, [labios_hinchados],
       'La hinchazón de labios, lengua o garganta puede cerrar la vía aérea (anafilaxia). Llama al 123 ahora.',
       emergencia).
alarma(anafilaxia_ronchas, [ronchas, dificultad_respirar],
       'Ronchas con dificultad para respirar es una reacción alérgica grave (anafilaxia). Llama al 123 ahora.',
       emergencia).
alarma(golpe_calor, [piel_caliente_seca, fiebre_alta],
       'Piel caliente y seca con temperatura muy alta es un golpe de calor. Llama al 123, lleva a la persona a la sombra y enfríala.',
       emergencia).

% ------------------------------------------------------------------ Digestivas
alarma(vomito_sangre, [vomito_sangre],
       'Vomitar sangre indica un sangrado digestivo. Llama al 123 o ve a urgencias ahora.',
       emergencia).
alarma(heces_negras, [heces_negras],
       'Las heces negras pueden indicar un sangrado digestivo. Ve a urgencias ahora.',
       emergencia).
alarma(abdomen_agudo, [dolor_abdominal_intenso],
       'Un dolor abdominal muy intenso o con abdomen duro puede requerir cirugía (por ejemplo, apendicitis). Ve a urgencias ahora.',
       emergencia).
alarma(dengue_grave, [fiebre, sangrado],
       'Fiebre con sangrado es un signo de alarma de dengue grave. Ve a urgencias ahora.',
       emergencia).
alarma(cetoacidosis, [aliento_frutal, vomito],
       'Aliento a fruta con vómito puede ser una cetoacidosis diabética. Ve a urgencias ahora.',
       emergencia).
alarma(deshidratacion_grave, [letargo],
       'Un decaimiento extremo o dificultad para despertar es un signo de gravedad. Llama al 123 o ve a urgencias ahora.',
       emergencia).

% ---------------------------------------------------------------- Embarazo
alarma(sangrado_embarazo, [ctx(embarazo), sangrado_vaginal],
       'El sangrado vaginal en el embarazo requiere valoración inmediata. Ve a urgencias obstétricas ahora.',
       emergencia).
alarma(preeclampsia, [ctx(embarazo), dolor_cabeza, vision_borrosa],
       'Dolor de cabeza con visión borrosa en el embarazo puede ser preeclampsia. Ve a urgencias obstétricas ahora.',
       emergencia).

% ---------------------------------------------------------------- Salud mental
alarma(riesgo_suicida, [ideas_suicidas],
       'Tu vida es importante. Llama ya al 123 o a la línea 192 opción 4 (salud mental) y no te quedes solo: busca a alguien de confianza.',
       emergencia).

% ===================================================================== Tamizaje
tamizaje(rigidez_nuca,              [fiebre, dolor_cabeza]).
tamizaje(dificultad_respirar_grave, [dificultad_respirar]).
tamizaje(dolor_pecho_opresivo,      [dolor_pecho_respirar]).
tamizaje(dolor_pecho_opresivo,      [palpitaciones]).
tamizaje(dolor_irradiado_brazo,     [dolor_pecho_esfuerzo]).
tamizaje(debilidad_un_lado,         [cara_caida]).
tamizaje(sangrado,                  [fiebre, dolor_retroocular]).
tamizaje(dolor_abdominal_intenso,   [dolor_fosa_iliaca_derecha]).
tamizaje(heces_negras,              [dolor_epigastrio]).
tamizaje(labios_hinchados,          [ronchas]).
tamizaje(dificultad_respirar,       [ronchas]).
tamizaje(sangrado_vaginal,          [ctx(embarazo)]).
tamizaje(vision_borrosa,            [ctx(embarazo), dolor_cabeza]).
tamizaje(ideas_suicidas,            [tristeza]).
tamizaje(piel_caliente_seca,        [exposicion_sol]).
tamizaje(aliento_frutal,            [sed_excesiva, vomito]).
tamizaje(letargo,                   [ctx(edad_max(5)), diarrea]).
tamizaje(letargo,                   [ctx(edad_max(5)), vomito]).
tamizaje(dificultad_respirar,       [pierna_hinchada_un_lado]).
