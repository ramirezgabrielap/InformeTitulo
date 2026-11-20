@echo off
rem Inicia CENCOmpliance en http://127.0.0.1:3000 y abre el navegador.
rem Para detener el servidor, cerrar esta ventana o presionar Ctrl+C.
title CENCOmpliance
cd /d "%~dp0"

rem Abre el navegador cuando el servidor ya responde (espera hasta 3 minutos).
start "" /b powershell -NoProfile -Command "for($i=0;$i -lt 180;$i++){try{Invoke-WebRequest http://127.0.0.1:3000 -UseBasicParsing -TimeoutSec 1 | Out-Null; Start-Process 'http://127.0.0.1:3000'; break}catch{Start-Sleep 1}}"

call npm start
pause
