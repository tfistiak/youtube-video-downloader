# YouTube Video Downloader

A modern web application that allows you to download YouTube videos in various quality options, including video and audio-only downloads.

## Features

- 🎥 Download YouTube videos in multiple qualities (360p, 720p, 1080p, etc.)
- 🎵 Extract and download audio only (MP3 format)
- 📊 View video information including title, duration, views, and thumbnail
- 🎨 Clean, modern dark UI
- ⚡ Fast and responsive

## Prerequisites

- **Node.js** (v16 or higher)
- **yt-dlp** - YouTube downloader backend

### Installing yt-dlp

**macOS:**
```bash
brew install yt-dlp
```

**Linux:**
```bash
sudo curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
sudo chmod a+rx /usr/local/bin/yt-dlp
```

**Windows:**
```bash
winget install yt-dlp
```

## Installation

1. Clone or navigate to the project directory

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

## Running the Application

### Option 1: Using the startup script (Recommended)

```bash
chmod +x start.sh
./start.sh
```

### Option 2: Manual startup

Terminal 1 (Backend):
```bash
cd backend
npm start
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

## Usage

1. Open your browser and navigate to `http://localhost:5173`
2. Paste a YouTube video URL in the input field
3. Click "Fetch Video" to load video information
4. Choose your preferred quality from the available options
5. Click on a quality button to download the video
6. The file will automatically download to your computer

## Download Options

### Video Downloads
- Multiple quality options from 360p to 4K (depending on video availability)
- Shows FPS rate and approximate file size for each option
- Videos are downloaded as MP4 format

### Audio Downloads
- Audio-only extraction in MP3 format
- Best quality audio available
- Perfect for music and podcasts

## Project Structure

```
youtube-video-downloader/
├── backend/
│   ├── server.js          # Express.js server with yt-dlp integration
│   ├── package.json       # Backend dependencies
│   └── downloads/         # Temporary download folder (auto-created)
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # Main application component
│   │   ├── App.css        # Application styles
│   │   └── main.jsx       # Entry point
│   ├── package.json       # Frontend dependencies
│   └── index.html         # HTML template
├── start.sh               # Startup script
└── README.md              # This file
```

## Technologies Used

- **Backend:**
  - Node.js & Express.js
  - yt-dlp (YouTube video processing)
  - CORS support

- **Frontend:**
  - React 18
  - Vite (build tool)
  - Axios (HTTP client)
  - Modern CSS with custom properties

## API Endpoints

### POST `/api/video-info`
Fetches video information and available formats

**Request Body:**
```json
{
  "url": "https://www.youtube.com/watch?v=..."
}
```

**Response:**
```json
{
  "title": "Video Title",
  "thumbnail": "https://...",
  "duration": 123,
  "uploader": "Channel Name",
  "view_count": 1000000,
  "videoQualities": [...],
  "audioFormat": {...}
}
```

### POST `/api/download`
Downloads video or audio

**Request Body:**
```json
{
  "url": "https://www.youtube.com/watch?v=...",
  "formatId": "137",
  "type": "video"
}
```

## Troubleshooting

**Backend won't start:**
- Make sure `yt-dlp` is installed: `yt-dlp --version`
- Check if port 3001 is available

**Frontend won't start:**
- Make sure dependencies are installed: `npm install`
- Check if port 5173 is available

**Download fails:**
- Ensure the YouTube URL is valid
- Some videos may have restrictions
- Check your internet connection

## Legal Notice

This tool is for personal use only. Please respect copyright laws and YouTube's Terms of Service. Only download content you have permission to use.

## License

MIT
