:- encoding(utf8).
/*  Entrevista dinámica.

    Orden de prioridad de la siguiente pregunta:
      1. Tamizaje de alarma pendiente.
      2. Encadenamiento hacia atrás: si el líder supera 0.60, confirmar
         su síntoma de mayor peso aún no preguntado.
      3. Si el líder supera 0.80 sin ventaja suficiente, el síntoma que
         más separa a las 2 primeras (si no queda ninguno, se para).
      4. Síntoma que más separa a las 5 hipótesis principales:
           score(S) = Σ CF_d·|w(d,S) − w̄(S)| + 0.1·Σ CF_d·w(d,S)

    Parada: tras al menos 3 preguntas, líder > 0.80 y le saca 0.20 al
    segundo; o 20 preguntas; o no quedan síntomas por preguntar; o se
    activa una alarma. Antes de dar el resultado se revisan las alarmas
    a las que solo les falta un síntoma (pregunta_seguridad/2).
*/

max_preguntas(20).
min_preguntas(3).       % confirmar al líder antes de concluir
umbral_lider(0.80).
ventaja_lider(0.20).
umbral_hacia_atras(0.60).

siguiente_pregunta(Sid, Top, S) :-
    (   pregunta_tamizaje(Sid, S)
    ->  true
    ;   Top = [CF1-Lider|_], umbral_hacia_atras(U), CF1 > U,
        mejor_sintoma_lider(Sid, Lider, S)
    ->  true
    ;   Top = [CF1-_|_], umbral_lider(U), CF1 > U
    ->  % Líder seguro pero sin ventaja suficiente: solo vale la pena
        % separarlo del segundo. Si ya no hay nada que los separe, se para.
        primeros(2, Top, Top2),
        mejor_discriminante(Sid, Top2, S)
    ;   mejor_discriminante(Sid, Top, S)
    ).

mejor_sintoma_lider(Sid, Enf, S) :-
    findall(W-S0, ( sintoma_de(Enf, S0, W, _), \+ respondido(Sid, S0) ), L),
    L \== [],
    max_member(_-S, L).

mejor_discriminante(Sid, Top, S) :-
    findall(S0, ( member(_-E, Top), sintoma_de(E, S0, _, _), \+ respondido(Sid, S0) ), Cs0),
    sort(Cs0, Cs),
    Cs \== [],
    findall(Sc-S0, ( member(S0, Cs), score(Top, S0, Sc) ), Ps),
    max_member(_-S, Ps).

score(Top, S, Score) :-
    findall(CF-W, ( member(CF-E, Top), peso_si(E, S, W) ), Pares),
    pairs_values(Pares, Ws),
    sum_list(Ws, Suma),
    length(Ws, N),
    Media is Suma / N,
    foldl(aporte(Media), Pares, 0, Score).

peso_si(E, S, W) :- ( sintoma_de(E, S, W0, _) -> W = W0 ; W = 0 ).

aporte(Media, CF-W, A0, A) :- A is A0 + CF * abs(W - Media) + 0.1 * CF * W.

parar(Sid, _) :-
    num_preguntas(Sid, N), max_preguntas(Max), N >= Max, !.
parar(Sid, [C1-_|Resto]) :-
    num_preguntas(Sid, N), min_preguntas(Min), N >= Min,
    umbral_lider(U), C1 > U,
    ( Resto = [C2-_|_] -> true ; C2 = 0 ),
    ventaja_lider(V), C1 - C2 >= V.

/*  Verificación de seguridad antes del resultado: si a una alarma solo le
    falta un síntoma (aún no preguntado) y ya tiene al menos un síntoma
    presente, se pregunta ese síntoma antes de concluir. Así ninguna
    alarma "casi completa" queda sin revisar.
*/
pregunta_seguridad(Sid, S) :-
    num_preguntas(Sid, N), max_preguntas(Max), N < Max,
    alarma(_, Condiciones, _, _),
    partition([C]>>condicion_cumplida(Sid, C), Condiciones, Cumplidas, Faltan),
    Faltan = [S], S \= ctx(_),
    \+ respondido(Sid, S),
    member(C0, Cumplidas), C0 \= ctx(_),
    !.

/*  paso(+Sid, -Paso): el único objeto que devuelve la API.
      tipo: inicio | pregunta | resultado | emergencia
*/
paso(Sid, Paso) :-
    num_preguntas(Sid, N),
    ranking(Sid, Top),
    triage(Sid, Top, Triage),
    hipotesis_json(Top, HJ),
    (   alarma_activa(Sid, AId, Msg, _)
    ->  Tipo = emergencia, Preg = null,
        Alarma = _{id:AId, mensaje:Msg}, Avatar = emergencia
    ;   ( \+ respuesta(Sid, _, si) ; Top == [], N =:= 0 ),
        \+ pregunta_tamizaje(Sid, _)
    ->  Tipo = inicio, Preg = null, Alarma = null, Avatar = saludo
    ;   (   pregunta_tamizaje(Sid, S) -> true   % seguridad antes que parada
        ;   \+ parar(Sid, Top), siguiente_pregunta(Sid, Top, S) -> true
        ;   pregunta_seguridad(Sid, S)          % última revisión de alarmas
        )
    ->  Tipo = pregunta, Alarma = null, Avatar = hablando,
        fijar_pregunta_actual(Sid, S),
        sintoma(S, Etiqueta, Texto, _),
        Preg = _{sintoma:S, etiqueta:Etiqueta, texto:Texto}
    ;   Tipo = resultado, Preg = null, Alarma = null,
        ( nivel_valor(Triage, V), V >= 3 -> Avatar = preocupada ; Avatar = despedida )
    ),
    Paso = _{ tipo:Tipo, pregunta:Preg, hipotesis:HJ, triage:Triage,
              alarma:Alarma, estado_avatar:Avatar, num_pregunta:N }.

hipotesis_json(Top, HJ) :- maplist(hipotesis_dict, Top, HJ).

hipotesis_dict(CF-E, _{ id:E, nombre:Nombre, cie10:Cie, cf:CFr, gravedad:G,
                        sospecha:Sospecha, examenes:Ex, especialista:Esp,
                        recomendaciones:Rec }) :-
    enfermedad(E, Cie, Nombre, _, G, _),
    CFr is round(CF * 1000) / 1000.0,
    ( G == critica -> Sospecha = true ; Sospecha = false ),
    findall(X, examen(E, X), Ex),
    ( especialista(E, Esp) -> true ; Esp = 'Medicina general' ),
    findall(R, recomendacion(E, R), Rec).
