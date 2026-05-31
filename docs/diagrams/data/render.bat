@echo off
cd /d "%~dp0"
echo Export SVG (vectoriel, recommande pour rapport)...
java -jar plantuml.jar -tsvg -charset UTF-8 mcd\*.puml mld\*.puml classes\*.puml
echo.
echo Export PNG (apercu rapide)...
java -jar plantuml.jar -tpng -charset UTF-8 mcd\*.puml mld\*.puml classes\*.puml
echo Termine — voir sous-dossiers mcd, mld, classes
pause
