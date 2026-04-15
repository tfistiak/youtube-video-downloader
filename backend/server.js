const express = require('express');
const cors = require('cors');
const { execSync, exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Create downloads directory
const DOWNLOAD_DIR = path.join(__dirname, 'downloads');
if (!fs.existsSync(DOWNLOAD_DIR)) {
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
}

// Get video information
app.post('/api/video-info', async (req, res) => {
    const { url } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    try {
        console.log('Fetching video info for:', url);
        
        // Get video info using yt-dlp
        const infoJson = execSync(`yt-dlp --dump-json --no-download "${url}"`, {
            maxBuffer: 1024 * 1024 * 10,
            timeout: 30000
        }).toString();

        const videoInfo = JSON.parse(infoJson);
        console.log('Successfully fetched video info for:', videoInfo.title);

        // Extract format information
        const formats = videoInfo.formats
            .filter(f => f.vcodec !== 'none' || f.acodec !== 'none')
            .map(f => ({
                formatId: f.format_id,
                ext: f.ext,
                resolution: f.resolution || 'audio only',
                width: f.width,
                height: f.height,
                vcodec: f.vcodec,
                acodec: f.acodec,
                filesize: f.filesize,
                filesize_approx: f.filesize_approx,
                format_note: f.format_note,
                fps: f.fps,
                tbr: f.tbr,
                abr: f.abr,
                vbr: f.vbr,
                hasVideo: f.vcodec !== 'none' && f.vcodec !== undefined,
                hasAudio: f.acodec !== 'none' && f.acodec !== undefined
            }))
            .sort((a, b) => {
                // Sort by resolution/quality descending
                const aHeight = a.height || 0;
                const bHeight = b.height || 0;
                return bHeight - aHeight;
            });

        // Group formats by type
        const videoFormats = formats.filter(f => f.hasVideo && f.height);
        const audioFormats = formats.filter(f => f.hasAudio && !f.hasVideo);

        // Get unique video qualities
        const videoQualities = [];
        const seenHeights = new Set();
        
        videoFormats.forEach(f => {
            if (!seenHeights.has(f.height)) {
                seenHeights.add(f.height);
                const bestFormatForQuality = videoFormats
                    .filter(vf => vf.height === f.height)
                    .sort((a, b) => (b.tbr || 0) - (a.tbr || 0))[0];
                
                videoQualities.push({
                    formatId: bestFormatForQuality.formatId,
                    ext: bestFormatForQuality.ext,
                    resolution: bestFormatForQuality.resolution,
                    height: bestFormatForQuality.height,
                    fps: bestFormatForQuality.fps,
                    tbr: bestFormatForQuality.tbr,
                    filesize: bestFormatForQuality.filesize || bestFormatForQuality.filesize_approx,
                    format_note: bestFormatForQuality.format_note
                });
            }
        });

        // Get best audio format
        const bestAudio = audioFormats
            .filter(f => f.abr)
            .sort((a, b) => (b.abr || 0) - (a.abr || 0))[0];

        res.json({
            title: videoInfo.title,
            thumbnail: videoInfo.thumbnail,
            duration: videoInfo.duration,
            uploader: videoInfo.uploader,
            view_count: videoInfo.view_count,
            description: videoInfo.description,
            videoQualities,
            audioFormat: bestAudio ? {
                formatId: bestAudio.formatId,
                ext: bestAudio.ext,
                abr: bestAudio.abr
            } : null,
            // Best combined format (video + audio in one)
            bestCombinedFormat: formats
                .filter(f => f.hasVideo && f.hasAudio && f.height)
                .sort((a, b) => (b.height || 0) - (a.height || 0))[0]
        });
    } catch (error) {
        console.error('Error fetching video info:', error.message);
        res.status(500).json({ 
            error: 'Failed to fetch video information. Make sure the URL is valid.' 
        });
    }
});

// Download video
app.post('/api/download', async (req, res) => {
    const { url, formatId, type, quality } = req.body;

    if (!url || !formatId) {
        return res.status(400).json({ error: 'URL and format are required' });
    }

    try {
        const timestamp = Date.now();
        let outputFile;
        let command;

        if (type === 'video') {
            outputFile = path.join(DOWNLOAD_DIR, `video_${timestamp}.mp4`);
            // Download video with best audio merged
            command = `yt-dlp -f "${formatId}+bestaudio" --merge-output-format mp4 -o "${outputFile}" "${url}"`;
        } else {
            outputFile = path.join(DOWNLOAD_DIR, `audio_${timestamp}.mp3`);
            // Download audio only
            command = `yt-dlp -f "${formatId}" -x --audio-format mp3 -o "${outputFile}" "${url}"`;
        }

        console.log('Executing:', command);

        exec(command, { maxBuffer: 1024 * 1024 * 500 }, (error, stdout, stderr) => {
            if (error) {
                console.error('Download error:', error.message);
                return res.status(500).json({ error: 'Download failed' });
            }

            // Check if file exists
            if (!fs.existsSync(outputFile)) {
                // Try to find the actual file (yt-dlp might have added extensions)
                const files = fs.readdirSync(DOWNLOAD_DIR);
                const matchingFile = files.find(f => f.startsWith(type === 'video' ? 'video_' : 'audio_') && f.includes(timestamp.toString()));
                
                if (matchingFile) {
                    outputFile = path.join(DOWNLOAD_DIR, matchingFile);
                } else {
                    return res.status(500).json({ error: 'Download file not found' });
                }
            }

            // Send file to client
            const fileName = path.basename(outputFile);
            res.download(outputFile, fileName, (err) => {
                if (err) {
                    console.error('File send error:', err);
                }
                // Clean up file after sending
                setTimeout(() => {
                    fs.unlink(outputFile, (unlinkErr) => {
                        if (unlinkErr) console.error('Cleanup error:', unlinkErr);
                    });
                }, 1000);
            });
        });
    } catch (error) {
        console.error('Download error:', error.message);
        res.status(500).json({ error: 'Download failed' });
    }
});

// Clean up old downloads
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Backend API ready to accept requests`);
});
