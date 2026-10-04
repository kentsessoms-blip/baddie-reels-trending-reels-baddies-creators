import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import JosylnDraft from '@/components/josyln/JosylnDraft';
const starters = ['Build my BaddieLink', 'Write my bio', 'Help me promote my page', 'Help with my account'];
export default function JosylnMessages({ messages, busy, send, minimize }) {
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [messages, busy]);
  return <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
    <p className="mb-4 text-sm">Hi, I’m Jasmine, your Baddie AI assistant. What would you like help with?</p>
    {!messages.length && <div className="grid grid-cols-2 gap-2">{starters.map(text => <button key={text} disabled={busy} onClick={() => send(text)} className="min-h-11 rounded-xl border border-border p-3 text-left text-xs hover:bg-muted disabled:opacity-50">{text}</button>)}</div>}
    <div role="log" aria-label="Conversation with Jasmine" aria-live="polite" className="space-y-3">
      {messages.map((m, i) => <article key={m.id || i} className={`mt-3 rounded-xl border border-border p-3 ${m.role === 'user' ? 'bg-muted' : 'bg-card'}`}>
        <p className="mb-1 text-xs font-semibold text-muted-foreground">{m.role === 'user' ? 'You' : 'Jasmine · AI'}</p>
        <p className="whitespace-pre-wrap break-words text-sm">{m.content}</p>
        {m.draft && <JosylnDraft draft={m.draft} minimize={minimize} />}
        {m.support && <Link to="/help" onClick={minimize} className="mt-3 inline-block text-sm font-semibold underline">Review a support handoff</Link>}
      </article>)}
      {busy && <p role="status" className="mt-3 text-sm text-muted-foreground">Jasmine is answering…</p>}
    </div><div ref={end} />
  </div>;
}