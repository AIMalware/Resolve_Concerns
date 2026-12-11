#!/bin/bash
# Complete startup script for resolve-concerns with BLIP integration
# Starts both BLIP service and Node.js backend

echo "======================================"
echo "🚀 Resolve-Concerns Full Stack Startup"
echo "======================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "backend/package.json" ]; then
    echo -e "${RED}❌ Error: Run this script from the project root directory${NC}"
    echo "Usage: bash start_all.sh"
    exit 1
fi

echo -e "${YELLOW}📍 Project root detected${NC}"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo -e "${YELLOW}🛑 Shutting down services...${NC}"
    if [ ! -z "$BLIP_PID" ]; then
        kill $BLIP_PID 2>/dev/null
        echo -e "${GREEN}✅ BLIP service stopped${NC}"
    fi
    if [ ! -z "$NODE_PID" ]; then
        kill $NODE_PID 2>/dev/null
        echo -e "${GREEN}✅ Node.js backend stopped${NC}"
    fi
    exit 0
}

trap cleanup SIGINT SIGTERM

# Step 1: Start BLIP Service
echo -e "${YELLOW}Step 1: Starting BLIP Image Captioning Service...${NC}"
cd backend

if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python3 is not installed${NC}"
    exit 1
fi

echo "📦 Installing Python dependencies..."
pip install -q -r requirements.txt

echo "🔧 Starting BLIP service on port 5001..."
python3 blip_service.py &
BLIP_PID=$!

# Wait for BLIP to start
sleep 6

# Check if BLIP is running
if curl -s http://localhost:5001/health > /dev/null; then
    echo -e "${GREEN}✅ BLIP service running (PID: $BLIP_PID)${NC}"
else
    echo -e "${RED}❌ BLIP service failed to start${NC}"
    kill $BLIP_PID 2>/dev/null
    exit 1
fi

echo ""

# Step 2: Start Node.js Backend
echo -e "${YELLOW}Step 2: Starting Node.js Backend...${NC}"

echo "📦 Installing Node dependencies..."
npm install -q 2>/dev/null || npm install

echo "🔧 Starting Node.js server on port 5000..."
npm start &
NODE_PID=$!

# Wait for Node to start
sleep 4

echo ""
echo -e "${GREEN}=====================================${NC}"
echo -e "${GREEN}✅ All services started successfully!${NC}"
echo -e "${GREEN}=====================================${NC}"
echo ""
echo "📍 Service URLs:"
echo "   🐍 BLIP Service: http://localhost:5001"
echo "   🟢 Backend API:  http://localhost:5000"
echo ""
echo "🎨 Frontend:"
echo "   In another terminal, run: cd frontend && npm run dev"
echo "   Frontend will be available at: http://localhost:5173"
echo ""
echo -e "${YELLOW}📸 Auto-image descriptions enabled!${NC}"
echo "   Images uploaded will automatically get 4-5 line descriptions"
echo ""
echo "⏹️  Press Ctrl+C to stop all services"
echo ""

# Keep script running
wait
