@echo off
REM Start BLIP Service (Windows)
REM This script starts the BLIP microservice before running the main application

echo 🚀 Starting BLIP Image Captioning Service...

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed or not in PATH. Please install Python 3.8+
    exit /b 1
)

REM Check if required packages are installed
echo 📦 Installing Python dependencies...
pip install -r requirements.txt

REM Start the BLIP service in the background
echo 🔧 Starting BLIP service on port 5001...
start /B python blip_service.py

REM Wait for service to start
timeout /t 5 /nobreak

REM Check if service is running (using curl if available)
curl -s http://localhost:5001/health >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Could not verify BLIP service. Make sure port 5001 is available.
) else (
    echo ✅ BLIP service is running
    echo 📍 Health check: http://localhost:5001/health
)

echo.
echo ✅ BLIP service startup script completed!
echo 📸 Image descriptions will be generated automatically when images are uploaded
echo.
