@echo off
echo [Sketchify AI] Installing dependencies (lightweight, no model downloads)...
pip install fastapi uvicorn[standard] Pillow numpy python-multipart --quiet
echo.
echo [Sketchify AI] Starting service on http://localhost:8001 ...
echo [Sketchify AI] Service starts instantly - no model loading required.
echo.
python main.py
