:- encoding(utf8).
/*  Historial de consultas (RF12).

    Se guarda con library(persistency) en historial.db (ignorado por git),
    solo con consentimiento explícito del usuario (Ley 1581 de 2012).
    No se piden nombres ni documentos: el usuario elige un alias y puede
    borrar sus consultas cuando quiera (derecho de supresión).

      consulta_guardada(Id, Fecha, Alias, Resumen)
        Resumen: dict con paciente, respuestas, hipótesis y triage.
*/
:- module(historial, [abrir_historial/1, guardar_en_historial/2, historial_de/2,
                      detalle_historial/2, borrar_de_historial/1]).
:- use_module(library(persistency)).
%   Módulo propio: library(persistency) usa un .db por módulo. Los
%   predicados del motor (ranking/2, paciente/3...) se heredan de user.

:- persistent consulta_guardada(id:atom, fecha:float, alias:atom, resumen:any).

%   abrir_historial(+Archivo): se llama una vez al arrancar el servidor.
abrir_historial(Archivo) :-
    (   db_attached(Archivo) -> true ; db_attach(Archivo, []) ).

%   guardar_en_historial(+Sid, +Alias): guarda la foto actual de la consulta.
guardar_en_historial(Sid, Alias) :-
    resumen_consulta(Sid, Resumen),
    get_time(Fecha),
    with_mutex(historial,
               ( retractall_consulta_guardada(Sid, _, _, _),
                 assert_consulta_guardada(Sid, Fecha, Alias, Resumen) )).

resumen_consulta(Sid, _{ paciente:Pac, respuestas:Rs, hipotesis:HJ,
                         triage:Triage, alarma:Alarma }) :-
    findall(K-V, paciente(Sid, K, V), KVs),
    dict_pairs(Pac, _, KVs),
    findall(_{sintoma:S, etiqueta:L, valor:V},
            ( respuesta(Sid, S, V), sintoma(S, L, _, _) ), Rs),
    ranking(Sid, Top),
    hipotesis_json(Top, HJ),
    triage(Sid, Top, Triage),
    (   alarma_activa(Sid, AId, Msg, _)
    ->  Alarma = _{id:AId, mensaje:Msg}
    ;   Alarma = null
    ).

%   historial_de(+Alias, -Lista): consultas de un alias, la más reciente primero.
historial_de(Alias, Lista) :-
    findall(F-_{id:Id, fecha:F, alias:Alias, triage:T, principal:Nombre},
            ( consulta_guardada(Id, F, Alias, R),
              get_dict(triage, R, T),
              get_dict(hipotesis, R, Hs),
              ( Hs = [H|_] -> get_dict(nombre, H, Nombre) ; Nombre = null ) ),
            Pares),
    sort(1, @>=, Pares, Ord),
    pairs_values(Ord, Lista).

detalle_historial(Id, _{id:Id, fecha:F, alias:A, resumen:R}) :-
    consulta_guardada(Id, F, A, R).

borrar_de_historial(Id) :-
    with_mutex(historial, retractall_consulta_guardada(Id, _, _, _)).
