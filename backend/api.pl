:- encoding(utf8).
/*  API JSON de MediLog (contrato en docs/api.md).
    Toda decisión médica la toma el motor; aquí solo se traduce JSON.
*/
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_json)).
:- use_module(library(http/http_parameters)).

:- http_handler(root(api/consulta),  api_consulta,  [prefix]).
:- http_handler(root(api/sintomas),  api_sintomas,  []).
:- http_handler(root(api/historial), api_historial, [prefix]).
:- http_handler(root(api/admin),     api_admin,     [prefix]).

api_consulta(Request)  :- despachar(ruta,      Request).
api_historial(Request) :- despachar(ruta_hist, Request).
api_admin(Request)     :- despachar(ruta_admin, Request).

despachar(Pred, Request) :-
    memberchk(method(Metodo), Request),
    (   memberchk(path_info(PI), Request) -> true ; PI = '/' ),
    atomic_list_concat(Partes0, '/', PI),
    exclude(==(''), Partes0, Partes),
    catch(with_mutex(medilog, call(Pred, Metodo, Partes, Request)),
          E, responder_error(E)).

% =================================================================== consulta

% POST /api/consulta
ruta(post, [], _) :- !,
    nueva_consulta(Id),
    reply_json_dict(_{id:Id}).
% POST /api/consulta/{id}/paciente
ruta(post, [Id, paciente], Req) :- !,
    exigir_consulta(Id),
    leer_json(Req, D),
    guardar_paciente(Id, D),
    responder_paso(Id).
% POST /api/consulta/{id}/sintomas   {ids:[...], texto:"..."}
ruta(post, [Id, sintomas], Req) :- !,
    exigir_consulta(Id),
    leer_json(Req, D),
    (   get_dict(ids, D, Ids0), is_list(Ids0) -> maplist(a_atomo, Ids0, Ids) ; Ids = [] ),
    (   get_dict(texto, D, T), T \== null -> texto_a_sintomas(T, Ts) ; Ts = [] ),
    append(Ids, Ts, Todos),
    forall(( member(S, Todos), sintoma(S, _, _, _) ),
           registrar_respuesta(Id, S, si, inicial)),
    responder_paso(Id).
% POST /api/consulta/{id}/respuesta  {sintoma, valor}
ruta(post, [Id, respuesta], Req) :- !,
    exigir_consulta(Id),
    leer_respuesta(Req, S, V),
    registrar_respuesta(Id, S, V, pregunta),
    responder_paso(Id).
% PUT /api/consulta/{id}/respuesta   corrige sin reiniciar (RF10)
ruta(put, [Id, respuesta], Req) :- !,
    exigir_consulta(Id),
    leer_respuesta(Req, S, V),
    registrar_respuesta(Id, S, V, correccion),
    responder_paso(Id).
% POST /api/consulta/{id}/texto  {texto}  respuesta libre por voz o texto
ruta(post, [Id, texto], Req) :- !,
    exigir_consulta(Id),
    leer_json(Req, D),
    (   get_dict(texto, D, T), T \== null -> true ; T = "" ),
    interpretar(T, Interp),
    reply_json_dict(Interp).
% GET /api/consulta/{id}/porque
ruta(get, [Id, porque], _) :- !,
    exigir_consulta(Id),
    porque(Id, D),
    reply_json_dict(D).
% GET /api/consulta/{id}/explicacion
ruta(get, [Id, explicacion], _) :- !,
    exigir_consulta(Id),
    explicacion_consulta(Id, D),
    reply_json_dict(D).
% GET /api/consulta/{id}   (estado actual)
ruta(get, [Id], _) :- !,
    exigir_consulta(Id),
    responder_paso(Id).
ruta(_, _, _) :- no_encontrado.

% ================================================================== historial

% POST /api/historial  {consulta, alias, consentimiento:true}
ruta_hist(post, [], Req) :- !,
    leer_json(Req, D),
    (   get_dict(consentimiento, D, true) -> true
    ;   throw(medilog_error(400, "Se necesita tu consentimiento para guardar la consulta (Ley 1581 de 2012)"))
    ),
    (   get_dict(consulta, D, C0) -> a_atomo(C0, Sid) ; Sid = '' ),
    exigir_consulta(Sid),
    leer_alias(D, Alias),
    guardar_en_historial(Sid, Alias),
    reply_json_dict(_{ok:true, id:Sid, alias:Alias}).
% GET /api/historial?alias=...
ruta_hist(get, [], Req) :- !,
    http_parameters(Req, [alias(A0, [default('')])]),
    (   A0 == '' -> throw(medilog_error(400, "Indica el alias")) ; true ),
    normalizar_alias(A0, Alias),
    historial_de(Alias, L),
    reply_json_dict(L).
% GET /api/historial/{id}
ruta_hist(get, [Id], _) :- !,
    (   detalle_historial(Id, D) -> reply_json_dict(D)
    ;   throw(medilog_error(404, "No existe esa consulta en el historial"))
    ).
% DELETE /api/historial/{id}   (derecho de supresión)
ruta_hist(delete, [Id], _) :- !,
    borrar_de_historial(Id),
    reply_json_dict(_{ok:true}).
ruta_hist(_, _, _) :- no_encontrado.

leer_alias(D, Alias) :-
    (   get_dict(alias, D, A0), A0 \== null, A0 \== "" -> normalizar_alias(A0, Alias)
    ;   throw(medilog_error(400, "Indica un alias (no uses tu nombre real ni documentos)"))
    ).

normalizar_alias(A0, Alias) :-
    a_atomo(A0, A1), downcase_atom(A1, A2),
    normalize_space(atom(Alias), A2),
    atom_length(Alias, L),
    (   L >= 2, L =< 40 -> true
    ;   throw(medilog_error(400, "El alias debe tener entre 2 y 40 caracteres"))
    ).

% ============================================================ administración

% GET /api/admin/resumen
ruta_admin(get, [resumen], _) :- !,
    aggregate_all(count, enfermedad(_, _, _, _, _, _), NE),
    aggregate_all(count, sintoma(_, _, _, _), NS),
    aggregate_all(count, alarma(_, _, _, _), NA),
    aggregate_all(count, enfermedad_custom(_, _), NEC),
    aggregate_all(count, sintoma_custom(_, _), NSC),
    findall(_{sistema:Sis, enfermedades:N},
            ( sistemas(Ss), member(Sis, Ss),
              aggregate_all(count, enfermedad(_, _, _, Sis, _, _), N) ), PorSis),
    sistemas(Sistemas), zonas(Zonas),
    reply_json_dict(_{enfermedades:NE, sintomas:NS, alarmas:NA,
                      enfermedades_custom:NEC, sintomas_custom:NSC,
                      por_sistema:PorSis, sistemas:Sistemas, zonas:Zonas}).
% GET /api/admin/enfermedades
ruta_admin(get, [enfermedades], _) :- !,
    findall(D, ( enfermedad(E, _, _, _, _, _), enfermedad_json(E, D) ), L),
    reply_json_dict(L).
% GET /api/admin/enfermedades/{id}
ruta_admin(get, [enfermedades, Id], _) :- !,
    (   enfermedad_json(Id, D) -> reply_json_dict(D)
    ;   throw(medilog_error(404, "No existe esa enfermedad"))
    ).
% POST /api/admin/enfermedades
ruta_admin(post, [enfermedades], Req) :- !,
    leer_json(Req, D),
    agregar_enfermedad(D),
    get_dict(id, D, Id0), a_atomo(Id0, Id1), downcase_atom(Id1, Id),
    enfermedad_json(Id, R),
    reply_json_dict(R, [status(201)]).
% DELETE /api/admin/enfermedades/{id}
ruta_admin(delete, [enfermedades, Id], _) :- !,
    borrar_enfermedad(Id),
    reply_json_dict(_{ok:true}).
% GET /api/admin/sintomas
ruta_admin(get, [sintomas], _) :- !,
    findall(_{id:S, etiqueta:L, pregunta:P, zona:Z, custom:C, usos:N},
            ( sintoma(S, L, P, Z),
              ( es_custom_sintoma(S) -> C = true ; C = false ),
              aggregate_all(count, sintoma_de(_, S, _, _), N) ), L0),
    reply_json_dict(L0).
% POST /api/admin/sintomas
ruta_admin(post, [sintomas], Req) :- !,
    leer_json(Req, D),
    agregar_sintoma(D),
    reply_json_dict(_{ok:true}, [status(201)]).
% DELETE /api/admin/sintomas/{id}
ruta_admin(delete, [sintomas, Id], _) :- !,
    borrar_sintoma(Id),
    reply_json_dict(_{ok:true}).
ruta_admin(_, _, _) :- no_encontrado.

enfermedad_json(E, _{ id:E, cie10:Cie, nombre:N, sistema:Sis, gravedad:G,
                      prevalencia:P, custom:C, sintomas:Ss, contexto:Ctx,
                      examenes:Ex, especialista:Esp, recomendaciones:Rec,
                      fuentes:Fs }) :-
    enfermedad(E, Cie, N, Sis, G, P),
    ( es_custom_enfermedad(E) -> C = true ; C = false ),
    findall(_{id:S, etiqueta:L, mb:MB, md:MD},
            ( sintoma_de(E, S, MB, MD), sintoma(S, L, _, _) ), Ss),
    findall(_{condicion:CT, efecto:ET},
            ( contexto(E, Cond, Ef), format(string(CT), "~w", [Cond]),
              format(string(ET), "~w", [Ef]) ), Ctx),
    findall(X, examen(E, X), Ex),
    ( especialista(E, Esp) -> true ; Esp = "" ),
    findall(R, recomendacion(E, R), Rec),
    findall(F, fuente(E, F), Fs).

api_sintomas(_) :-
    catch(with_mutex(medilog, listar_sintomas), E, responder_error(E)).

listar_sintomas :-
    findall(_{id:S, etiqueta:L, zona:Z}, sintoma(S, L, _, Z), Ls),
    reply_json_dict(Ls).

% ------------------------------------------------------------ utilidades

/*  Respuesta libre (voz o texto) a una pregunta: sí, no o no sé.
    Devuelve el valor reconocido y los síntomas que se mencionaron.
*/
interpretar(Texto, _{valor:V, sintomas:Ss}) :-
    normalizar(Texto, N),
    (   valor_en(N, V0) -> V = V0 ; V = null ),
    texto_a_sintomas(Texto, Ss).

valor_en(N, nose) :- member(F, [" no se ", " no estoy segur", " tal vez ", " quizas ", " no recuerdo "]),
                     sub_string(N, _, _, _, F), !.
valor_en(N, si)   :- member(F, [" si ", " claro ", " correcto "]),
                     sub_string(N, 0, _, _, F), !.
valor_en(N, no)   :- member(F, [" no ", " nunca ", " negativo ", " para nada ", " tampoco "]),
                     sub_string(N, _, _, _, F), !.
valor_en(N, si)   :- member(F, [" si ", " claro ", " correcto ", " afirmativo ", " un poco ",
                                " mucho ", " bastante ", " tengo ", " me duele ", " exacto "]),
                     sub_string(N, _, _, _, F), !.

no_encontrado :-
    reply_json_dict(_{error:"Ruta no encontrada"}, [status(404)]).

responder_paso(Id) :-
    paso(Id, P),
    reply_json_dict(P).

exigir_consulta(Id) :-
    (   existe_consulta(Id) -> true
    ;   throw(medilog_error(404, "La consulta no existe o expiró"))
    ).

leer_json(Req, D) :-
    catch(http_read_json_dict(Req, D), _, D = _{}).

leer_respuesta(Req, S, V) :-
    leer_json(Req, D),
    (   get_dict(sintoma, D, S0), get_dict(valor, D, V0),
        a_atomo(S0, S), a_atomo(V0, V),
        memberchk(V, [si, no, nose]), sintoma(S, _, _, _)
    ->  true
    ;   throw(medilog_error(400, "Se espera {sintoma, valor: si|no|nose} con un síntoma válido"))
    ).

a_atomo(X, A) :- atom(X), !, A = X.
a_atomo(X, A) :- string(X), !, atom_string(A, X).
a_atomo(X, A) :- format(atom(A), "~w", [X]).

responder_error(medilog_error(Codigo, Msg)) :- !,
    reply_json_dict(_{error:Msg}, [status(Codigo)]).
responder_error(E) :-
    E = http_reply(_), !, throw(E).
responder_error(E) :-
    E = http_reply(_, _), !, throw(E).
responder_error(E) :-
    print_message(error, E),
    format(string(Msg), "~w", [E]),
    reply_json_dict(_{error:Msg}, [status(500)]).
