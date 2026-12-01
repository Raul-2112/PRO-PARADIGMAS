@echo off
REM Inicia MediLog y abre el navegador. Uso: iniciar.bat [puerto]
cd /d "%~dp0"
set PUERTO=%1
if "%PUERTO%"=="" set PUERTO=8080
set SWIPL=swipl
where swipl >nul 2>nul || set SWIPL="C:\Program Files\swipl\bin\swipl.exe"
echo Iniciando MediLog en http://localhost:%PUERTO% (cierra esta ventana para detenerlo)
start "" http://localhost:%PUERTO%
%SWIPL% backend\server.pl %PUERTO%
pause
