import React, { useEffect, useRef, useState } from 'react';
import { Camera, VideoOff, Mic, MicOff } from 'lucide-react';

export default function LiveCameraPreview({ format }) {
  const video = useRef(null), stream = useRef(null), active = useRef(true);
  const [running, setRunning] = useState(false), [muted, setMuted] = useState(false);
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const stop = () => {
    stream.current?.getTracks().forEach(track => track.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
    setRunning(false); setMuted(false);
  };
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; stream.current?.getTracks().forEach(t => t.stop()); stream.current = null; };
  }, []);
  async function start() {
    setBusy(true); setError('');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera preview needs HTTPS and a supported browser.');
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: true });
      if (!active.current) { media.getTracks().forEach(t => t.stop()); return; }
      stream.current = media;
      video.current.srcObject = media;
      setRunning(true);
    } catch (e) { if (active.current) setError(e?.name === 'NotAllowedError' ? 'Camera or microphone access was denied. Allow access in your browser and try again.' : 'Camera or microphone unavailable. Check your device and browser permissions.'); }
    finally { if (active.current) setBusy(false); }
  }
  function toggleMic() {
    const next = !muted;
    stream.current?.getAudioTracks().forEach(t => { t.enabled = !next; });
    setMuted(next);
  }
  return <section className="rounded-2xl border border-white/10 bg-black/30 p-4">
    <div className="mb-3 flex items-center justify-between gap-2"><h2 className="font-bold">Camera preview</h2><span className="rounded-full bg-white/10 px-2.5 py-1 text-xs">LOCAL ONLY</span></div>
    <div className={`relative mx-auto grid w-full place-items-center overflow-hidden rounded-xl bg-black ${format === 'portrait' ? 'aspect-[9/16] max-w-[230px]' : 'aspect-video'}`}>
      <video ref={video} autoPlay playsInline muted aria-label="Local camera preview" className={`absolute inset-0 h-full w-full object-cover ${running ? '' : 'invisible'}`} />
      {!running && <div className="px-4 text-center text-white/60"><Camera className="mx-auto mb-2 h-9 w-9" /><p className="text-sm">Rehearse before going live</p></div>}
    </div>
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" disabled={busy} onClick={running ? stop : start} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white/10 px-3 text-sm font-semibold hover:bg-white/15 disabled:opacity-50">{running ? <VideoOff className="h-4 w-4"/> : <Camera className="h-4 w-4"/>}{busy ? 'Requesting access…' : running ? 'Stop preview' : 'Start camera preview'}</button>
      {running && <button type="button" aria-pressed={muted} onClick={toggleMic} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 px-3 text-sm">{muted ? <MicOff className="h-4 w-4"/> : <Mic className="h-4 w-4"/>}{muted ? 'Unmute mic' : 'Mute mic'}</button>}
    </div>
    <p className="mt-2 text-xs text-white/55">Nothing is uploaded or broadcast. Local preview audio is always silent.</p>
    {error && <p role="alert" className="mt-2 text-sm text-amber-300">{error}</p>}
  </section>;
}

