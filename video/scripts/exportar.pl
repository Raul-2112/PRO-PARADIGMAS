:- encoding(utf8).
/*  Exporta datos reales del motor de MediLog para el video.

      swipl scripts/exportar.pl      (desde la carpeta video/)

    Escribe:
      src/data/kb.json     conteos de la base de conocimiento
      src/data/traza.json  una consulta completa simulada paso a paso:
                           la frase inicial, los hechos que extrae el motor,
                           cada pregunta con su respuesta y el top 5 con su CF,
                           y una consulta de alarma (fiebre + rigidez de nuca).

    Nada de lo que muestra el video sobre el motor es inventado: sale de aquí.
*/
:- use_module(library(http/json)).

:- dynamic dir_video/1.
:- prolog_load_context(directory, Dir),
   file_directory_name(Dir, Video),
   asserta(dir_video(Video)),
   atom_concat(Video, '/../backend/medilog', M),
   ensure_loaded(M).

:- initialization(main, main).

%   La historia del video: una paciente de 30 años que viene de zona
%   endémica y empieza con dolor de cabeza y fiebre desde hace 3 días.
%   Sus síntomas reales son los del caso c01 (dengue) de casos/.
frase_inicial("Me duele la cabeza y tengo fiebre desde hace tres días").
paciente_historia(_{edad:30, sexo:f, duracion:3, viajes:[zona_endemica], temporada:seca}).
sintomas_reales([fiebre, dolor_cabeza, dolor_retroocular, mialgias, artralgias]).

main :-
    dir_video(V),
    atom_concat(V, '/src/data/kb.json', FKb),
    atom_concat(V, '/src/data/traza.json', FTr),
    conteos(Kb),
    escribir(FKb, Kb),
    traza(Tr),
    escribir(FTr, Tr),
    format("Escrito ~w~nEscrito ~w~n", [FKb, FTr]).

escribir(F, D) :-
    setup_call_cleanup(open(F, write, S, [encoding(utf8)]),
                       json_write_dict(S, D, [width(100)]),
                       close(S)).

%   enfermedades_lista y sintomas_lista dan el orden de los índices que usa
%   aristas: [IndiceEnfermedad, IndiceSintoma, PesoMB] por cada sintoma_de/4.
conteos(_{enfermedades:E, sintomas:S, reglas:R, alarmas:A, tamizaje:T,
          sistemas:NS, nombres_sistemas:Ss, enfermedades_lista:Ls,
          sintomas_lista:LSs, aristas:Ar}) :-
    aggregate_all(count, enfermedad(_, _, _, _, _, _), E),
    aggregate_all(count, sintoma(_, _, _, _), S),
    aggregate_all(count, sintoma_de(_, _, _, _), R),
    aggregate_all(count, alarma(_, _, _, _), A),
    aggregate_all(count, tamizaje(_, _), T),
    sistemas(Ss), length(Ss, NS),
    findall(_{id:Id, nombre:N, sistema:Sis, gravedad:G},
            enfermedad(Id, _, N, Sis, G, _), Ls),
    findall(Id, enfermedad(Id, _, _, _, _, _), IdsE),
    findall(Id, sintoma(Id, _, _, _), IdsS),
    findall(Id, sintoma(Id, _, _, _), LSs),
    findall([IE, IS, W],
            ( sintoma_de(En, Si, W, _),
              nth0(IE, IdsE, En), nth0(IS, IdsS, Si) ), Ar).

traza(_{frase:Frase, hechos:Hechos, paciente:P, pasos:Pasos, final:Final,
        porque:Porque, alarma:Alarma}) :-
    frase_inicial(Frase),
    texto_a_sintomas(Frase, Hechos),
    paciente_historia(P),
    sintomas_reales(Reales),
    nueva_consulta(Sid),
    guardar_paciente(Sid, P),
    forall(member(S, Hechos), registrar_respuesta(Sid, S, si, inicial)),
    foto(Sid, inicio, null, null, Paso0),
    entrevistar(Sid, Reales, 0, Paso0, Pasos, Porque),
    paso(Sid, PF),
    get_dict(triage, PF, Triage),
    get_dict(tipo, PF, Tipo),
    num_preguntas(Sid, NP),
    Final = _{tipo:Tipo, triage:Triage, preguntas:NP},
    borrar_consulta(Sid),
    alarma_demo(Alarma).

%   Cada paso guarda la pregunta, la respuesta y el top 5 resultante.
entrevistar(Sid, Reales, K, Prev, [Prev|Resto], Porque) :-
    paso(Sid, P),
    (   get_dict(tipo, P, pregunta), K < 40
    ->  get_dict(pregunta, P, Q),
        get_dict(sintoma, Q, S),
        (   K =:= 1 -> porque(Sid, Porque0) ; true ),
        ( memberchk(S, Reales) -> V = si ; V = no ),
        registrar_respuesta(Sid, S, V, pregunta),
        get_dict(etiqueta, Q, Et),
        get_dict(texto, Q, Tx),
        foto(Sid, S, Et-Tx, V, Sig),
        K1 is K + 1,
        entrevistar(Sid, Reales, K1, Sig, Resto, Porque1),
        ( var(Porque0) -> Porque = Porque1 ; Porque = Porque0 )
    ;   Resto = [], Porque = null
    ).

%   top: el top 5 que ve el usuario. todas: el CF de cada hipótesis viva
%   (sirve para animar cómo cae una enfermedad que sale del top 5).
foto(Sid, S, EtTx, V, _{sintoma:S, etiqueta:Et, pregunta:Tx, valor:V,
                         top:Top, todas:Todas}) :-
    (   EtTx = Et-Tx -> true ; Et = null, Tx = null ),
    ranking(Sid, R),
    maplist(hip_json, R, Top),
    findall(H, ( hipotesis(Sid, E), \+ descartada(Sid, E, _),
                 cf(Sid, E, CF), hip_json(CF-E, H) ), Todas).

hip_json(CF-E, _{id:E, nombre:N, cf:CFr, gravedad:G}) :-
    enfermedad(E, _, N, _, G, _),
    CFr is round(CF * 1000) / 1000.0.

alarma_demo(_{sintomas:Ss, id:Id, mensaje:Msg, triage:Tr}) :-
    Ss = [fiebre, dolor_cabeza, rigidez_nuca],
    nueva_consulta(Sid),
    guardar_paciente(Sid, _{edad:20, sexo:m}),
    forall(member(S, Ss), registrar_respuesta(Sid, S, si, inicial)),
    paso(Sid, P),
    get_dict(alarma, P, A),
    get_dict(id, A, Id),
    get_dict(mensaje, A, Msg),
    get_dict(triage, P, Tr),
    borrar_consulta(Sid).
