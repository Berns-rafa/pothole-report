@echo off
setlocal
cd /d "%~dp0"
echo Instalando as dependencias do Falaa Buraco...
npm install
if errorlevel 1 (
  echo.
  echo A instalacao falhou. Confira sua internet e tente novamente com npm install.
  pause
  exit /b 1
)
echo.
echo Conferindo as versoes compativeis com o Expo SDK...
npx expo install --check
if errorlevel 1 (
  echo.
  echo O Expo encontrou dependencias para ajustar. Execute: npx expo install --fix
  pause
  exit /b 1
)
echo.
echo Dependencias instaladas. Para iniciar, execute: npx expo start --web
pause
