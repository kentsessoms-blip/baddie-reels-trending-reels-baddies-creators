import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
export default function JosylnComposer({ send, busy, error, initialText }) {
  const [text, setText] = useState(initialText || '');
  useEffect(() => { if (initialText) setText(initialText); }, [initialText]);
  const submit = async (e) => { e.preventDefault(); if (await send(text)) setText(''); };
  return <form onSubmit={submit} className="space-y-2 border-t border-border p-4">
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <label htmlFor="josyln-message" className="sr-only">Message Jasmine</label>
    <Textarea id="josyln-message" value={text} onChange={e => setText(e.target.value)} maxLength={1000} rows={2} placeholder="Ask about your profile or account…" disabled={busy} />
    <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Never share passwords or verification codes.</span><Button type="submit" disabled={busy || !text.trim()}>{busy ? 'Answering…' : 'Send'}</Button></div>
  </form>;
}