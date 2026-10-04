import { useEffect, useRef, useState } from 'react';

export default function useJasmineVoice(send) {
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const active = useRef(false);
  const recognition = useRef(null);
  const sendRef = useRef(send);
  sendRef.current = send;
  const supported = typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition) && 'speechSynthesis' in window;
  const stop = () => {
    active.current = false;
    recognition.current?.abort();
    window.speechSynthesis?.cancel();
    setStatus('idle');
  };
  const listen = () => {
    if (!active.current) return;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const mic = new Recognition();
    recognition.current = mic;
    mic.lang = navigator.language || 'en-US';
    mic.interimResults = false;
    mic.continuous = false;
    let received = false;
    setStatus('listening');
    mic.onresult = async (event) => {
      if (!active.current) return;
      received = true;
      const text = event.results[0][0].transcript.trim().slice(0, 1000);
      mic.stop();
      setStatus('thinking');
      const ok = await sendRef.current(text, (data) => {
        if (!active.current) return;
        const utterance = new SpeechSynthesisUtterance(data.reply);
        utterance.lang = navigator.language || 'en-US';
        utterance.onend = () => { if (data.limited || data.paused || data.blocked) stop(); else listen(); };
        utterance.onerror = () => { stop(); setError('Spoken playback failed. You can read Jasmine’s reply below.'); };
        setStatus('speaking');
        window.speechSynthesis.speak(utterance);
      });
      if (!ok && active.current) stop();
    };
    mic.onerror = (event) => {
      if (!active.current || event.error === 'aborted') return;
      stop();
      setError(event.error === 'not-allowed' ? 'Allow microphone access in your browser, then try again.' : 'Microphone recognition stopped. Please try again or use text chat.');
    };
    mic.onend = () => {
      if (active.current && !received) { stop(); setError('No speech detected. Tap Talk to Jasmine and try again.'); }
    };
    try { mic.start(); } catch { stop(); setError('Unable to start the microphone. Please try again.'); }
  };
  const start = () => {
    if (!supported) return;
    setError('');
    window.speechSynthesis.cancel();
    active.current = true;
    listen();
  };
  useEffect(() => () => { active.current = false; recognition.current?.abort(); window.speechSynthesis?.cancel(); }, []);
  return { status, error, supported, start, stop };
}