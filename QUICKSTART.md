# Quick Start Guide

## Your YouTube Downloader is Ready! 🎉

Both servers are currently running:
- ✅ **Backend**: http://localhost:3001
- ✅ **Frontend**: http://localhost:5173

## How to Use

1. **Open your browser** and go to: http://localhost:5173
2. **Paste a YouTube URL** (e.g., https://www.youtube.com/watch?v=dQw4w9WgXcQ)
3. **Click "Fetch Video"** to load video information
4. **Choose quality** from the available options
5. **Click to download** - the file will download automatically

## Starting the Servers (Next Time)

Run the startup script:
```bash
./start.sh
```

Or start manually in two separate terminals:

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## Features

- 📹 Download videos in multiple qualities (360p, 480p, 720p, 1080p, etc.)
- 🎵 Download audio-only as MP3
- 📊 View video info (title, duration, views, thumbnail)
- 🎨 Modern dark UI
- ⚡ Fast downloads

## Troubleshooting

If servers don't start:
1. Make sure all dependencies are installed: `npm install` in both backend and frontend folders
2. Check if ports 3001 and 5173 are available
3. Make sure yt-dlp is installed: `brew install yt-dlp`

Enjoy your downloader! 🚀
