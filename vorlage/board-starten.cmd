@echo off
node "%~dp0board\server.mjs" --oeffnen
if errorlevel 1 pause
