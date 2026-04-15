#!/bin/bash

echo "🚀 Starting YouTube Video Downloader..."
echo ""

# Start backend
echo "📦 Starting backend server on port 3001..."
cd "$(dirname "$0")/backend"
npm start &
BACKEND_PID=$!

# Wait for backend to start
sleep 2

# Start frontend
echo "🎨 Starting frontend server..."
cd "$(dirname "$0")/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Servers started!"
echo "   Backend PID: $BACKEND_PID"
echo "   Frontend PID: $FRONTEND_PID"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for processes
wait
