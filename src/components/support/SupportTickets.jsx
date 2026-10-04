import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
export default function SupportTickets({ userId, refresh }) {
  const [page, setPage] = useState(null);
  const [error, setError] = useState('');
  const load = async (cursor) => {
    setError('');
    try {
      const next = await base44.entities.SupportTicket.filter({ user_id: userId }, { sort: '-created_date', limit: 20, cursor });
      setPage(old => cursor ? { ...next, items: [...old.items, ...next.items] } : next);
    } catch (e) { setError(e.message); }
  };
  useEffect(() => { setPage(null); load(); }, [userId, refresh]);
  return <section className="space-y-3"><h2 className="text-lg font-semibold">Your support tickets</h2>
    {error && <p role="alert">{error}</p>}{!page && !error && <p role="status">Loading tickets…</p>}
    {page?.items.length === 0 && <p className="text-sm text-muted-foreground">No tickets yet.</p>}
    {page?.items.map(t => <article key={t.id} className="rounded-xl border border-border bg-card p-4">
      <h3 className="font-semibold">{t.subject}</h3><p className="text-xs text-muted-foreground">{t.status} · {new Date(t.created_date).toLocaleDateString()}</p>
      <p className="mt-2 whitespace-pre-wrap break-words text-sm">{t.message}</p>
      {t.admin_reply ? <div className="mt-3 border-t border-border pt-3"><h4 className="text-xs font-semibold">Support reply</h4><p className="whitespace-pre-wrap text-sm">{t.admin_reply}</p></div> : <p className="mt-2 text-xs text-muted-foreground">No reply yet. Creating a ticket does not promise a response time.</p>}
    </article>)}
    {page?.has_more && <Button variant="outline" onClick={() => load(page.next_cursor)}>Load more</Button>}
  </section>;
}