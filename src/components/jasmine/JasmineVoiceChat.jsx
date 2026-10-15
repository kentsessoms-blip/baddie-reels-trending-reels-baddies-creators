import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mic, Square, Loader2, Volume2, Zap } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import useJosyln from '@/components/josyln/useJosyln';
import useJasmineVoice from '@/components/jasmine/useJasmineVoice';
import JosylnDraft from '@/components/josyln/JosylnDraft';

const VIDEO = 'https://media.base44.com/videos/public/6ab041b4a106539f0880807e/9215279ed_AgentVideo-Keepthesameyoungwoman_wardrobe_necklace_setting_lighting_framingandcamerae.mp4';
export default function JasmineVoiceChat({ user }) {
  const chat = useJosyln('/jasmine');
  const voice = useJasmineVoice(chat.send);
  const active = voice.status !== 'idle';
  const [outOfMinutes, setOutOfMinutes] = useState(false);

  useEffect(() => {
    if (!user) { setOutOfMinutes(false); return; }
    base44.auth.me().then(async (me) => {
      if (!me) return;
      const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: me.id });
      if (!profiles[0]) return;
      const res = await base44.functions.invoke('getVoiceAllowance', { profile_id: profiles[0].id });
      setOutOfMinutes((res.data?.remaining_seconds || 0) <= 0);
    }).catch(() => setOutOfMinutes(false));
  }, [user]);
  const labels = { idle: 'Talk to Jasmine', listening: 'Listening…', thinking: 'Jasmine is answering…', speaking: 'Jasmine is speaking…' };
  const Icon = voice.status === 'thinking' ? Loader2 : voice.status === 'speaking' ? Volume2 : Mic;
  return <section aria-label="Live voice chat with Jasmine" className="mt-6 w-full rounded-2xl border border-border bg-card p-4 text-card-foreground text-left">
    <video src={VIDEO} controls playsInline preload="metadata" className="w-full max-h-80 rounded-xl bg-muted" aria-label="Jasmine assistant video introduction" />
    <p className="mt-2 text-xs text-muted-foreground">Jasmine’s video introduction. Live replies use your device’s voice, not this video’s voice or lip movements.</p>
    <h2 className="mt-4 text-lg font-bold">Live voice chat</h2>
    <p className="mt-1 text-sm text-muted-foreground">Speak, hear Jasmine’s reply, then continue the conversation. Premium or an active trial is required; existing AI message limits apply.</p>
    {!user ? <Button asChild className="mt-4 w-full"><Link to="/login?returnTo=%2Fjasmine">Sign in to talk</Link></Button> : outOfMinutes ? (
      <div className="mt-4 rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/5 p-4 text-center">
        <p className="text-sm font-semibold text-white">Out of voice minutes</p>
        <p className="mt-1 text-xs text-white/50">Add minutes to keep talking with Jasmine.</p>
        <Button asChild className="mt-3 w-full bg-gradient-to-r from-fuchsia-500 to-pink-500"><Link to="/dashboard?tab=pro"><Zap className="w-4 h-4 mr-2" />Add minutes</Link></Button>
      </div>
    ) : !voice.supported ? <p role="status" className="mt-4 text-sm">Voice recognition is unavailable in this browser. Try Chrome or Edge, or use Ask Jasmine for text chat.</p> : <Button onClick={active ? voice.stop : voice.start} disabled={!active && chat.busy} className="mt-4 w-full">
      {active ? <Square /> : <Mic />}{active ? 'End voice chat' : 'Talk to Jasmine'}
    </Button>}
    {active && <p role="status" className="mt-3 flex items-center gap-2 text-sm"><Icon className={voice.status === 'thinking' ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />{labels[voice.status]}</p>}
    {(voice.error || chat.error) && <p role="alert" className="mt-3 text-sm text-destructive">{voice.error || chat.error}</p>}
    <p className="mt-3 text-xs text-muted-foreground">Microphone access starts only when you tap Talk. Speech may be processed by your browser’s speech service; transcripts are sent to Jasmine and saved like text chats. End voice chat stops listening and playback.</p>
    {!!chat.messages.length && <div role="log" aria-label="Voice conversation transcript" className="mt-4 max-h-72 overflow-y-auto space-y-3">
      {chat.messages.map((message, i) => <article key={message.id || i} className="rounded-xl border border-border p-3">
        <p className="text-xs font-semibold text-muted-foreground">{message.role === 'user' ? 'You' : 'Jasmine · AI'}</p>
        <p className="mt-1 whitespace-pre-wrap break-words text-sm">{message.content}</p>
        {message.draft && <JosylnDraft draft={message.draft} minimize={voice.stop} />}
        {message.support && <Link to="/help" onClick={voice.stop} className="text-sm underline">Review a support handoff</Link>}
      </article>)}
    </div>}
  </section>;
}