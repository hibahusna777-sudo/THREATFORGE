@echo off
setlocal
cd /d "%~dp0"

if not exist "%~dp0.venv\Scripts\python.exe" (
    echo THREATFORGE Python environment was not found.
    echo Open this project folder in PowerShell and run: python -m pip install -r requirements.txt
    pause
    exit /b 1
)

"%~dp0.venv\Scripts\python.exe" "%~dp0app.py"
if errorlevel 1 (
    echo.
    echo THREATFORGE closed with an error. Take a photo of this message and send it for help.
    pause
)

endlocal
