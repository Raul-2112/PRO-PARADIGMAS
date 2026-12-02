:- encoding(utf8).
/*  Pruebas del motor.
      swipl -g run_tests -t halt backend/tests/test_motor.pl
*/
:- use_module(library(plunit)).
:- ensure_loaded('../medilog').

caso(Respuestas, Sid) :-
    caso(Respuestas, _{edad:30, sexo:f, embarazo:false, viajes:[], antecedentes:[]}, Sid).
caso(Respuestas, Paciente, Sid) :-
    nueva_consulta(Sid),
    guardar_paciente(Sid, Paciente),
    forall(member(S=V, Respuestas), registrar_respuesta(Sid, S, V, pregunta)).

lider(Sid, E) :- ranking(Sid, [_-E|_]).

tipo_paso(Sid, Tipo) :- paso(Sid, P), get_dict(tipo, P, Tipo).

% ------------------------------------------------------------------ KB
:- begin_tests(kb).

test(cada_enfermedad_tiene_4_sintomas) :-
    forall(enfermedad(E, _, _, _, _, _),
           ( aggregate_all(count, sintoma_de(E, _, _, _), N),
             assertion(N >= 4) )).

test(sintomas_existen_en_catalogo) :-
    forall(sintoma_de(_, S, _, _), assertion(sintoma(S, _, _, _))).

test(pesos_en_rango) :-
    forall(sintoma_de(_, _, MB, MD),
           assertion((MB >= 0, MB =< 1, MD >= 0, MD =< 1))).

test(examen_y_especialista) :-
    forall(enfermedad(E, Cie, _, _, _, _),
           ( assertion(atom(Cie)),
             assertion(examen(E, _)),
             assertion(especialista(E, _)) )).

test(alarmas_usan_sintomas_validos) :-
    forall(( alarma(_, Ss, _, _), member(S, Ss), S \= ctx(_) ),
           assertion(sintoma(S, _, _, _))),
    forall(( tamizaje(S, Ds), member(D, [S|Ds]), D \= ctx(_) ),
           assertion(sintoma(D, _, _, _))).

test(al_menos_115_enfermedades) :-
    aggregate_all(count, enfermedad(_, _, _, _, _, _), N),
    assertion(N >= 115).

test(al_menos_25_alarmas) :-
    aggregate_all(count, alarma(_, _, _, _), N),
    assertion(N >= 25).

test(catorce_sistemas) :-
    findall(Sis, enfermedad(_, _, _, Sis, _, _), L), sort(L, Sistemas),
    length(Sistemas, N),
    assertion(N =:= 14).

test(ids_unicos) :-
    findall(E, enfermedad(E, _, _, _, _, _), L),
    msort(L, M), sort(L, S),
    assertion(M == S).

test(recomendacion_y_fuente) :-
    forall(enfermedad(E, _, _, _, _, _),
           ( assertion(recomendacion(E, _)), assertion(fuente(E, _)) )).

test(cada_sintoma_se_usa) :-
    forall(sintoma(S, _, _, _),
           assertion(( sintoma_de(_, S, _, _) ; alarma(_, Cs, _, _), memberchk(S, Cs) ))).

:- end_tests(kb).

% ------------------------------------------------------------- Certeza
:- begin_tests(certeza).

test(formula_mycin) :-
    combinar(0.5, 0.5, R),
    assertion(abs(R - 0.75) < 1.0e-9).

test(sin_sintomas_no_hay_hipotesis) :-
    caso([], Sid),
    ranking(Sid, Top),
    assertion(Top == []).

test(dengue) :-
    caso([fiebre=si, dolor_retroocular=si, mialgias=si, artralgias=si], Sid),
    assertion(lider(Sid, dengue)).

test(resfriado) :-
    caso([congestion_nasal=si, estornudos=si, dolor_garganta=si, fiebre=no], Sid),
    assertion(lider(Sid, resfriado)).

test(gastroenteritis) :-
    caso([diarrea=si, vomito=si, dolor_abdominal=si], Sid),
    assertion(lider(Sid, gastroenteritis)).

test(migrana) :-
    caso([dolor_cabeza=si, dolor_cabeza_pulsatil=si, sensibilidad_luz=si, fiebre=no], Sid),
    assertion(lider(Sid, migrana)).

test(evidencia_en_contra_baja_cf) :-
    caso([dolor_retroocular=si, mialgias=si], S1),
    caso([dolor_retroocular=si, mialgias=si, fiebre=no], S2),
    cf(S1, dengue, CF1), cf(S2, dengue, CF2),
    assertion(CF2 < CF1).

test(contexto_viaje_sube_dengue) :-
    caso([fiebre=si], S1),
    caso([fiebre=si], _{edad:30, sexo:m, viajes:["zona_endemica"]}, S2),
    cf(S1, dengue, CF1), cf(S2, dengue, CF2),
    assertion(CF2 > CF1).

test(correccion_recalcula) :-
    caso([diarrea=si, vomito=si], Sid),
    cf(Sid, gastroenteritis, Antes),
    registrar_respuesta(Sid, diarrea, no, correccion),
    cf(Sid, gastroenteritis, Despues),
    assertion(Despues < Antes),
    num_preguntas(Sid, N),
    assertion(N =:= 2).

test(ranking_filtra_refutadas_y_desempata) :-
    caso([estornudos=si, fiebre=no, congestion_nasal=no, dolor_garganta=no, picazon_ojos=no], Sid),
    ranking(Sid, Top),
    forall(member(CF-_, Top), assertion(CF > 0.0)),
    caso([fiebre=si], S2),
    ranking(S2, Top2),
    (   append(_, [CF-E1, CF-E2|_], Top2)
    ->  enfermedad(E1, _, _, _, G1, P1),
        enfermedad(E2, _, _, _, G2, P2),
        gravedad_orden(G1, GO1), gravedad_orden(G2, GO2),
        prevalencia_orden(P1, PO1), prevalencia_orden(P2, PO2),
        assertion(GO1 >= GO2),
        ( GO1 =:= GO2 -> assertion(PO1 >= PO2) ; true )
    ;   true
    ).

test(guardar_paciente_whitelist) :-
    nueva_consulta(Sid),
    guardar_paciente(Sid, _{edad:30, sexo:f, campo_malicioso:hack}),
    assertion(paciente(Sid, edad, 30)),
    assertion(paciente(Sid, sexo, f)),
    assertion(\+ paciente(Sid, campo_malicioso, _)).

:- end_tests(certeza).

% ------------------------------------------------------------- Alarmas
:- begin_tests(alarmas).

test(dolor_pecho_emergencia) :-
    caso([dolor_pecho_opresivo=si], Sid),
    tipo_paso(Sid, T), assertion(T == emergencia),
    paso(Sid, P), get_dict(triage, P, Tr), assertion(Tr == emergencia).

test(meningitis_emergencia) :-
    caso([fiebre=si, dolor_cabeza=si, rigidez_nuca=si], Sid),
    tipo_paso(Sid, T), assertion(T == emergencia).

test(tamizaje_rigidez_nuca) :-
    caso([fiebre=si, dolor_cabeza=si], Sid),
    paso(Sid, P),
    get_dict(pregunta, P, Q), get_dict(sintoma, Q, S),
    assertion(S == rigidez_nuca).

test(alarma_con_contexto_embarazo) :-
    caso([dolor_cabeza=si, vision_borrosa=si],
         _{edad:28, sexo:f, embarazo:true}, S1),
    tipo_paso(S1, T1), assertion(T1 == emergencia),
    caso([dolor_cabeza=si, vision_borrosa=si],
         _{edad:28, sexo:f, embarazo:false}, S2),
    tipo_paso(S2, T2), assertion(T2 \== emergencia).

test(tamizaje_embarazo_pregunta_sangrado) :-
    caso([nauseas=si], _{edad:25, sexo:f, embarazo:true}, Sid),
    paso(Sid, P),
    get_dict(pregunta, P, Q), get_dict(sintoma, Q, S),
    assertion(S == sangrado_vaginal).

test(seguridad_antes_del_resultado) :-
    % Golpe de calor: al líder ya le sobra certeza, pero falta revisar
    % la fiebre alta que completa la alarma.
    caso([exposicion_sol=si, piel_caliente_seca=si], Sid),
    assertion(pregunta_seguridad(Sid, fiebre_alta)).

test(ideas_suicidas_emergencia) :-
    caso([tristeza=si, ideas_suicidas=si], Sid),
    tipo_paso(Sid, T), assertion(T == emergencia).

:- end_tests(alarmas).

% ------------------------------------------------------------ Contexto
:- begin_tests(contexto).

test(bronquiolitis_solo_menores_de_2) :-
    Ss = [sibilancias=si, respiracion_rapida=si, tos=si],
    caso(Ss, _{edad:1, sexo:m}, S1),
    caso(Ss, _{edad:30, sexo:m}, S2),
    assertion(lider(S1, bronquiolitis)),
    assertion(descartada(S2, bronquiolitis, _)).

test(malaria_requiere_zona_endemica) :-
    Ss = [fiebre_intermitente=si, escalofrios=si],
    caso(Ss, _{edad:30, sexo:m, viajes:[]}, S1),
    caso(Ss, _{edad:30, sexo:m, viajes:[zona_endemica]}, S2),
    assertion(descartada(S1, malaria, _)),
    assertion(lider(S2, malaria)).

test(prostata_solo_hombres) :-
    caso([chorro_debil=si, orinar_noche=si], _{edad:60, sexo:f}, Sid),
    assertion(descartada(Sid, hiperplasia_prostatica, _)).

test(antecedente_suma) :-
    caso([sibilancias=si], _{edad:20, sexo:f, antecedentes:[]}, S1),
    caso([sibilancias=si], _{edad:20, sexo:f, antecedentes:[asma]}, S2),
    cf(S1, asma, CF1), cf(S2, asma, CF2),
    assertion(CF2 > CF1).

test(duracion_descarta_resfriado) :-
    caso([congestion_nasal=si, estornudos=si], _{edad:30, sexo:f, duracion:30}, Sid),
    assertion(descartada(Sid, resfriado, _)).

test(triage_no_escala_por_hipotesis_lejana) :-
    % Varicela clara: una hipótesis grave con mucha menos certeza no
    % debe volver urgente el caso.
    caso([ampollas_cuerpo=si, picazon_piel=si, fiebre=si,
          dolor_costado=no, contacto_agua_estancada=no], _{edad:7, sexo:m}, Sid),
    ranking(Sid, Top), triage(Sid, Top, Nivel),
    assertion(Nivel \== urgente).

:- end_tests(contexto).

% ---------------------------------------------------------- Validación
:- begin_tests(validacion).

:- prolog_load_context(directory, D),
   atom_concat(D, '/../../casos/casos_clinicos', F),
   ensure_loaded(F).

simular_caso(P0, Ss, Sid, Paso) :-
    put_dict(temporada, P0, seca, P),
    nueva_consulta(Sid), guardar_paciente(Sid, P),
    primeros(2, Ss, Ini),
    forall(member(S, Ini), registrar_respuesta(Sid, S, si, inicial)),
    responder(Sid, Ss, 0, Paso).

responder(Sid, Ss, K, Paso) :-
    paso(Sid, P),
    (   get_dict(tipo, P, pregunta), K < 40
    ->  get_dict(pregunta, P, Q), get_dict(sintoma, Q, S),
        ( memberchk(S, Ss) -> V = si ; V = no ),
        registrar_respuesta(Sid, S, V, pregunta),
        K1 is K + 1, responder(Sid, Ss, K1, Paso)
    ;   Paso = P
    ).

test(al_menos_30_casos) :-
    aggregate_all(count, caso(_, _, _, _, _), N),
    assertion(N >= 30).

test(top3_en_80_por_ciento) :-
    findall(Ok, ( caso(_, P, Ss, E, _), E \== ninguna,
                  simular_caso(P, Ss, Sid, _),
                  ranking(Sid, Top), pairs_values(Top, Es), primeros(3, Es, T3),
                  ( memberchk(E, T3) -> Ok = 1 ; Ok = 0 ) ), Oks),
    sum_list(Oks, A), length(Oks, N),
    assertion(A / N >= 0.80).

test(alarmas_100_por_ciento) :-
    forall(caso(_, P, Ss, _, emergencia),
           ( simular_caso(P, Ss, _, Paso),
             get_dict(triage, Paso, T),
             assertion(T == emergencia) )).

test(preguntas_promedio_y_maximo) :-
    findall(N, ( caso(_, P, Ss, _, _), simular_caso(P, Ss, Sid, _),
                 num_preguntas(Sid, N) ), Ns),
    sum_list(Ns, Suma), length(Ns, C), max_list(Ns, Max),
    assertion(Suma / C =< 12),
    assertion(Max =< 20).

test(menos_de_1_segundo_por_paso) :-
    caso([fiebre=si, tos=si, dolor_cabeza=si, mialgias=si], Sid),
    statistics(cputime, T0),
    paso(Sid, _),
    statistics(cputime, T1),
    assertion(T1 - T0 < 1.0).

:- end_tests(validacion).

% ---------------------------------------------------------- Entrevista
:- begin_tests(entrevista).

test(primera_pregunta_es_valida) :-
    caso([fiebre=si], Sid),
    paso(Sid, P),
    get_dict(tipo, P, T), assertion(T == pregunta),
    get_dict(pregunta, P, Q), get_dict(sintoma, Q, S),
    assertion(\+ respondido(Sid, S)).

%   Simula una consulta respondiendo "no" a todo: debe terminar y nunca
%   pasar de 20 preguntas.
test(termina_y_respeta_limite) :-
    caso([fiebre=si], Sid),
    simular_no(Sid, 0, N),
    assertion(N =< 20).

simular_no(Sid, K, N) :-
    paso(Sid, P), get_dict(tipo, P, T),
    (   T == pregunta, K < 50
    ->  get_dict(pregunta, P, Q), get_dict(sintoma, Q, S),
        registrar_respuesta(Sid, S, no, pregunta),
        K1 is K + 1,
        simular_no(Sid, K1, N)
    ;   N = K
    ).

test(porque_explica) :-
    caso([fiebre=si], Sid),
    paso(Sid, _),
    porque(Sid, D),
    get_dict(texto, D, Txt),
    assertion(string(Txt)).

test(texto_libre) :-
    texto_a_sintomas("Tengo calentura y me duele la cabeza, con diarrea", Ss),
    assertion(memberchk(fiebre, Ss)),
    assertion(memberchk(dolor_cabeza, Ss)),
    assertion(memberchk(diarrea, Ss)).

test(texto_libre_niega_sintoma) :-
    texto_a_sintomas("tengo fiebre pero no tengo dolor de cabeza", S1),
    assertion(memberchk(fiebre, S1)),
    assertion(\+ memberchk(dolor_cabeza, S1)),
    texto_a_sintomas("sin fiebre pero con tos", S2),
    assertion(\+ memberchk(fiebre, S2)),
    assertion(memberchk(tos, S2)),
    texto_a_sintomas("no tengo fiebre ni tos", S3),
    assertion(\+ memberchk(fiebre, S3)),
    assertion(\+ memberchk(tos, S3)).

:- end_tests(entrevista).
