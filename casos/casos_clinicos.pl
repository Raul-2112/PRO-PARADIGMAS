:- encoding(utf8).
/*  Banco de casos clínicos de validación (40 casos, meta mínima: 30).

      caso(Id, Paciente, SintomasPresentes, EnfermedadEsperada, NivelEsperado).

    Criterios de éxito:
      - la enfermedad esperada aparece en el top 3 en al menos el 80 % de los casos;
      - el 100 % de los casos con señal de alarma terminan en emergencia;
      - un promedio de 12 preguntas o menos, nunca más de 20.

    Simulación (casos/validar.pl): los 2 primeros síntomas de la lista son
    la queja inicial; después el motor pregunta y el "paciente" responde
    "si" a los síntomas de la lista y "no" a todo lo demás.
    EnfermedadEsperada = ninguna cuando solo importa el nivel de triage
    (casos de alarma). Los casos son ficticios: no hay datos de pacientes reales.

    Ejecutar:  swipl casos/validar.pl
*/
:- discontiguous caso/5.

% ------------------------------------------------------------ Infecciosas
caso(c01, _{edad:30, sexo:f, viajes:[zona_endemica]},
     [fiebre, dolor_retroocular, mialgias, artralgias, dolor_cabeza], dengue, cita_prioritaria).
caso(c08, _{edad:42, sexo:f, viajes:[zona_endemica]},
     [artralgias, fiebre, fiebre_alta, articulacion_hinchada, erupcion], chikungunya, cita_prioritaria).
caso(c09, _{edad:35, sexo:m, viajes:[zona_endemica, zona_rural]},
     [fiebre_intermitente, escalofrios, fiebre, sudoracion, dolor_cabeza], malaria, urgente).
caso(c19, _{edad:7, sexo:m},
     [ampollas_cuerpo, picazon_piel, fiebre], varicela, autocuidado).

% ------------------------------------------------------------ Respiratorio
caso(c02, _{edad:30, sexo:m},
     [fiebre, tos, mialgias, escalofrios, cansancio], gripe, autocuidado).
caso(c03, _{edad:25, sexo:f},
     [congestion_nasal, estornudos, dolor_garganta], resfriado, autocuidado).
caso(c10, _{edad:38, sexo:f},
     [perdida_olfato, fiebre, tos_seca, tos, cansancio], covid19, cita_prioritaria).
caso(c11, _{edad:70, sexo:m, antecedentes:[tabaquismo]},
     [tos_flema, fiebre, dolor_pecho_respirar, dificultad_respirar, escalofrios, tos], neumonia, urgente).
caso(c12, _{edad:20, sexo:f, antecedentes:[asma]},
     [sibilancias, tos_seca, dificultad_respirar, contacto_alergenos], asma, cita_prioritaria).
caso(c13, _{edad:40, sexo:m, duracion:30},
     [tos_cronica, sudoracion_nocturna, perdida_peso, fiebre, tos], tuberculosis, urgente).

% ------------------------------------------------------------ Digestivo
caso(c04, _{edad:40, sexo:m},
     [diarrea, vomito, nauseas, dolor_abdominal], gastroenteritis, autocuidado).
caso(c14, _{edad:19, sexo:m},
     [dolor_abdominal, dolor_fosa_iliaca_derecha, perdida_apetito, nauseas, fiebre], apendicitis, urgente).
caso(c15, _{edad:45, sexo:f},
     [acidez, sabor_acido, tos_seca], reflujo, autocuidado).
caso(c16, _{edad:45, sexo:f},
     [dolor_hipocondrio_derecho, dolor_tras_comida_grasa, nauseas, vomito], colecistitis, urgente).

% ------------------------------------------------------------ Neurológico
caso(c05, _{edad:28, sexo:f},
     [dolor_cabeza, dolor_cabeza_pulsatil, sensibilidad_luz, nauseas], migrana, autocuidado).

% ------------------------------------------------------------ Urinario
caso(c17, _{edad:28, sexo:f},
     [ardor_orinar, orinar_frecuente, urgencia_orinar, dolor_bajo_vientre], infeccion_urinaria, autocuidado).
caso(c18, _{edad:35, sexo:m},
     [dolor_costado, sangre_orina, nauseas, vomito], calculos_renales, cita_prioritaria).
caso(c38, _{edad:65, sexo:m},
     [chorro_debil, orinar_noche, vaciado_incompleto], hiperplasia_prostatica, autocuidado).

% ------------------------------------------------------------ Piel
caso(c20, _{edad:65, sexo:f},
     [ampollas_franja, dolor_ardor_piel], herpes_zoster, cita_prioritaria).

% ------------------------------------------------------------ Ojos, oídos, garganta
caso(c21, _{edad:33, sexo:m},
     [ojo_rojo, secrecion_ocular, picazon_ojos], conjuntivitis, autocuidado).
caso(c40, _{edad:10, sexo:f},
     [dolor_garganta, placas_amigdalas, fiebre, ganglios_inflamados], amigdalitis, autocuidado).

% ------------------------------------------------------------ Pediatría
caso(c22, _{edad:4, sexo:m},
     [dolor_oido, jalarse_oreja, fiebre], otitis_media, autocuidado).
caso(c23, _{edad:1, sexo:f},
     [tos, sibilancias, respiracion_rapida, congestion_nasal], bronquiolitis, cita_prioritaria).
caso(c39, _{edad:2, sexo:m},
     [diarrea, boca_seca, orina_escasa, ojos_hundidos], deshidratacion_infantil, urgente).

% ------------------------------------------------------------ Musculoesquelético
caso(c24, _{edad:40, sexo:m},
     [dolor_lumbar, dolor_al_esfuerzo_espalda], lumbalgia, autocuidado).
caso(c25, _{edad:50, sexo:m},
     [dolor_dedo_gordo, articulacion_roja_caliente, articulacion_hinchada], gota, cita_prioritaria).
caso(c37, _{edad:22, sexo:f},
     [torcedura, hinchazon_tras_golpe, hematoma], esguince, autocuidado).

% ------------------------------------------------------------ Endocrino
caso(c26, _{edad:45, sexo:f},
     [cansancio, intolerancia_frio, aumento_peso, piel_seca, estrenimiento], hipotiroidismo, autocuidado).
caso(c27, _{edad:55, sexo:m, antecedentes:[obesidad]},
     [sed_excesiva, orinar_frecuente, vision_borrosa, heridas_lentas, sobrepeso], diabetes_t2, cita_prioritaria).

% ------------------------------------------------------------ Mujer
caso(c29, _{edad:30, sexo:f},
     [picazon_vaginal, flujo_grumoso], candidiasis_vaginal, autocuidado).

% ------------------------------------------------------------ Salud mental
caso(c28, _{edad:30, sexo:f, duracion:30},
     [tristeza, perdida_interes, dificultad_dormir, cansancio], depresion, cita_prioritaria).
caso(c36, _{edad:35, sexo:m, duracion:60},
     [dificultad_dormir, somnolencia_diurna, irritabilidad], insomnio, autocuidado).

% ------------------------------------------------------------ Alergias e intoxicaciones
caso(c35, _{edad:26, sexo:f, duracion:1},
     [vomito, comida_sospechosa, diarrea, nauseas], intoxicacion_alimentaria, autocuidado).

% ------------------------------------------------------------ Señales de alarma
caso(c06, _{edad:20, sexo:m},
     [fiebre, dolor_cabeza, rigidez_nuca], ninguna, emergencia).
caso(c07, _{edad:60, sexo:m},
     [dolor_pecho_opresivo], ninguna, emergencia).
caso(c30, _{edad:70, sexo:m, antecedentes:[hipertension]},
     [cara_caida, debilidad_un_lado, dificultad_hablar], ninguna, emergencia).
caso(c31, _{edad:25, sexo:f},
     [ronchas, labios_hinchados], ninguna, emergencia).
caso(c32, _{edad:28, sexo:f, embarazo:true},
     [dolor_cabeza, vision_borrosa], ninguna, emergencia).
caso(c33, _{edad:19, sexo:m},
     [tristeza, perdida_interes, ideas_suicidas], ninguna, emergencia).
caso(c34, _{edad:70, sexo:m},
     [exposicion_sol, piel_caliente_seca, fiebre_alta], ninguna, emergencia).
