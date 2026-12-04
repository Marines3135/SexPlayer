@echo off
setlocal
dotnet publish "%~dp0desktop\SexPlayer.Desktop.csproj" -c Release -r win-x64 --self-contained true -o "%~dp0dist"
if errorlevel 1 (
  exit /b 1
)
echo.
echo SexPlayer is ready in the dist folder.
