:- encoding(utf8).
%   Carga la base de conocimiento, el motor y la persistencia (sin servidor
%   HTTP). Lo usan server.pl, las pruebas y casos/validar.pl.
%   Los archivos .db solo se abren desde server.pl.

:- ensure_loaded('kb/kb').
:- ensure_loaded('motor/sesion').
:- ensure_loaded('motor/certeza').
:- ensure_loaded('motor/alarmas').
:- ensure_loaded('motor/triage').
:- ensure_loaded('motor/entrevista').
:- ensure_loaded('motor/explicacion').
:- ensure_loaded('motor/texto').
:- ensure_loaded('persist/historial').
:- ensure_loaded('persist/kb_custom').
