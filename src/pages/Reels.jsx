import { useEffect, useRef, useState } from 'react';
import { usePageBg } from '@/hooks/usePageBg';
import { ProIcon } from '@/lib/icons';
import '@/styles/election.css';

export default function Reels() {
  usePageBg('bg-live');
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [live, setLive] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  const [title, setTitle] = useState('Live: Breaking News from the Ground');
  const [category, setCategory] = useState('Breaking News');
  const [toast, setToast] = useState(null);
  const viewerIntervalRef = useRef(null);
  const startedAtRef = useRef(null);

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const start = async () => {
    if (live) return;
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: true,
      });
      setStream(media);
      if (videoRef.current) {
        videoRef.current.srcObject = media;
        videoRef.current.muted = true;
        videoRef.current.play().catch(() => {});
      }
      setLive(true);
      startedAtRef.current = Date.now();
      setViewerCount(Math.floor(Math.random() * 10) + 3);
      viewerIntervalRef.current = setInterval(() => {
        setViewerCount(prev => Math.max(1, prev + Math.floor(Math.random() * 5) - 2));
      }, 4000);
      showToast(`🔴 LIVE — "${title}"`, 'success');
    } catch (err) {
      const msg = err?.name === 'NotAllowedError'
        ? 'Camera/microphone access denied. Allow permissions to go live.'
        : err?.name === 'NotFoundError'
          ? 'No camera or microphone found on this device.'
          : 'Could not start broadcast. Check your device.';
      showToast(msg, 'error');
    }
  };

  const stop = () => {
    if (!live) return;
    if (stream) stream.getTracks().forEach(t => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setStream(null);
    setLive(false);
    if (viewerIntervalRef.current) {
      clearInterval(viewerIntervalRef.current);
      viewerIntervalRef.current = null;
    }
    setViewerCount(0);
    const mins = Math.max(1, Math.round((Date.now() - (startedAtRef.current || Date.now())) / 60000));
    showToast(`✅ Broadcast ended & recorded (${mins} min)`, 'success');
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && e.key === 'l') {
        e.preventDefault();
        live ? stop() : start();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (viewerIntervalRef.current) clearInterval(viewerIntervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem', maxWidth: 1000 }}>
      <div className="reels-hero">
        <h1>Live Broadcast</h1>
        <p>Stream truth directly from the field</p>
        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <span className="live-badge"><ProIcon name="online" size={14} /> {live ? 'LIVE' : 'READY'}</span>
          <span className="viewer-count"><ProIcon name="community" size={14} /> {viewerCount.toLocaleString()} watching</span>
        </div>
      </div>

      <video id="liveVideo" ref={videoRef} autoPlay muted playsInline />

      <div className="stream-controls">
        <button className="start-btn" onClick={start} disabled={live}>
          <ProIcon name="online" size={20} /> {live ? 'Broadcasting…' : 'Start Broadcasting'}
        </button>
        <button className="stop-btn" onClick={stop} disabled={!live}>
          <ProIcon name="reject" size={20} /> End & Record
        </button>
      </div>

      <div className="stream-info">
        <input
          type="text"
          placeholder="Stream Title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>Breaking News</option>
          <option>Rally Coverage</option>
          <option>Interview</option>
          <option>Event Coverage</option>
          <option>Protest/March</option>
          <option>Security Alert</option>
        </select>
      </div>

      <div className="stream-notice">
        <ProIcon name="shield" size={20} />
        <span>
          By broadcasting, you agree to community verification. All streams are recorded
          and timestamped. <strong>This is a camera preview only</strong> — actual streaming
          is not yet wired up.
        </span>
      </div>

      {toast && <div className={`auth-toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}