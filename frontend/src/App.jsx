import { useState } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:3001/api';

function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoInfo, setVideoInfo] = useState(null);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  const handleFetchVideo = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setVideoInfo(null);

    try {
      const response = await axios.post(`${API_URL}/video-info`, { url });
      setVideoInfo(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch video information');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (formatId, type, quality) => {
    setDownloading(true);
    setError('');

    try {
      const response = await axios.post(
        `${API_URL}/download`,
        { url, formatId, type, quality },
        { responseType: 'blob' }
      );

      // Create download link
      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      
      const extension = type === 'audio' ? 'mp3' : 'mp4';
      link.setAttribute('download', `${videoInfo.title}.${extension}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setError('Download failed. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'Unknown';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const formatViews = (views) => {
    if (!views) return '';
    if (views >= 1000000) return (views / 1000000).toFixed(1) + 'M views';
    if (views >= 1000) return (views / 1000).toFixed(1) + 'K views';
    return views + ' views';
  };

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <div className="logo">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
            </svg>
            <h1>YouTube Downloader</h1>
          </div>
          <p className="subtitle">Download videos and audio in your preferred quality</p>
        </div>
      </header>

      <main className="container">
        <form onSubmit={handleFetchVideo} className="search-form">
          <div className="input-group">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste YouTube video URL here..."
              className="url-input"
              required
            />
            <button type="submit" className="fetch-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Fetching...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                    <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                  </svg>
                  Fetch Video
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div className="error-message">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
            </svg>
            {error}
          </div>
        )}

        {videoInfo && (
          <div className="video-result">
            <div className="video-header">
              {videoInfo.thumbnail && (
                <img src={videoInfo.thumbnail} alt={videoInfo.title} className="thumbnail" />
              )}
              <div className="video-details">
                <h2 className="video-title">{videoInfo.title}</h2>
                <div className="video-meta">
                  {videoInfo.uploader && <span className="meta-item">👤 {videoInfo.uploader}</span>}
                  {videoInfo.duration && <span className="meta-item">⏱ {formatDuration(videoInfo.duration)}</span>}
                  {videoInfo.view_count && <span className="meta-item">👁 {formatViews(videoInfo.view_count)}</span>}
                </div>
              </div>
            </div>

            <div className="download-options">
              <div className="download-section">
                <h3 className="section-title">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                    <path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z"/>
                  </svg>
                  Video Downloads
                </h3>
                <div className="quality-grid">
                  {videoInfo.videoQualities.map((quality, index) => (
                    <button
                      key={index}
                      className="quality-btn"
                      onClick={() => handleDownload(quality.formatId, 'video', quality)}
                      disabled={downloading}
                    >
                      <div className="quality-label">{quality.resolution}</div>
                      {quality.fps && <div className="quality-fps">{quality.fps}fps</div>}
                      {quality.filesize && <div className="quality-size">{formatFileSize(quality.filesize)}</div>}
                    </button>
                  ))}
                </div>
              </div>

              {videoInfo.audioFormat && (
                <div className="download-section">
                  <h3 className="section-title">
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                      <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                    </svg>
                    Audio Only
                  </h3>
                  <button
                    className="quality-btn audio-btn"
                    onClick={() => handleDownload(videoInfo.audioFormat.formatId, 'audio', videoInfo.audioFormat)}
                    disabled={downloading}
                  >
                    <div className="quality-label">MP3 Audio</div>
                    {videoInfo.audioFormat.abr && <div className="quality-fps">{Math.round(videoInfo.audioFormat.abr)}kbps</div>}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {downloading && (
          <div className="downloading-overlay">
            <div className="spinner-large"></div>
            <p>Preparing your download...</p>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>For personal use only. Respect copyright laws.</p>
      </footer>
    </div>
  );
}

export default App;
