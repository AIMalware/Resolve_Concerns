#!/bin/bash
# Start BLIP Service
# This script starts the BLIP microservice before running the main application

echo "🚀 Starting BLIP Image Captioning Service..."

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 is not installed. Please install Python 3.8+"
    exit 1
fi

# Check if required packages are installed
echo "📦 Checking Python dependencies..."
pip install -r requirements.txt

# Start the BLIP service in the background
echo "🔧 Starting BLIP service on port 5001..."
python3 blip_service.py &
BLIP_PID=$!

# Wait for service to start
sleep 5

# Check if service is running
if curl -s http://localhost:5001/health > /dev/null; then
    echo "✅ BLIP service is running (PID: $BLIP_PID)"
    echo "📍 Health check: http://localhost:5001/health"
else
    echo "❌ BLIP service failed to start"
    kill $BLIP_PID 2>/dev/null
    exit 1
fi

# Store PID for later cleanup
echo $BLIP_PID > blip_service.pid

echo ""
echo "✅ BLIP service started successfully!"
echo "📸 Image descriptions will be generated automatically when images are uploaded"
echo ""
