@echo off
echo ===================================================
echo   Starting Sketchify Full Stack Environment
echo ===================================================
echo.

echo [1/3] Starting Laravel Backend on Port 8000...
start "Sketchify Backend" cmd /k "cd backend && php artisan serve"

echo [2/3] Starting React Frontend on Port 5173...
start "Sketchify Frontend" cmd /k "cd frontend && npm run dev"

echo [3/3] Starting Gemini AI Service on Port 8001...
start "Sketchify AI Service" cmd /k "cd ai_service && call start.bat"

echo.
echo All services have been launched in separate windows!
echo - Frontend: http://localhost:5173
echo - Backend:  http://localhost:8000
echo - AI API:   http://localhost:8001
echo.
echo Optional — auto-start scheduled live sessions:
echo   cd backend ^&^& php artisan schedule:work
echo.
pause
