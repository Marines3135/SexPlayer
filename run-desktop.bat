@echo off
setlocal
dotnet run --project "%~dp0desktop\SexPlayer.Desktop.csproj"
if errorlevel 1 pause
