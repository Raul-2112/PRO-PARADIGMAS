:- encoding(utf8).
/*  Señales de alarma y tamizaje.
    Una condición es un síntoma respondido "si" o ctx(C), una condición
    del contexto del paciente (ver cumple/2 en certeza.pl).
*/

condicion_cumplida(Sid, ctx(C)) :- !, cumple(Sid, C).
condicion_cumplida(Sid, S)      :- respuesta(Sid, S, si).

%   Una alarma está activa si se cumplen todas sus condiciones.
alarma_activa(Sid, Id, Mensaje, Nivel) :-
    alarma(Id, Condiciones, Mensaje, Nivel),
    forall(member(C, Condiciones), condicion_cumplida(Sid, C)),
    !.

%   Pregunta de tamizaje pendiente: sus disparadores se cumplen y el
%   síntoma de alarma aún no se ha preguntado.
pregunta_tamizaje(Sid, S) :-
    tamizaje(S, Disparadores),
    \+ respondido(Sid, S),
    forall(member(D, Disparadores), condicion_cumplida(Sid, D)),
    !.

es_tamizaje(S) :- tamizaje(S, _), !.
