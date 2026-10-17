import React, { useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { MessageCircle, Send, Loader2, Flag, X, ArrowRight, CalendarDays } from 'lucide-react';
import { callAiFn } from '@/lib/aiClient';

// AI Profile Receptionist — what a VISITOR sees on a creator's public profile.
// The assistant answers from the owner's approved profile info only (enforced
// server-side), every answer carries a report button, and interested visitors can
// leave their details straight into the owner's dashboard.
export default function ProfileReceptionist({ profile, assistant, dark, theme }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [reportFor, setReportFor] = useState(-1);
  const [reportReason, setReportReason] = useState('inappropriate');
  const [reportDetail, setReportDetail] = useState('');
  const [leadsAllowed, setLeadsAllowed] = useState(!!assistant?.collect_leads);
  const [leadOpen, setLeadOpen] = useState(false);
  const [requestType, setRequestType] = useState('contact');
  const [lead, setLead] = useState({ name: '', email: '', interest: '', message: '', preferred_date: '', preferred_time: '' });
  const [trap, setTrap] = useState('');
  const [leadState, setLeadState] = useState('idle');
  const mountedAt = useRef(Date.now());

  const name = assistant?.name || 'the assistant';
  const ageToken = () => localStorage.getItem(`baddie_age_token_${profile.username}`) || '';

  const ask = async () => {
    const question = input.trim();
    if (!question || busy) return;
    setMessages((m) => [...m, { role: 'user', content: question }]);
    setInput('');
    setBusy(true);
    const res = await callAiFn('baddieAiReceptionist', {
      username: profile.username,
      question,
      age_token: ageToken(),
    });
    setBusy(false);
    const data = res.data || {};
    if (data.available === false || (!data.answer && data.error)) {
      setMessages((m) => [...m, { role: 'assistant', content: data.error || 'The assistant is unavailable right now.' }]);
      if (data.collect_leads !== undefined) setLeadsAllowed(!!data.collect_leads);
      return;
    }
    if (typeof data.collect_leads === 'boolean') setLeadsAllowed(data.collect_leads);
    setMessages((m) => [...m, {
      role: 'assistant',
      content: data.answer || 'I do not have that detail — try the contact form below.',
      ref: data.conversation_ref || '',
      reportable: data.allow_reports !== false,
    }]);
  };

  const sendReport = async () => {
    const message = messages[reportFor];
    const res = await callAiFn('reportAiContent', {
      username: profile.username,
      reason: reportReason,
      detail: reportDetail,
      excerpt: (message?.content || '').slice(0, 600),
      conversation_ref: message?.ref || '',
      feature: 'receptionist',
    });
    setReportFor(-1);
    setReportDetail('');
    toast(res.ok
      ? { title: 'Reported', description: 'A human will review this answer.' }
      : { title: res.message || 'Could not send that report', variant: 'destructive' });
  };

  const submitLead = async (event) => {
    event.preventDefault();
    setLeadState('saving');
    const res = await callAiFn('baddieAiReceptionistLead', {
      username: profile.username,
      ...lead,
      request_type: requestType,
      trap,
      elapsed_ms: Date.now() - mountedAt.current,
      age_token: ageToken(),
    });
    if (!res.ok) {
      setLeadState('error');
      toast({ title: res.message || 'We could not save your details', variant: 'destructive' });
      return;
    }
    setLeadState('sent');
    setLead({ name: '', email: '', interest: '', message: '', preferred_date: '', preferred_time: '' });
  };

  const fieldClass = dark
    ? 'border-white/12 bg-white/[0.05] placeholder:text-white/35'
    : 'border-black/10 bg-white/80 placeholder:text-neutral-400';

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-4 z-40 flex min-h-[48px] items-center gap-2 rounded-full px-4 py-3 text-sm font-bold shadow-lg transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
        style={{ background: theme || '#ec4899', color: '#fff' }}
        aria-label={`Ask ${name} a question about ${profile.display_name}`}
      >
        <MessageCircle className="h-4 w-4" /> Ask {name}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] w-[calc(100vw-1.5rem)] max-w-md gap-0 overflow-hidden p-0">
          <DialogHeader className="border-b border-white/10 px-4 py-3">
            <DialogTitle className="flex items-center gap-2 text-base">
              <MessageCircle className="h-4 w-4" style={{ color: theme }} /> Ask {name}
              <button onClick={() => setOpen(false)} className="ml-auto text-white/40 hover:text-white" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </DialogTitle>
            <p className="text-xs text-white/50">{name} knows only what {profile.display_name} approved — never your private details.</p>
          </DialogHeader>

          <div className="max-h-[42vh] min-h-[160px] space-y-3 overflow-y-auto px-4 py-4">
            {messages.length === 0 && (
              <p className="text-sm text-white/50">Ask about {profile.display_name}&apos;s work, links, availability — anything they have shared publicly.</p>
            )}
            {messages.map((m, i) => (
              <div key={`${i}-${(m.content || '').slice(0, 10)}`} className={m.role === 'user' ? 'text-right' : ''}>
                <div
                  className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-left text-sm ${m.role === 'user' ? 'bg-fuchsia-500/20 text-white' : dark ? 'bg-white/[0.07] text-white/85' : 'bg-black/[0.04] text-neutral-800'}`}
                >
                  {m.content}
                </div>
                {m.reportable && (
                  <button
                    onClick={() => setReportFor(reportFor === i ? -1 : i)}
                    className="mt-1 flex items-center gap-1 text-[11px] text-white/35 hover:text-rose-300"
                  >
                    <Flag className="h-3 w-3" /> Report this answer
                  </button>
                )}
                {reportFor === i && (
                  <div className={`mt-2 space-y-2 rounded-xl border p-3 text-left ${dark ? 'border-white/10 bg-black/20' : 'border-black/10 bg-white'}`}>
                    <select value={reportReason} onChange={(e) => setReportReason(e.target.value)} className="h-9 w-full rounded-md border border-white/15 bg-white/5 px-2 text-sm text-white">
                      {['inappropriate', 'spam', 'harassment', 'unsafe', 'other'].map((r) => (
                        <option key={r} value={r} className="bg-[#1a1a24]">{r}</option>
                      ))}
                    </select>
                    <input
                      value={reportDetail}
                      onChange={(e) => setReportDetail(e.target.value)}
                      placeholder="What was wrong? (optional)"
                      className={`h-9 w-full rounded-md border px-2 text-sm ${fieldClass}`}
                    />
                    <Button size="sm" onClick={sendReport} className="rounded-lg bg-rose-500 text-white hover:bg-rose-400">Send to review</Button>
                  </div>
                )}
              </div>
            ))}
            {busy && <p className="flex items-center gap-2 text-xs text-white/40"><Loader2 className="h-3.5 w-3.5 animate-spin" /> {name} is answering…</p>}
          </div>

          <div className="border-t border-white/10 px-4 py-3">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ask(); } }}
                placeholder="Ask a question…"
                aria-label="Your question"
                className={`h-11 min-w-0 flex-1 rounded-xl border px-3 text-sm outline-none focus:ring-2 ${fieldClass}`}
                style={{ '--tw-ring-color': `${theme || '#ec4899'}55` }}
              />
              <Button onClick={ask} disabled={busy || !input.trim()} style={{ background: theme || '#ec4899' }} className="min-h-[44px] rounded-xl text-white">
                <Send className="h-4 w-4" />
              </Button>
            </div>

            {leadsAllowed && (
              leadState === 'sent' ? (
                <p className="mt-3 text-sm" style={{ color: theme }}>{requestType === 'booking' ? `Booking request sent to ${profile.display_name}. They’ll confirm availability with you.` : `Thanks — ${profile.display_name} has your details.`}</p>
              ) : (
                <div className="mt-3">
                  <div className="flex flex-wrap gap-3 text-xs">
                    <button onClick={() => { setRequestType('booking'); setLeadOpen(true); }} className="flex items-center gap-1 text-white/60 hover:text-white">
                      <CalendarDays className="h-3 w-3" /> Request a booking
                    </button>
                    <button onClick={() => { setRequestType('contact'); setLeadOpen(!leadOpen); }} className="flex items-center gap-1 text-white/50 hover:text-white">
                      <ArrowRight className="h-3 w-3" /> Leave your details
                    </button>
                  </div>
                  {leadOpen && (
                    <form onSubmit={submitLead} className="mt-2 space-y-2">
                      <p className="text-xs font-semibold" style={{ color: theme }}>{requestType === 'booking' ? `Request a booking with ${profile.display_name}` : `Contact ${profile.display_name}`}</p>
                      <input
                        value={lead.name}
                        onChange={(e) => setLead({ ...lead, name: e.target.value })}
                        required
                        placeholder="Your name"
                        aria-label="Your name"
                        className={`h-10 w-full rounded-xl border px-3 text-sm ${fieldClass}`}
                      />
                      <input
                        value={lead.email}
                        onChange={(e) => setLead({ ...lead, email: e.target.value })}
                        required
                        type="email"
                        placeholder="Your email"
                        aria-label="Your email"
                        className={`h-10 w-full rounded-xl border px-3 text-sm ${fieldClass}`}
                      />
                      <input
                        value={lead.interest}
                        onChange={(e) => setLead({ ...lead, interest: e.target.value })}
                        placeholder="What are you interested in?"
                        aria-label="What you are interested in"
                        className={`h-10 w-full rounded-xl border px-3 text-sm ${fieldClass}`}
                      />
                      {requestType === 'booking' && <>
                        <input
                          value={lead.preferred_date}
                          onChange={(e) => setLead({ ...lead, preferred_date: e.target.value })}
                          required
                          type="date"
                          aria-label="Preferred date"
                          className={`h-10 w-full rounded-xl border px-3 text-sm ${fieldClass}`}
                        />
                        <input
                          value={lead.preferred_time}
                          onChange={(e) => setLead({ ...lead, preferred_time: e.target.value })}
                          placeholder="Preferred time (optional)"
                          aria-label="Preferred time"
                          className={`h-10 w-full rounded-xl border px-3 text-sm ${fieldClass}`}
                        />
                      </>}
                      <input
                        value={lead.message}
                        onChange={(e) => setLead({ ...lead, message: e.target.value })}
                        placeholder="Anything else (optional)"
                        aria-label="Anything else"
                        className={`h-10 w-full rounded-xl border px-3 text-sm ${fieldClass}`}
                      />
                      <div className="absolute left-[-9999px]" aria-hidden="true">
                        <label htmlFor="ai-lead-trap">Leave this empty</label>
                        <input id="ai-lead-trap" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
                      </div>
                      <Button type="submit" disabled={leadState === 'saving'} style={{ background: theme || '#ec4899' }} className="min-h-[44px] w-full rounded-xl text-white">
                        {leadState === 'saving' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send my details
                      </Button>
                    </form>
                  )}
                </div>
              )
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}