:- encoding(utf8).
/*  Catálogo de síntomas.
      sintoma(Id, Etiqueta, Pregunta, ZonaDelCuerpo).
      sinonimo(Id, Texto)   % frases que reconoce el texto libre o la voz

    Zonas (las usa el mapa del cuerpo del frontend):
      general, cabeza, ojos, oidos, nariz, garganta, cuello, pecho,
      abdomen, espalda, pelvis, extremidades, piel, mente, antecedentes
    La zona "antecedentes" agrupa exposiciones (viajes, comida, agua,
    picaduras...): se preguntan como síntomas pero no son partes del cuerpo.
*/
:- discontiguous sintoma/4, sinonimo/2.

% =================================================================== General
sintoma(fiebre, 'Fiebre', '¿Has tenido fiebre o sensación de calor intenso?', general).
sinonimo(fiebre, 'calentura').
sinonimo(fiebre, 'temperatura alta').
sinonimo(fiebre, 'tengo temperatura').
sintoma(fiebre_alta, 'Fiebre muy alta', '¿La fiebre ha sido muy alta, de 39 °C o más?', general).
sinonimo(fiebre_alta, 'fiebre muy alta').
sinonimo(fiebre_alta, 'mucha fiebre').
sintoma(fiebre_intermitente, 'Fiebre que va y viene', '¿La fiebre va y viene en ciclos, con escalofríos fuertes y luego sudor?', general).
sinonimo(fiebre_intermitente, 'fiebre que va y viene').
sintoma(escalofrios, 'Escalofríos', '¿Has tenido escalofríos?', general).
sinonimo(escalofrios, 'temblando de frio').
sintoma(cansancio, 'Cansancio', '¿Te sientes más cansado o débil de lo normal?', general).
sinonimo(cansancio, 'fatiga').
sinonimo(cansancio, 'debilidad').
sinonimo(cansancio, 'agotado').
sintoma(mialgias, 'Dolor muscular', '¿Te duelen los músculos del cuerpo?', general).
sinonimo(mialgias, 'dolor de cuerpo').
sinonimo(mialgias, 'me duele el cuerpo').
sinonimo(mialgias, 'dolor muscular').
sintoma(artralgias, 'Dolor en las articulaciones', '¿Te duelen las articulaciones (rodillas, muñecas, tobillos)?', general).
sinonimo(artralgias, 'dolor de huesos').
sinonimo(artralgias, 'dolor en las articulaciones').
sinonimo(artralgias, 'dolor de coyunturas').
sintoma(sangrado, 'Sangrado', '¿Has tenido sangrado de encías, nariz o en la orina o heces?', general).
sinonimo(sangrado, 'sangran las encias').
sinonimo(sangrado, 'sangrado de nariz').
sintoma(perdida_peso, 'Pérdida de peso sin razón', '¿Has bajado de peso sin proponértelo en las últimas semanas?', general).
sinonimo(perdida_peso, 'baje de peso').
sinonimo(perdida_peso, 'perdi peso').
sintoma(aumento_peso, 'Aumento de peso', '¿Has subido de peso sin comer más de lo habitual?', general).
sinonimo(aumento_peso, 'subi de peso').
sintoma(sobrepeso, 'Sobrepeso', '¿Tienes sobrepeso u obesidad?', general).
sinonimo(sobrepeso, 'obesidad').
sintoma(sudoracion_nocturna, 'Sudor en la noche', '¿Sudas mucho en la noche, hasta mojar la ropa o las sábanas?', general).
sinonimo(sudoracion_nocturna, 'sudo en la noche').
sintoma(sudoracion, 'Sudor frío o excesivo', '¿Estás sudando frío o mucho más de lo normal?', general).
sinonimo(sudoracion, 'sudor frio').
sinonimo(sudoracion, 'sudo frio').
sinonimo(sudoracion, 'sudando').
sintoma(perdida_apetito, 'Falta de apetito', '¿Has perdido el apetito?', general).
sinonimo(perdida_apetito, 'no tengo hambre').
sinonimo(perdida_apetito, 'sin apetito').
sintoma(sed_excesiva, 'Mucha sed', '¿Tienes mucha más sed de lo normal?', general).
sinonimo(sed_excesiva, 'mucha sed').
sintoma(hambre_excesiva, 'Mucha hambre', '¿Tienes mucha más hambre de lo normal?', general).
sintoma(intolerancia_frio, 'Sensibilidad al frío', '¿Sientes frío cuando los demás no lo sienten?', general).
sintoma(intolerancia_calor, 'Sensibilidad al calor', '¿Sientes calor y sudas cuando los demás están cómodos?', general).
sintoma(palidez, 'Palidez', '¿Te han dicho que estás pálido o notas la piel y los labios más blancos?', general).
sinonimo(palidez, 'palido').
sinonimo(palidez, 'palida').
sintoma(mareo, 'Mareo', '¿Te sientes mareado o con sensación de que te vas a desmayar?', general).
sinonimo(mareo, 'mareado').
sinonimo(mareo, 'mareada').
sinonimo(mareo, 'mareo').
sintoma(desmayo, 'Desmayo', '¿Te has desmayado o has estado a punto de hacerlo?', general).
sinonimo(desmayo, 'me desmaye').
sintoma(temblor, 'Temblor', '¿Te tiemblan las manos?', general).
sintoma(boca_seca, 'Boca seca', '¿Tienes la boca o la lengua muy secas?', general).
sinonimo(boca_seca, 'boca seca').
sintoma(orina_escasa, 'Orina poca', '¿Estás orinando mucho menos de lo normal o la orina es muy oscura?', general).
sintoma(ojos_hundidos, 'Ojos hundidos', '¿Los ojos se ven hundidos o el niño llora sin lágrimas?', general).
sintoma(letargo, 'Decaimiento extremo', '¿Está muy decaído, adormilado o es difícil despertarlo?', general).
sinonimo(letargo, 'no reacciona').
sinonimo(letargo, 'muy decaido').
sintoma(piel_caliente_seca, 'Piel caliente y seca', '¿La piel está muy caliente, roja y seca, sin sudor?', general).
sintoma(rechazo_alimento, 'Rechaza la comida', '¿El niño rechaza el pecho, el tetero o la comida?', general).
sinonimo(rechazo_alimento, 'no quiere comer').

% ================================================== Cabeza y neurológico
sintoma(dolor_cabeza, 'Dolor de cabeza', '¿Te duele la cabeza?', cabeza).
sinonimo(dolor_cabeza, 'duele la cabeza').
sinonimo(dolor_cabeza, 'cefalea').
sinonimo(dolor_cabeza, 'dolor de cabeza').
sintoma(dolor_cabeza_pulsatil, 'Dolor de cabeza pulsátil', '¿El dolor de cabeza es pulsátil, como si latiera?', cabeza).
sinonimo(dolor_cabeza_pulsatil, 'palpita').
sinonimo(dolor_cabeza_pulsatil, 'late').
sintoma(dolor_cabeza_opresivo, 'Dolor de cabeza como banda', '¿El dolor de cabeza es como una banda que aprieta alrededor de la cabeza?', cabeza).
sinonimo(dolor_cabeza_opresivo, 'me aprieta la cabeza').
sintoma(dolor_cabeza_subito, 'Dolor de cabeza súbito y muy intenso', '¿Empezó de golpe un dolor de cabeza muy fuerte, el peor de tu vida?', cabeza).
sinonimo(dolor_cabeza_subito, 'peor dolor de cabeza').
sintoma(dolor_retroocular, 'Dolor detrás de los ojos', '¿Sientes dolor detrás de los ojos?', cabeza).
sinonimo(dolor_retroocular, 'detras de los ojos').
sintoma(sensibilidad_luz, 'Molestia con la luz', '¿Te molesta la luz más de lo normal?', cabeza).
sinonimo(sensibilidad_luz, 'me molesta la luz').
sintoma(aura_visual, 'Destellos o zigzag en la vista', '¿Antes del dolor ves destellos, luces o líneas en zigzag?', cabeza).
sintoma(dolor_facial, 'Dolor o presión en la cara', '¿Sientes dolor o presión en la frente, los pómulos o alrededor de la nariz, que empeora al agacharte?', cabeza).
sinonimo(dolor_facial, 'dolor en la cara').
sintoma(vertigo, 'Vértigo', '¿Sientes que todo gira a tu alrededor?', cabeza).
sinonimo(vertigo, 'todo me da vueltas').
sinonimo(vertigo, 'vertigo').
sintoma(vertigo_posicional, 'Vértigo al mover la cabeza', '¿El giro aparece al acostarte, voltearte en la cama o mover la cabeza, y dura menos de un minuto?', cabeza).
sintoma(convulsiones, 'Convulsiones', '¿Has tenido convulsiones o sacudidas del cuerpo que no puedes controlar?', cabeza).
sinonimo(convulsiones, 'convulsion').
sintoma(ausencias, 'Episodios de desconexión', '¿Te han dicho que te quedas con la mirada fija y "desconectado" unos segundos?', cabeza).
sintoma(perdida_conciencia, 'Pérdida del conocimiento', '¿Has perdido el conocimiento?', cabeza).
sinonimo(perdida_conciencia, 'perdi el conocimiento').
sintoma(confusion, 'Confusión', '¿Estás confundido, desorientado o te cuesta pensar con claridad?', cabeza).
sinonimo(confusion, 'confundido').
sinonimo(confusion, 'desorientado').
sintoma(debilidad_un_lado, 'Debilidad de un lado del cuerpo', '¿Sientes debilidad o adormecimiento en un brazo o pierna de un solo lado?', cabeza).
sinonimo(debilidad_un_lado, 'no puedo mover el brazo').
sintoma(dificultad_hablar, 'Dificultad para hablar', '¿Te cuesta hablar, arrastras las palabras o no encuentras las palabras?', cabeza).
sinonimo(dificultad_hablar, 'no puedo hablar').
sintoma(cara_caida, 'Un lado de la cara caído', '¿Se te cayó un lado de la cara o la boca está torcida?', cabeza).
sinonimo(cara_caida, 'boca torcida').
sinonimo(cara_caida, 'cara caida').
sintoma(dolor_detras_oreja, 'Dolor detrás de la oreja', '¿Sentiste dolor detrás de la oreja antes de que empezara el problema?', cabeza).
sintoma(vision_borrosa, 'Visión borrosa', '¿Ves borroso o con manchas?', ojos).
sinonimo(vision_borrosa, 'veo borroso').
sintoma(hormigueo_manos, 'Hormigueo en las manos', '¿Sientes hormigueo o adormecimiento en los dedos de las manos?', extremidades).
sinonimo(hormigueo_manos, 'manos dormidas').
sintoma(hormigueo_nocturno, 'Hormigueo que despierta en la noche', '¿El hormigueo de las manos te despierta en la noche y mejora al sacudirlas?', extremidades).
sintoma(debilidad_agarre, 'Debilidad al agarrar', '¿Se te caen las cosas de las manos o te cuesta agarrarlas?', extremidades).
sintoma(hormigueo_pies, 'Hormigueo en los pies', '¿Sientes hormigueo, ardor o adormecimiento en los pies?', extremidades).

% ======================================================================= Ojos
sintoma(ojo_rojo, 'Ojo rojo', '¿Tienes uno o los dos ojos rojos?', ojos).
sinonimo(ojo_rojo, 'ojos rojos').
sinonimo(ojo_rojo, 'ojo rojo').
sintoma(secrecion_ocular, 'Lagaña o pus en el ojo', '¿Te sale lagaña espesa o pus del ojo, sobre todo al despertar?', ojos).
sinonimo(secrecion_ocular, 'lagaña').
sinonimo(secrecion_ocular, 'legaña').
sintoma(picazon_ojos, 'Picazón en los ojos', '¿Te pican los ojos?', ojos).
sinonimo(picazon_ojos, 'pican los ojos').
sintoma(lagrimeo, 'Lagrimeo', '¿Te lloran los ojos sin razón?', ojos).
sintoma(bulto_parpado, 'Bulto en el párpado', '¿Tienes un bulto rojo y doloroso en el borde del párpado?', ojos).
sinonimo(bulto_parpado, 'orzuelo').
sintoma(ictericia, 'Piel u ojos amarillos', '¿Tienes la piel o la parte blanca de los ojos amarilla?', ojos).
sinonimo(ictericia, 'ojos amarillos').
sinonimo(ictericia, 'piel amarilla').

% ====================================================================== Oídos
sintoma(dolor_oido, 'Dolor de oído', '¿Te duele el oído?', oidos).
sinonimo(dolor_oido, 'duele el oido').
sinonimo(dolor_oido, 'dolor de oido').
sintoma(secrecion_oido, 'Secreción por el oído', '¿Te sale líquido, pus o secreción por el oído?', oidos).
sintoma(oido_tapado, 'Oído tapado', '¿Sientes el oído tapado o escuchas menos?', oidos).
sinonimo(oido_tapado, 'oido tapado').
sinonimo(oido_tapado, 'no escucho bien').
sintoma(zumbido_oido, 'Zumbido en el oído', '¿Escuchas un zumbido o pitido en el oído?', oidos).
sintoma(dolor_al_tocar_oreja, 'Dolor al tocar la oreja', '¿Te duele al halar o presionar la oreja?', oidos).
sintoma(picazon_oido, 'Picazón en el oído', '¿Te pica dentro del oído?', oidos).
sintoma(agua_en_oido, 'Agua en el oído', '¿Has nadado o te ha entrado agua al oído en los últimos días?', antecedentes).
sintoma(jalarse_oreja, 'Se hala la oreja', '¿El niño se hala o se toca mucho la oreja, o está irritable al acostarse?', oidos).

% ====================================================================== Nariz
sintoma(congestion_nasal, 'Congestión nasal', '¿Tienes la nariz tapada o con moco?', nariz).
sinonimo(congestion_nasal, 'nariz tapada').
sinonimo(congestion_nasal, 'mocos').
sinonimo(congestion_nasal, 'congestion').
sintoma(estornudos, 'Estornudos', '¿Estornudas con frecuencia?', nariz).
sinonimo(estornudos, 'estornudo').
sintoma(picazon_nariz, 'Picazón en la nariz', '¿Te pica la nariz?', nariz).
sintoma(moco_espeso, 'Moco espeso amarillo o verde', '¿El moco es espeso, amarillo o verde?', nariz).
sinonimo(moco_espeso, 'moco verde').
sinonimo(moco_espeso, 'moco amarillo').
sintoma(perdida_olfato, 'Pérdida del olfato o el gusto', '¿Has perdido el olfato o el gusto?', nariz).
sinonimo(perdida_olfato, 'no siento olores').
sinonimo(perdida_olfato, 'perdi el olfato').
sinonimo(perdida_olfato, 'perdi el gusto').

% =================================================================== Garganta
sintoma(dolor_garganta, 'Dolor de garganta', '¿Te duele la garganta?', garganta).
sinonimo(dolor_garganta, 'duele la garganta').
sinonimo(dolor_garganta, 'dolor de garganta').
sintoma(placas_amigdalas, 'Pus en las amígdalas', '¿Tienes placas blancas o pus en las amígdalas?', garganta).
sinonimo(placas_amigdalas, 'placas en la garganta').
sintoma(ronquera, 'Ronquera', '¿Tienes la voz ronca o la perdiste?', garganta).
sinonimo(ronquera, 'ronco').
sinonimo(ronquera, 'afonico').
sinonimo(ronquera, 'perdi la voz').
sintoma(dificultad_tragar, 'Dolor o dificultad para tragar', '¿Te duele o te cuesta tragar?', garganta).
sinonimo(dificultad_tragar, 'me duele tragar').
sintoma(llagas_boca, 'Llagas en la boca', '¿Tienes llagas, aftas o ampollas dentro de la boca?', garganta).
sinonimo(llagas_boca, 'aftas').
sintoma(lengua_fresa, 'Lengua roja como fresa', '¿La lengua está muy roja y con puntos, como una fresa?', garganta).
sintoma(labios_hinchados, 'Labios, lengua o garganta hinchados', '¿Se te hincharon de repente los labios, la lengua o sientes la garganta cerrada?', garganta).
sinonimo(labios_hinchados, 'labios hinchados').
sinonimo(labios_hinchados, 'se me cierra la garganta').
sintoma(aliento_frutal, 'Aliento a fruta', '¿Tu aliento huele a fruta o a acetona?', garganta).
sintoma(sabor_acido, 'Sabor ácido en la boca', '¿Te sube líquido ácido o amargo a la boca?', garganta).
sinonimo(sabor_acido, 'agrieras').
sinonimo(sabor_acido, 'me devuelve la comida').

% ====================================================================== Cuello
sintoma(rigidez_nuca, 'Rigidez de nuca', '¿Te cuesta o duele mucho bajar la barbilla hasta el pecho (cuello rígido)?', cuello).
sinonimo(rigidez_nuca, 'cuello rigido').
sinonimo(rigidez_nuca, 'nuca rigida').
sintoma(ganglios_inflamados, 'Ganglios inflamados', '¿Tienes bolitas inflamadas en el cuello, las axilas o la ingle?', cuello).
sinonimo(ganglios_inflamados, 'ganglios').
sintoma(paperas_hinchazon, 'Hinchazón delante de las orejas', '¿Se te hinchó la cara por delante y debajo de las orejas?', cuello).
sinonimo(paperas_hinchazon, 'paperas').
sintoma(bocio, 'Cuello hinchado por delante', '¿Notas el cuello hinchado por delante, a la altura de la nuez?', cuello).
sintoma(dolor_cuello, 'Dolor de cuello', '¿Te duele el cuello o la nuca, sobre todo al moverlo?', cuello).
sinonimo(dolor_cuello, 'dolor de cuello').
sinonimo(dolor_cuello, 'tortícolis').
sinonimo(dolor_cuello, 'torticolis').
sintoma(estridor, 'Ruido al inhalar', '¿Hace un ruido agudo, como un silbido ronco, al tomar aire?', cuello).

% ======================================================================= Pecho
sintoma(tos, 'Tos', '¿Tienes tos?', pecho).
sinonimo(tos, 'tosiendo').
sintoma(tos_flema, 'Tos con flema', '¿La tos es con flema o gargajo?', pecho).
sinonimo(tos_flema, 'flema').
sinonimo(tos_flema, 'gargajo').
sintoma(tos_seca, 'Tos seca', '¿La tos es seca, sin flema?', pecho).
sinonimo(tos_seca, 'tos seca').
sintoma(tos_cronica, 'Tos de más de 3 semanas', '¿Llevas más de 3 semanas con tos?', pecho).
sintoma(tos_con_sangre, 'Tos con sangre', '¿Has tosido sangre?', pecho).
sinonimo(tos_con_sangre, 'toso sangre').
sintoma(tos_paroxistica, 'Ataques de tos con "gallo"', '¿La tos viene en ataques seguidos que terminan con un ruido al tomar aire o con vómito?', pecho).
sintoma(tos_perruna, 'Tos como ladrido', '¿La tos suena como el ladrido de un perro?', pecho).
sintoma(sibilancias, 'Silbido en el pecho', '¿Te silba el pecho al respirar?', pecho).
sinonimo(sibilancias, 'silbido en el pecho').
sinonimo(sibilancias, 'pecho apretado').
sinonimo(sibilancias, 'me silba el pecho').
sintoma(dificultad_respirar, 'Falta de aire', '¿Te falta el aire o te cuesta respirar al hacer esfuerzos?', pecho).
sinonimo(dificultad_respirar, 'falta el aire').
sinonimo(dificultad_respirar, 'ahogo').
sinonimo(dificultad_respirar, 'me ahogo').
sintoma(dificultad_respirar_grave, 'Dificultad grave para respirar', '¿Te cuesta tanto respirar que no puedes decir una frase completa, o tienes los labios morados?', pecho).
sinonimo(dificultad_respirar_grave, 'no puedo respirar').
sinonimo(dificultad_respirar_grave, 'labios morados').
sintoma(respiracion_rapida, 'Respiración rápida', '¿Respira muy rápido o se le hunden las costillas al respirar?', pecho).
sintoma(falta_aire_acostado, 'Falta de aire al acostarse', '¿Te falta el aire al acostarte y necesitas varias almohadas o sentarte?', pecho).
sintoma(dolor_pecho_opresivo, 'Dolor de pecho opresivo', '¿Sientes un dolor o presión fuerte en el pecho, como si te apretaran?', pecho).
sinonimo(dolor_pecho_opresivo, 'presion en el pecho').
sinonimo(dolor_pecho_opresivo, 'me aprieta el pecho').
sintoma(dolor_pecho_esfuerzo, 'Dolor de pecho al hacer esfuerzo', '¿Sientes dolor u opresión en el pecho al caminar rápido o subir escaleras, que se calma al descansar?', pecho).
sintoma(dolor_irradiado_brazo, 'Dolor que se corre al brazo o mandíbula', '¿El dolor se corre al brazo izquierdo, el cuello o la mandíbula?', pecho).
sintoma(dolor_pecho_respirar, 'Dolor de pecho al respirar hondo', '¿Te duele el pecho al respirar profundo o al toser?', pecho).
sinonimo(dolor_pecho_respirar, 'dolor de pecho').
sinonimo(dolor_pecho_respirar, 'duele el pecho').
sintoma(palpitaciones, 'Palpitaciones', '¿Sientes el corazón muy rápido, fuerte o con latidos irregulares?', pecho).
sinonimo(palpitaciones, 'palpitaciones').
sinonimo(palpitaciones, 'corazon acelerado').
sintoma(acidez, 'Acidez o ardor en el pecho', '¿Sientes ardor que sube detrás del pecho, sobre todo después de comer o al acostarte?', pecho).
sinonimo(acidez, 'acidez').
sinonimo(acidez, 'ardor en el pecho').
sinonimo(acidez, 'reflujo').

% ===================================================================== Abdomen
sintoma(diarrea, 'Diarrea', '¿Tienes diarrea (heces líquidas varias veces al día)?', abdomen).
sinonimo(diarrea, 'suelto').
sinonimo(diarrea, 'soltura').
sintoma(diarrea_sangre, 'Diarrea con sangre o moco', '¿La diarrea tiene sangre o moco?', abdomen).
sintoma(nauseas, 'Náuseas', '¿Sientes náuseas o ganas de vomitar?', abdomen).
sinonimo(nauseas, 'mareo de estomago').
sinonimo(nauseas, 'nauseas').
sintoma(vomito, 'Vómito', '¿Has vomitado?', abdomen).
sinonimo(vomito, 'vomitando').
sinonimo(vomito, 'vomite').
sintoma(vomito_persistente, 'Vómito que no para', '¿Vomitas todo lo que tomas, incluso el agua?', abdomen).
sintoma(vomito_sangre, 'Vómito con sangre', '¿Has vomitado sangre o algo como cuncho de café?', abdomen).
sinonimo(vomito_sangre, 'vomito sangre').
sintoma(dolor_abdominal, 'Dolor abdominal', '¿Te duele el estómago o el abdomen?', abdomen).
sinonimo(dolor_abdominal, 'dolor de estomago').
sinonimo(dolor_abdominal, 'duele el estomago').
sinonimo(dolor_abdominal, 'dolor de barriga').
sinonimo(dolor_abdominal, 'dolor abdominal').
sintoma(dolor_abdominal_intenso, 'Dolor abdominal muy intenso', '¿El dolor de abdomen es muy fuerte, no te deja moverte o el abdomen está duro?', abdomen).
sintoma(dolor_epigastrio, 'Dolor en la boca del estómago', '¿Te duele o arde la boca del estómago (arriba, en el centro)?', abdomen).
sinonimo(dolor_epigastrio, 'boca del estomago').
sinonimo(dolor_epigastrio, 'ardor de estomago').
sintoma(dolor_fosa_iliaca_derecha, 'Dolor abajo a la derecha', '¿El dolor está abajo a la derecha del abdomen, o empezó en el ombligo y bajó hacia allá?', abdomen).
sintoma(dolor_hipocondrio_derecho, 'Dolor arriba a la derecha', '¿Te duele arriba a la derecha del abdomen, debajo de las costillas?', abdomen).
sintoma(dolor_tras_comida_grasa, 'Dolor después de comidas grasosas', '¿El dolor aparece después de comer frituras o comidas grasosas?', abdomen).
sintoma(dolor_irradiado_espalda, 'Dolor que se corre a la espalda', '¿El dolor de abdomen se corre hacia la espalda como un cinturón?', abdomen).
sintoma(dolor_abajo_izquierda, 'Dolor abajo a la izquierda', '¿El dolor está abajo a la izquierda del abdomen?', abdomen).
sintoma(distension_abdominal, 'Hinchazón o gases', '¿Sientes el abdomen hinchado o con muchos gases?', abdomen).
sinonimo(distension_abdominal, 'gases').
sinonimo(distension_abdominal, 'inflamado el estomago').
sinonimo(distension_abdominal, 'barriga hinchada').
sintoma(estrenimiento, 'Estreñimiento', '¿Vas al baño menos de 3 veces por semana o con mucho esfuerzo?', abdomen).
sinonimo(estrenimiento, 'estreñido').
sinonimo(estrenimiento, 'estreñida').
sinonimo(estrenimiento, 'no puedo ir al baño').
sintoma(cambio_habito_intestinal, 'Diarrea y estreñimiento alternados', '¿Alternas épocas de diarrea con épocas de estreñimiento?', abdomen).
sintoma(dolor_alivia_evacuar, 'Dolor que mejora al ir al baño', '¿El dolor de abdomen mejora después de ir al baño?', abdomen).
sintoma(heces_negras, 'Heces negras', '¿Tus heces son negras como el alquitrán y pegajosas?', abdomen).
sintoma(sangre_heces, 'Sangre roja al limpiarte', '¿Ves sangre roja en el papel o sobre las heces?', abdomen).
sintoma(dolor_anal, 'Dolor en el ano', '¿Te duele el ano, sobre todo al ir al baño?', abdomen).
sintoma(bulto_anal, 'Bulto en el ano', '¿Notas un bulto en el ano?', abdomen).
sintoma(picazon_anal, 'Picazón en el ano', '¿Te pica el ano, sobre todo en la noche?', abdomen).
sintoma(gusanos_heces, 'Gusanos en las heces', '¿Has visto gusanos o lombrices en las heces?', abdomen).
sinonimo(gusanos_heces, 'lombrices').
sinonimo(gusanos_heces, 'parasitos').
sintoma(saciedad_precoz, 'Llenura rápida', '¿Te llenas muy rápido al comer?', abdomen).
sintoma(dolor_mejora_comer, 'Dolor que mejora o empeora con la comida', '¿El dolor de estómago cambia con la comida: mejora al comer o aparece en ayunas?', abdomen).
sintoma(colico_menstrual, 'Cólicos menstruales', '¿Tienes cólicos fuertes en la parte baja del abdomen durante la menstruación?', pelvis).
sinonimo(colico_menstrual, 'colicos').
sinonimo(colico_menstrual, 'dolor de regla').

% ===================================================================== Espalda
sintoma(dolor_lumbar, 'Dolor de espalda baja', '¿Te duele la parte baja de la espalda?', espalda).
sinonimo(dolor_lumbar, 'dolor de espalda').
sinonimo(dolor_lumbar, 'lumbago').
sinonimo(dolor_lumbar, 'duele la espalda').
sintoma(dolor_irradiado_pierna, 'Dolor que baja por la pierna', '¿El dolor de espalda baja por la nalga hacia la pierna?', espalda).
sinonimo(dolor_irradiado_pierna, 'ciatica').
sintoma(dolor_costado, 'Dolor fuerte en el costado', '¿Tienes un dolor muy fuerte en el costado o la espalda baja de un solo lado, que va y viene?', espalda).
sintoma(dolor_al_esfuerzo_espalda, 'Dolor después de cargar peso', '¿El dolor empezó después de cargar algo pesado o de un mal movimiento?', espalda).

% =========================================================== Pelvis y urinario
sintoma(ardor_orinar, 'Ardor al orinar', '¿Te arde o duele al orinar?', pelvis).
sinonimo(ardor_orinar, 'arde al orinar').
sinonimo(ardor_orinar, 'ardor al orinar').
sinonimo(ardor_orinar, 'duele al orinar').
sintoma(orinar_frecuente, 'Orinar muy seguido', '¿Orinas mucho más seguido de lo normal?', pelvis).
sinonimo(orinar_frecuente, 'orino mucho').
sintoma(urgencia_orinar, 'Ganas urgentes de orinar', '¿Sientes ganas urgentes de orinar aunque salga poca orina?', pelvis).
sintoma(orina_turbia, 'Orina turbia o con mal olor', '¿La orina está turbia o huele mal?', pelvis).
sintoma(sangre_orina, 'Sangre en la orina', '¿Ves sangre o color rojizo en la orina?', pelvis).
sinonimo(sangre_orina, 'orina con sangre').
sintoma(orina_oscura, 'Orina oscura', '¿La orina es oscura, color café o Coca-Cola?', pelvis).
sintoma(dolor_bajo_vientre, 'Dolor bajo el ombligo', '¿Sientes dolor o peso en la parte baja del abdomen, encima del pubis?', pelvis).
sinonimo(dolor_bajo_vientre, 'bajo vientre').
sintoma(chorro_debil, 'Chorro de orina débil', '¿El chorro de la orina es débil, se corta o tarda en salir?', pelvis).
sintoma(orinar_noche, 'Orinar en la noche', '¿Te levantas 2 o más veces en la noche a orinar?', pelvis).
sintoma(vaciado_incompleto, 'Sensación de no vaciar la vejiga', '¿Sientes que la vejiga no se vacía del todo?', pelvis).
sintoma(dolor_perineal, 'Dolor entre el escroto y el ano', '¿Sientes dolor entre los testículos y el ano o al eyacular?', pelvis).
sintoma(secrecion_uretral, 'Secreción por el pene o la uretra', '¿Te sale pus o secreción por la uretra?', pelvis).
sintoma(relaciones_sin_proteccion, 'Relaciones sin preservativo', '¿Has tenido relaciones sexuales sin preservativo en las últimas semanas?', antecedentes).
sintoma(flujo_mal_olor, 'Flujo vaginal con mal olor', '¿Tienes flujo vaginal gris o blanco con olor a pescado?', pelvis).
sintoma(flujo_grumoso, 'Flujo blanco grumoso', '¿Tienes flujo vaginal blanco y espeso, como leche cortada?', pelvis).
sintoma(picazon_vaginal, 'Picazón vaginal', '¿Sientes picazón o ardor en la vagina o la vulva?', pelvis).
sintoma(menstruacion_irregular, 'Menstruación irregular', '¿Tus menstruaciones son irregulares o se saltan meses?', pelvis).
sintoma(exceso_vello, 'Vello en cara o pecho', '¿Te ha salido vello grueso en la cara, el pecho o el abdomen?', pelvis).
sintoma(sangrado_vaginal, 'Sangrado vaginal', '¿Tienes sangrado vaginal fuera de tu menstruación (o estando embarazada)?', pelvis).
sintoma(colico_embarazo, 'Cólicos en el embarazo', '¿Sientes cólicos o dolor en el bajo vientre?', pelvis).

% ================================================================ Extremidades
sintoma(edema_piernas, 'Piernas o tobillos hinchados', '¿Se te hinchan los tobillos o las piernas, de ambos lados?', extremidades).
sinonimo(edema_piernas, 'pies hinchados').
sinonimo(edema_piernas, 'tobillos hinchados').
sintoma(pierna_hinchada_un_lado, 'Una pierna hinchada', '¿Tienes una sola pierna hinchada, caliente o más grande que la otra?', extremidades).
sintoma(dolor_pantorrilla, 'Dolor en la pantorrilla', '¿Te duele la pantorrilla, sobre todo al caminar o al tocarla?', extremidades).
sinonimo(dolor_pantorrilla, 'dolor en la pantorrilla').
sintoma(varices, 'Várices', '¿Tienes venas gruesas y torcidas en las piernas?', extremidades).
sinonimo(varices, 'varices').
sintoma(pesadez_piernas, 'Piernas pesadas', '¿Sientes las piernas pesadas o cansadas al final del día?', extremidades).
sintoma(articulacion_hinchada, 'Articulación hinchada', '¿Tienes alguna articulación hinchada?', extremidades).
sintoma(articulacion_roja_caliente, 'Articulación roja y caliente', '¿La articulación está roja, caliente y muy dolorosa al tocarla?', extremidades).
sintoma(dolor_dedo_gordo, 'Dolor en el dedo gordo del pie', '¿Te duele mucho el dedo gordo del pie, aunque solo lo roce la sábana?', extremidades).
sintoma(articulaciones_manos, 'Dolor en articulaciones de ambas manos', '¿Te duelen y se hinchan las articulaciones de los dedos de ambas manos?', extremidades).
sintoma(rigidez_matutina, 'Rigidez al levantarse', '¿Al levantarte sientes las articulaciones rígidas por más de 30 minutos?', extremidades).
sintoma(dolor_articular_mecanico, 'Dolor articular que empeora al usarla', '¿El dolor de rodilla, cadera o manos empeora al caminar o usarlas y mejora con el reposo?', extremidades).
sintoma(crujido_articular, 'Crujido articular', '¿Te suena o cruje la articulación al moverla?', extremidades).
sintoma(dolor_al_mover, 'Dolor al mover un tendón', '¿Te duele un punto concreto (hombro, codo, muñeca, talón) al hacer cierto movimiento?', extremidades).
sinonimo(dolor_al_mover, 'tendinitis').
sinonimo(dolor_al_mover, 'dolor de hombro').
sinonimo(dolor_al_mover, 'dolor de codo').
sintoma(movimiento_repetitivo, 'Movimientos repetitivos', '¿Haces movimientos repetitivos en el trabajo o el deporte?', antecedentes).
sintoma(torcedura, 'Torcedura o golpe', '¿Te torciste o golpeaste la zona que duele?', extremidades).
sinonimo(torcedura, 'me torci').
sinonimo(torcedura, 'me doble el tobillo').
sinonimo(torcedura, 'esguince').
sintoma(hinchazon_tras_golpe, 'Hinchazón tras el golpe', '¿Se hinchó la zona después de la torcedura o el golpe?', extremidades).
sintoma(hematoma, 'Morado', '¿Te salió un morado en la zona?', extremidades).
sinonimo(hematoma, 'morado').
sintoma(dolor_generalizado, 'Dolor en todo el cuerpo por meses', '¿Llevas más de 3 meses con dolor en muchas partes del cuerpo a la vez?', extremidades).
sintoma(ampollas_manos_pies, 'Ampollas en manos y pies', '¿Tiene ampollitas o puntos rojos en las palmas de las manos y las plantas de los pies?', extremidades).

% ======================================================================== Piel
sintoma(erupcion, 'Erupción en la piel', '¿Te han salido manchas rojas o brotes en la piel?', piel).
sinonimo(erupcion, 'manchas rojas').
sinonimo(erupcion, 'brote').
sinonimo(erupcion, 'sarpullido').
sintoma(picazon_piel, 'Picazón en la piel', '¿Te pica la piel?', piel).
sinonimo(picazon_piel, 'me pica la piel').
sinonimo(picazon_piel, 'rasquiña').
sinonimo(picazon_piel, 'comezon').
sintoma(picazon_nocturna, 'Picazón que empeora de noche', '¿La picazón es mucho peor en la noche y otras personas de la casa también tienen?', piel).
sintoma(piel_seca, 'Piel seca', '¿Tienes la piel muy seca o áspera?', piel).
sintoma(ronchas, 'Ronchas', '¿Te salieron ronchas o habones que pican y cambian de lugar?', piel).
sinonimo(ronchas, 'ronchas').
sinonimo(ronchas, 'urticaria').
sintoma(lesion_circular, 'Mancha en forma de anillo', '¿Tienes una mancha redonda, con borde rojo y descamado, que pica?', piel).
sinonimo(lesion_circular, 'hongos').
sintoma(entre_dedos, 'Descamación entre los dedos de los pies', '¿Se te pela o huele mal la piel entre los dedos de los pies?', piel).
sintoma(granos, 'Granos o espinillas', '¿Tienes granos, espinillas o puntos negros en la cara, el pecho o la espalda?', piel).
sinonimo(granos, 'espinillas').
sinonimo(granos, 'acne').
sinonimo(granos, 'barros').
sintoma(piel_grasa, 'Piel grasa', '¿Tienes la piel grasosa?', piel).
sintoma(ampollas_franja, 'Ampollas en franja de un lado', '¿Te salieron ampollas agrupadas en una franja de un solo lado del cuerpo?', piel).
sintoma(dolor_ardor_piel, 'Ardor o dolor en la piel', '¿Sientes ardor, quemazón o dolor en la piel antes o donde están las lesiones?', piel).
sintoma(ampollas_cuerpo, 'Ampollitas por todo el cuerpo', '¿Tienes ampollitas con agua que pican, en distintas etapas, por todo el cuerpo?', piel).
sinonimo(ampollas_cuerpo, 'varicela').
sinonimo(ampollas_cuerpo, 'viruela').
sintoma(costras_miel, 'Costras color miel', '¿Tienes lesiones con costras amarillentas, color miel, alrededor de la nariz o la boca?', piel).
sintoma(placas_escamosas, 'Placas con escamas plateadas', '¿Tienes placas rojas con escamas blancas o plateadas en codos, rodillas o cuero cabelludo?', piel).
sintoma(piel_roja_caliente, 'Zona de piel roja, caliente e hinchada', '¿Tienes una zona de la piel roja, caliente, hinchada y dolorosa que se va extendiendo?', piel).
sintoma(herida_reciente, 'Herida o picadura previa', '¿Tuviste una herida, rasguño o picadura en esa zona?', piel).
sintoma(erupcion_contacto, 'Erupción donde tocó algo', '¿La erupción apareció justo donde la piel tocó un producto, metal, planta o químico?', piel).
sintoma(ulcera_piel, 'Úlcera en la piel que no sana', '¿Tienes una herida o úlcera redonda de bordes elevados que no sana, sin mucho dolor?', piel).
sintoma(erupcion_aspera, 'Erupción áspera como lija', '¿La erupción se siente áspera como papel de lija?', piel).
sintoma(manchas_cara_tronco, 'Manchas que empiezan en la cara', '¿Las manchas rojas empezaron en la cara o detrás de las orejas y bajaron al cuerpo?', piel).
sintoma(xantelasma, 'Bolitas amarillas en los párpados', '¿Tienes manchas o bolitas amarillas en los párpados?', piel).
sintoma(heridas_lentas, 'Heridas que tardan en sanar', '¿Las heridas te tardan mucho en sanar o tienes infecciones frecuentes?', piel).
sintoma(caida_cabello, 'Caída del cabello', '¿Se te está cayendo el cabello más de lo normal?', piel).
sintoma(picadura_insecto, 'Picadura de insecto', '¿Te picó una abeja, avispa, hormiga u otro insecto?', antecedentes).
sinonimo(picadura_insecto, 'picadura').
sinonimo(picadura_insecto, 'me pico').
sintoma(hinchazon_local, 'Hinchazón en la zona de la picadura', '¿Se hinchó y enrojeció la zona alrededor de la picadura?', piel).

% ======================================================================= Mente
sintoma(tristeza, 'Tristeza', '¿Te has sentido triste, vacío o sin esperanza casi todos los días en las últimas 2 semanas?', mente).
sinonimo(tristeza, 'triste').
sinonimo(tristeza, 'deprimido').
sinonimo(tristeza, 'deprimida').
sintoma(perdida_interes, 'Pérdida de interés', '¿Has perdido el interés o el gusto por cosas que antes disfrutabas?', mente).
sintoma(preocupacion_excesiva, 'Preocupación constante', '¿Te preocupas en exceso por muchas cosas y te cuesta controlarlo?', mente).
sinonimo(preocupacion_excesiva, 'ansiedad').
sinonimo(preocupacion_excesiva, 'preocupado').
sintoma(nerviosismo, 'Nerviosismo', '¿Te sientes nervioso, inquieto o con los nervios de punta?', mente).
sinonimo(nerviosismo, 'nervioso').
sinonimo(nerviosismo, 'nerviosa').
sintoma(dificultad_dormir, 'Dificultad para dormir', '¿Te cuesta dormirte, te despiertas en la noche o muy temprano?', mente).
sinonimo(dificultad_dormir, 'insomnio').
sinonimo(dificultad_dormir, 'no puedo dormir').
sintoma(somnolencia_diurna, 'Sueño durante el día', '¿Sientes sueño o cansancio durante el día por dormir mal?', mente).
sintoma(irritabilidad, 'Irritabilidad', '¿Te sientes irritable o te enojas con facilidad?', mente).
sinonimo(irritabilidad, 'irritable').
sintoma(dificultad_concentrarse, 'Dificultad para concentrarse', '¿Te cuesta concentrarte o tomar decisiones?', mente).
sintoma(ataque_panico, 'Ataques de miedo intenso', '¿Has tenido episodios súbitos de miedo intenso, con palpitaciones, ahogo y sensación de morir, que pasan en minutos?', mente).
sinonimo(ataque_panico, 'ataque de panico').
sintoma(evento_estresante, 'Situación estresante reciente', '¿Estás pasando por una situación muy estresante (trabajo, duelo, dinero, pareja)?', mente).
sinonimo(evento_estresante, 'estres').
sinonimo(evento_estresante, 'estresado').
sinonimo(evento_estresante, 'estresada').
sintoma(ideas_suicidas, 'Pensamientos de hacerse daño', '¿Has tenido pensamientos de hacerte daño o de que no vale la pena vivir?', mente).
sinonimo(ideas_suicidas, 'quiero morir').
sinonimo(ideas_suicidas, 'hacerme daño').
sinonimo(ideas_suicidas, 'suicidarme').

% ================================================ Exposiciones y antecedentes
sintoma(contacto_agua_estancada, 'Contacto con agua de inundación o barro', '¿Estuviste en contacto con agua de inundaciones, ríos, charcos o barro en las últimas semanas?', antecedentes).
sinonimo(contacto_agua_estancada, 'inundacion').
sintoma(comida_sospechosa, 'Comida en mal estado', '¿Comiste algo que pudo estar en mal estado, y otras personas que comieron lo mismo también se enfermaron?', antecedentes).
sinonimo(comida_sospechosa, 'algo me cayo mal').
sinonimo(comida_sospechosa, 'comida en mal estado').
sintoma(agua_no_potable, 'Agua sin hervir', '¿Tomas agua sin hervir o comes alimentos de la calle con frecuencia?', antecedentes).
sintoma(alimento_alergeno, 'Síntomas tras comer cierto alimento', '¿Los síntomas empezaron poco después de comer un alimento como maní, mariscos, huevo o leche?', antecedentes).
sinonimo(alimento_alergeno, 'alergia a').
sintoma(exposicion_sol, 'Mucho tiempo al sol o al calor', '¿Estuviste mucho tiempo al sol, haciendo ejercicio o en un lugar muy caliente?', antecedentes).
sinonimo(exposicion_sol, 'insolacion').
sintoma(inmovilizacion, 'Inmovilidad reciente', '¿Has estado mucho tiempo inmóvil: en cama, en un viaje largo o recién operado?', antecedentes).
sintoma(contacto_enfermo, 'Contacto con alguien enfermo', '¿Alguien cercano ha tenido síntomas parecidos en los últimos días?', antecedentes).
sinonimo(contacto_enfermo, 'contagio').
sintoma(contacto_alergenos, 'Polvo, polen o mascotas', '¿Los síntomas empeoran con el polvo, el polen, las mascotas o los cambios de clima?', antecedentes).
sinonimo(contacto_alergenos, 'alergia al polvo').
sintoma(presion_alta_medida, 'Presión alta medida', '¿Te han medido la presión arterial alta (140/90 o más)?', antecedentes).
sinonimo(presion_alta_medida, 'presion alta').
sinonimo(presion_alta_medida, 'hipertension').
sintoma(presion_muy_alta, 'Presión muy alta (180/110 o más)', '¿Te midieron la presión en 180/110 o más hoy?', antecedentes).
sintoma(cera_oido, 'Uso de copitos', '¿Usas copitos para limpiarte los oídos?', antecedentes).
