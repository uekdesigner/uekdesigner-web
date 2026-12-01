@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "MSG="
set /p "MSG=Git aciklamasi (bos birakirsan tarih yazilir): "
if "%MSG%"=="" set "MSG=Site guncellemesi %date% %time:~0,5%"
git add -A
git commit -m "%MSG%"
git push
echo.
pause
