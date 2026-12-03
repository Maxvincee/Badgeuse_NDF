@echo off
title Badgeuse Nuit de l'Info - NE PAS FERMER
cd /d "%~dp0"
start "" http://localhost:3000
node server.js
pause
