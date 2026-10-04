import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
export default function JosylnBioReview({ onAccept }) {
  const { user } = useAuth();
  const [draft, setDraft] = useState('');
  const key = `josyln-bio:${user?.id}`;
  useEffect(() => {
    const read = () => setDraft(sessionStorage.getItem(key) || '');
    read(); window.addEventListener('josyln-bio-ready', read);
    return () => window.removeEventListener('josyln-bio-ready', read);
  }, [key]);
  const clear = () => { sessionStorage.removeItem(key); setDraft(''); };
  if (!draft) return null;
  return <section className="space-y-3 rounded-xl border border-border bg-card p-4 text-card-foreground" aria-label="Jasmine bio preview">
    <h3 className="font-semibold">AI-generated bio draft</h3><p className="whitespace-pre-wrap text-sm">{draft}</p>
    <p className="text-xs text-muted-foreground">Replace your unsaved bio with this draft? Nothing publishes until you choose Save Changes.</p>
    <div className="flex gap-2"><Button type="button" onClick={() => { onAccept(draft); clear(); }}>Replace editor bio</Button><Button type="button" variant="outline" onClick={clear}>Discard</Button></div>
  </section>;
}