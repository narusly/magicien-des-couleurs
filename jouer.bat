@echo off
rem Lance « Le Magicien des Couleurs » dans une fenetre Edge dediee.
rem Le profil dedie autorise le son des le demarrage (une manette seule ne debloque pas le son d'un navigateur).
cd /d "%~dp0"
set "DOSSIER=%~dp0"
set "DOSSIER=%DOSSIER:\=/%"
set "URL=file:///%DOSSIER%index.html"
set "PROFIL=%LOCALAPPDATA%\MagicienDesCouleurs\edge"
reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" >nul 2>&1
if errorlevel 1 reg query "HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" >nul 2>&1
if errorlevel 1 (
  start "" "%~dp0index.html"
) else (
  start "" msedge --app="%URL%" --user-data-dir="%PROFIL%" --autoplay-policy=no-user-gesture-required --no-first-run --no-default-browser-check --start-maximized --allow-file-access-from-files
)
