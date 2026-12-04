@echo off
setlocal

call "%~dp0publish-windows.bat"
if errorlevel 1 exit /b 1

set "ISCC="
for /f "delims=" %%i in ('where ISCC.exe 2^>nul') do if not defined ISCC set "ISCC=%%i"
if not defined ISCC if exist "%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe" set "ISCC=%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe"
if not defined ISCC if exist "%ProgramFiles%\Inno Setup 6\ISCC.exe" set "ISCC=%ProgramFiles%\Inno Setup 6\ISCC.exe"
if not defined ISCC if exist "%LOCALAPPDATA%\Programs\Inno Setup 6\ISCC.exe" set "ISCC=%LOCALAPPDATA%\Programs\Inno Setup 6\ISCC.exe"

if not defined ISCC (
  echo Inno Setup 6 is required to build the installer.
  exit /b 1
)

"%ISCC%" "%~dp0installer\SexPlayer.iss"
if errorlevel 1 exit /b 1

echo.
echo Installer created: "%~dp0SexPlayer-Setup-win-x64.exe"
