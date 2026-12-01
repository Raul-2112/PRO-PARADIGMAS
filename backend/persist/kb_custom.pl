:- encoding(utf8).
/*  Enfermedades y síntomas agregados desde el panel de administración
    (RF13), sin tocar el código.

    Se guarda con library(persistency) en kb_custom.db (ignorado por git).
    Al arrancar, cada definición persistida se agrega con assertz/1 a los
    predicados dinámicos de kb/kb.pl (enfermedad/6, sintoma_de/4, ...).
    La base de los archivos .pl es de solo lectura desde el panel: solo se
    pueden borrar las enfermedades y síntomas creados en el panel.

      enfermedad_custom(Id, Def)   Def = dict validado (ver validar_enfermedad/2)
      sintoma_custom(Id, Def)      Def = dict validado (ver validar_sintoma/2)
*/
:- module(kb_custom, [abrir_kb_custom/1, agregar_sintoma/1, borrar_sintoma/1,
                      agregar_enfermedad/1, borrar_enfermedad/1,
                      es_custom_enfermedad/1, es_custom_sintoma/1,
                      enfermedad_custom/2, sintoma_custom/2,
                      sistemas/1, zonas/1]).
:- use_module(library(persistency)).
%   Módulo propio: library(persistency) usa un .db por módulo. Los hechos
%   de la KB viven en user, por eso assertz/retractall van con user:.

:- persistent enfermedad_custom(id:atom, def:any),
              sintoma_custom(id:atom, def:any).

abrir_kb_custom(Archivo) :-
    (   db_attached(Archivo) -> true ; db_attach(Archivo, []) ),
    forall(sintoma_custom(_, D), cargar_sintoma(D)),
    forall(enfermedad_custom(_, D), cargar_enfermedad(D)).

es_custom_enfermedad(Id) :- enfermedad_custom(Id, _).
es_custom_sintoma(Id)    :- sintoma_custom(Id, _).

sistemas([infecciosas, respiratorio, digestivo, piel, cardiovascular,
          neurologico, endocrino, musculoesqueletico, orl_ojos, urinario,
          mujer, pediatria, salud_mental, alergias_intox]).
zonas([general, cabeza, ojos, oidos, nariz, garganta, cuello, pecho,
       abdomen, espalda, pelvis, extremidades, piel, mente, antecedentes]).

% ------------------------------------------------------------------ síntomas

agregar_sintoma(D0) :-
    validar_sintoma(D0, D),
    get_dict(id, D, Id),
    with_mutex(kb_custom,
               ( assert_sintoma_custom(Id, D), cargar_sintoma(D) )).

validar_sintoma(D0, D) :-
    campo_id(D0, Id),
    (   sintoma(Id, _, _, _) -> error_admin("Ya existe un síntoma con ese id") ; true ),
    campo_texto(D0, etiqueta, Et),
    campo_texto(D0, pregunta, Pr),
    campo_atomo(D0, zona, Zona), zonas(Zs),
    (   memberchk(Zona, Zs) -> true ; error_admin("Zona no válida") ),
    (   get_dict(sinonimos, D0, Sn0), is_list(Sn0)
    ->  maplist(a_texto, Sn0, Sn)
    ;   Sn = []
    ),
    D = _{id:Id, etiqueta:Et, pregunta:Pr, zona:Zona, sinonimos:Sn}.

cargar_sintoma(D) :-
    _{id:Id, etiqueta:Et, pregunta:Pr, zona:Z, sinonimos:Sn} :< D,
    assertz(user:sintoma(Id, Et, Pr, Z)),
    forall(member(S, Sn), assertz(user:sinonimo(Id, S))).

borrar_sintoma(Id) :-
    (   es_custom_sintoma(Id) -> true
    ;   error_admin("Solo se pueden borrar síntomas creados en el panel")
    ),
    (   sintoma_de(E, Id, _, _)
    ->  format(string(M), "El síntoma lo usa la enfermedad ~w", [E]), error_admin(M)
    ;   true
    ),
    with_mutex(kb_custom,
               ( retractall_sintoma_custom(Id, _),
                 retractall(user:sintoma(Id, _, _, _)),
                 retractall(user:sinonimo(Id, _)) )).

% --------------------------------------------------------------- enfermedades

agregar_enfermedad(D0) :-
    validar_enfermedad(D0, D),
    get_dict(id, D, Id),
    with_mutex(kb_custom,
               ( assert_enfermedad_custom(Id, D), cargar_enfermedad(D) )).

%   Mismas reglas que verifican las pruebas de la KB: CIE-10, al menos 4
%   síntomas existentes, pesos entre 0 y 1, examen y especialista.
validar_enfermedad(D0, D) :-
    campo_id(D0, Id),
    (   enfermedad(Id, _, _, _, _, _) -> error_admin("Ya existe una enfermedad con ese id") ; true ),
    campo_texto(D0, cie10, Cie),
    campo_texto(D0, nombre, Nombre),
    campo_atomo(D0, sistema, Sis), sistemas(Ss),
    ( memberchk(Sis, Ss) -> true ; error_admin("Sistema no válido") ),
    campo_atomo(D0, gravedad, G),
    ( memberchk(G, [leve, moderada, alta, critica]) -> true ; error_admin("Gravedad no válida") ),
    campo_atomo(D0, prevalencia, P),
    ( memberchk(P, [alta, media, baja]) -> true ; error_admin("Prevalencia no válida") ),
    (   get_dict(sintomas, D0, Sint0), is_list(Sint0) -> true ; Sint0 = [] ),
    maplist(validar_peso, Sint0, Sint),
    length(Sint, NS),
    ( NS >= 4 -> true ; error_admin("Cada enfermedad necesita al menos 4 síntomas") ),
    pairs_keys_values_sint(Sint, Ids),
    sort(Ids, IdsU), length(IdsU, NU),
    ( NU =:= NS -> true ; error_admin("Hay síntomas repetidos") ),
    lista_textos(D0, examenes, Ex),
    ( Ex \== [] -> true ; error_admin("Agrega al menos un examen") ),
    campo_texto(D0, especialista, Esp),
    lista_textos(D0, recomendaciones, Rec),
    (   get_dict(fuente, D0, F0), F0 \== null, F0 \== "" -> a_texto(F0, F)
    ;   F = 'Agregada desde el panel de administración'
    ),
    D = _{id:Id, cie10:Cie, nombre:Nombre, sistema:Sis, gravedad:G,
          prevalencia:P, sintomas:Sint, examenes:Ex, especialista:Esp,
          recomendaciones:Rec, fuente:F}.

validar_peso(S0, s(S, MB, MD)) :-
    (   is_dict(S0), get_dict(id, S0, I0), get_dict(mb, S0, MB0), get_dict(md, S0, MD0)
    ->  true
    ;   error_admin("Cada síntoma va como {id, mb, md}")
    ),
    a_atomo_admin(I0, S),
    ( sintoma(S, _, _, _) -> true
    ; format(string(M), "El síntoma ~w no existe; créalo primero", [S]), error_admin(M) ),
    numero(MB0, MB), numero(MD0, MD),
    (   MB >= 0, MB =< 1, MD >= 0, MD =< 1 -> true
    ;   error_admin("Los pesos MB y MD deben estar entre 0 y 1")
    ).

pairs_keys_values_sint(L, Ids) :- findall(S, member(s(S, _, _), L), Ids).

cargar_enfermedad(D) :-
    _{id:Id, cie10:Cie, nombre:N, sistema:Sis, gravedad:G, prevalencia:P,
      sintomas:Ss, examenes:Ex, especialista:Esp, recomendaciones:Rec,
      fuente:F} :< D,
    assertz(user:enfermedad(Id, Cie, N, Sis, G, P)),
    forall(member(s(S, MB, MD), Ss), assertz(user:sintoma_de(Id, S, MB, MD))),
    forall(member(X, Ex), assertz(user:examen(Id, X))),
    assertz(user:especialista(Id, Esp)),
    forall(member(R, Rec), assertz(user:recomendacion(Id, R))),
    assertz(user:fuente(Id, F)).

borrar_enfermedad(Id) :-
    (   es_custom_enfermedad(Id) -> true
    ;   error_admin("Solo se pueden borrar enfermedades creadas en el panel")
    ),
    with_mutex(kb_custom,
               ( retractall_enfermedad_custom(Id, _),
                 retractall(user:enfermedad(Id, _, _, _, _, _)),
                 retractall(user:sintoma_de(Id, _, _, _)),
                 retractall(user:contexto(Id, _, _)),
                 retractall(user:examen(Id, _)),
                 retractall(user:especialista(Id, _)),
                 retractall(user:recomendacion(Id, _)),
                 retractall(user:fuente(Id, _)) )).

% ---------------------------------------------------------------- utilidades

error_admin(Msg) :- throw(medilog_error(400, Msg)).

campo_id(D, Id) :-
    (   get_dict(id, D, I0), I0 \== null, I0 \== ""
    ->  a_texto(I0, T0), atom_string(T0, S0),
        string_lower(S0, S1),
        string_chars(S1, Cs), length(Cs, Len),
        (   Len >= 2, Len =< 41, Cs = [C0|_], char_type(C0, lower),
            forall(member(C, Cs), ( char_type(C, lower) ; char_type(C, digit) ; C == '_' )),
            \+ ( member(C, Cs), \+ char_type(C, ascii) )
        ->  atom_string(Id, S1)
        ;   error_admin("El id debe usar minúsculas, números y guion bajo (ej.: dengue_grave)")
        )
    ;   error_admin("Falta el campo id")
    ).

campo_texto(D, K, T) :-
    (   get_dict(K, D, V), V \== null, V \== ""
    ->  a_texto(V, T)
    ;   format(string(M), "Falta el campo ~w", [K]), error_admin(M)
    ).

campo_atomo(D, K, A) :-
    campo_texto(D, K, T), downcase_atom(T, A).

lista_textos(D, K, L) :-
    (   get_dict(K, D, L0), is_list(L0)
    ->  exclude([X]>>(X == "" ; X == ''), L0, L1), maplist(a_texto, L1, L)
    ;   L = []
    ).

a_texto(X, A) :- atom(X), !, A = X.
a_texto(X, A) :- string(X), !, atom_string(A, X).
a_texto(X, A) :- format(atom(A), "~w", [X]).

a_atomo_admin(X, A) :- a_texto(X, A).

numero(X, X) :- number(X), !.
numero(X, N) :- ( atom(X) ; string(X) ), atom_number(X, N), !.
numero(_, _) :- error_admin("Los pesos deben ser números").
