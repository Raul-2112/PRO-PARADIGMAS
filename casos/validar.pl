:- encoding(utf8).
/*  Validación con el banco de casos clínicos.
      swipl casos/validar.pl          -> imprime la tabla y las métricas
                                         y escribe casos/resultados.md
*/
:- dynamic dir_casos/1.
:- prolog_load_context(directory, Dir),
   asserta(dir_casos(Dir)),
   atom_concat(Dir, '/../backend/medilog', M),
   ensure_loaded(M).
:- ensure_loaded(casos_clinicos).

:- initialization(main, main).

main :-
    findall(R, ( caso(Id, P, Ss, Esp, Niv), simular(Id, P, Ss, Esp, Niv, R) ), Rs),
    imprimir(user_output, Rs),
    dir_casos(D),
    atom_concat(D, '/resultados.md', Out),
    setup_call_cleanup(open(Out, write, S, [encoding(utf8)]),
                       imprimir(S, Rs),
                       close(S)),
    format("~nResultados guardados en ~w~n", [Out]).

%   simular(+Id, +Paciente, +Sintomas, +Esperada, +NivelEsperado, -Resultado)
simular(Id, P0, Ss, Esp, Niv, r(Id, Esp, Niv, Pos, Top3, Triage, Tipo, NPreg)) :-
    (   get_dict(temporada, P0, _) -> P = P0 ; put_dict(temporada, P0, seca, P) ),
    nueva_consulta(Sid),
    guardar_paciente(Sid, P),
    primeros(2, Ss, Iniciales),
    forall(member(S, Iniciales), registrar_respuesta(Sid, S, si, inicial)),
    entrevistar(Sid, Ss, 0, Paso),
    get_dict(tipo, Paso, Tipo),
    get_dict(triage, Paso, Triage),
    num_preguntas(Sid, NPreg),
    ranking(Sid, Top),
    pairs_values(Top, Enfs),
    primeros(3, Enfs, Top3),
    (   nth1(Pos, Enfs, Esp) -> true ; Pos = 0 ),
    borrar_consulta(Sid).

entrevistar(Sid, Ss, K, Paso) :-
    paso(Sid, P),
    (   get_dict(tipo, P, pregunta), K < 40
    ->  get_dict(pregunta, P, Q), get_dict(sintoma, Q, S),
        ( memberchk(S, Ss) -> V = si ; V = no ),
        registrar_respuesta(Sid, S, V, pregunta),
        K1 is K + 1,
        entrevistar(Sid, Ss, K1, Paso)
    ;   Paso = P
    ).

% ------------------------------------------------------------------ reporte

acierto(r(_, ninguna, _, _, _, _, _, _)) :- !, fail.
acierto(r(_, _, _, Pos, _, _, _, _)) :- Pos >= 1, Pos =< 3.

es_diagnostico(r(_, E, _, _, _, _, _, _)) :- E \== ninguna.
es_alarma(r(_, _, emergencia, _, _, _, _, _)).
alarma_ok(r(_, _, emergencia, _, _, emergencia, _, _)).
triage_ok(r(_, _, Niv, _, _, Niv, _, _)).

imprimir(S, Rs) :-
    format(S, "# Resultados de la validación con casos clínicos~n~n", []),
    format(S, "Generado por `swipl casos/validar.pl`. Los 2 primeros síntomas de cada caso son la queja inicial; el resto se descubre con las preguntas del motor.~n~n", []),
    format(S, "| Caso | Esperada | Posición | Top 3 obtenido | Triage esperado | Triage obtenido | Fin | Preguntas |~n", []),
    format(S, "|---|---|---|---|---|---|---|---|~n", []),
    forall(member(r(Id, E, N, Pos, T3, Tr, Tipo, NP), Rs),
           ( atomic_list_concat(T3, ', ', T3s),
             ( Pos =:= 0 -> PosT = '—' ; PosT = Pos ),
             ( Tr == N -> Marca = '' ; Marca = ' ⚠' ),
             format(S, "| ~w | ~w | ~w | ~w | ~w | ~w~w | ~w | ~w |~n",
                    [Id, E, PosT, T3s, N, Tr, Marca, Tipo, NP]) )),
    include(es_diagnostico, Rs, Ds), length(Ds, ND),
    include(acierto, Ds, As), length(As, NA),
    include(es_alarma, Rs, Al), length(Al, NAl),
    include(alarma_ok, Al, AlOk), length(AlOk, NAlOk),
    include(triage_ok, Rs, TOk), length(TOk, NTOk), length(Rs, NT),
    findall(NP, member(r(_, _, _, _, _, _, _, NP), Rs), NPs),
    sum_list(NPs, SumP), max_list(NPs, MaxP), Prom is SumP / NT,
    PctTop3 is 100 * NA / max(1, ND),
    PctAl is 100 * NAlOk / max(1, NAl),
    PctTr is 100 * NTOk / NT,
    format(S, "~n## Métricas~n~n", []),
    format(S, "| Criterio | Meta | Obtenido | ¿Cumple? |~n|---|---|---|---|~n", []),
    cumple_txt(PctTop3 >= 80, C1),
    format(S, "| Enfermedad correcta en el top 3 | ≥ 80 % | ~w/~w (~1f %) | ~w |~n", [NA, ND, PctTop3, C1]),
    cumple_txt(PctAl =:= 100, C2),
    format(S, "| Casos de alarma en emergencia | 100 % | ~w/~w (~1f %) | ~w |~n", [NAlOk, NAl, PctAl, C2]),
    cumple_txt(Prom =< 12, C3),
    format(S, "| Promedio de preguntas | ≤ 12 | ~2f | ~w |~n", [Prom, C3]),
    cumple_txt(MaxP =< 20, C4),
    format(S, "| Máximo de preguntas | ≤ 20 | ~w | ~w |~n", [MaxP, C4]),
    format(S, "| Triage igual al esperado (informativo) | — | ~w/~w (~1f %) | — |~n", [NTOk, NT, PctTr]).

cumple_txt(G, T) :- ( call(G) -> T = 'Sí' ; T = 'No' ).
