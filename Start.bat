@echo off
echo ==================================================
echo   SISTEMA DA IGREJA SEMENTES DA FÉ
echo ==================================================
echo Iniciando o servidor...
cd /d "%~dp0"
call npm run dev
pause
