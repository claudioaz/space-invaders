@echo off
rem Abre o Space Invaders: sobe o servidor e abre o navegador.
rem Para parar o servidor, feche esta janela.

cd /d "%~dp0"
title Space Invaders - servidor

where py >nul 2>nul
if %errorlevel%==0 (
    py servidor.py
    goto fim
)

where python >nul 2>nul
if %errorlevel%==0 (
    python servidor.py
    goto fim
)

echo.
echo Python nao foi encontrado neste computador.
echo Instale em https://www.python.org/downloads/
echo e marque a opcao "Add Python to PATH" durante a instalacao.

:fim
echo.
pause
