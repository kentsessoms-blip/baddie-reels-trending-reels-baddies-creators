import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
export default function SupportRequestForm({ onCreated }) {
  const [summary, setSummary] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [isError, setIsError] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setNotice(''); setIsError(false);
    try {
      const { data } = await base44.functions.invoke('manageJosylnConversation', { action: 'escalate', summary, include_transcript: false, approved: true });
      if (data.error) throw new Error(data.error);
      setNotice(data.note); setSummary(''); onCreated();
    } catch (e) { setIsError(true); setNotice(e.response?.data?.error || e.message); }
    finally { setBusy(false); }
  };
  return <form onSubmit={submit} className="space-y-3 rounded-xl border border-border bg-card p-5">
    <h2 className="font-semibold">Ask a person for help</h2><p className="text-sm text-muted-foreground">Describe the issue below. Only this summary is sent; your chat is not included. Never include passwords, codes or payment details.</p>
    <label htmlFor="support-summary" className="sr-only">Summary for support</label><Textarea id="support-summary" value={summary} onChange={e => setSummary(e.target.value)} minLength={10} maxLength={1200} required rows={4} />
    <Button disabled={busy || summary.trim().length < 10} type="submit">{busy ? 'Creating ticket…' : 'Approve and create support ticket'}</Button>
    {notice && <p role={isError ? 'alert' : 'status'} className={`text-sm ${isError ? 'text-destructive' : 'text-muted-foreground'}`}>{notice}</p>}
  </form>;
}