@echo off
REM Complete startup script for resolve-concerns with BLIP integration
REM Starts both BLIP service and Node.js backend

echo.
echo ======================================
echo 🚀 Resolve-Concerns Full Stack Startup
echo ======================================
echo.

REM Check if we're in the right directory
if not exist "backend\package.json" (
    echo ❌ Error: Run this script from the project root directory
    echo Usage: start_all.bat
    pause
    exit /b 1
)

echo 📍 Project root detected
echo.

REM Step 1: Start BLIP Service
echo 🔷 Step 1: Starting BLIP Image Captioning Service...
cd backend

REM Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://www.python.org/
    pause
    exit /b 1
)

echo 📦 Installing Python dependencies...
pip install -q -r requirements.txt

echo 🔧 Starting BLIP service on port 5001...
start /B python blip_service.py

REM Wait for BLIP to start
timeout /t 6 /nobreak

REM Try to verify BLIP is running (requires curl)
where curl >nul 2>&1
if %errorlevel% == 0 (
    curl -s http://localhost:5001/health >nul 2>&1
    if %errorlevel% == 0 (
        echo ✅ BLIP service running on port 5001
    ) else (
        echo ⚠️  Could not verify BLIP service
    )
) else (
    echo ℹ️  Curl not found, skipping BLIP health check
)

echo.

REM Step 2: Start Node.js Backend
echo 🟢 Step 2: Starting Node.js Backend...

echo 📦 Installing Node dependencies...
call npm install -q

echo 🔧 Starting Node.js server on port 5000...
start "Node.js Backend" npm start

REM Wait for Node to start
timeout /t 4 /nobreak

echo.
echo ======================================
echo ✅ All services started successfully!
echo ======================================
echo.

echo 📍 Service URLs:
echo    🐍 BLIP Service: http://localhost:5001
echo    🟢 Backend API:  http://localhost:5000
echo.
echo 🎨 Frontend:
echo    In another terminal, run: cd frontend && npm run dev
echo    Frontend will be available at: http://localhost:5173
echo.
echo 📸 Auto-image descriptions enabled!
echo    Images uploaded will automatically get 4-5 line descriptions
echo.
echo ⏹️  Close the Node.js window to stop services
echo.

pause
