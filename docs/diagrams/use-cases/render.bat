@echo off
cd /d "%~dp0"
java -jar plantuml.jar -tpng -charset UTF-8 *.puml
echo Diagrammes PNG generes dans %cd%
pause
