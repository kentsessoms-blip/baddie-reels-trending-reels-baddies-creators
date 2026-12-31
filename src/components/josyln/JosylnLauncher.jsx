import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';
import useJosyln from '@/components/josyln/useJosyln';
import JosylnMessages from '@/components/josyln/JosylnMessages';
import JosylnComposer from '@/components/josyln/JosylnComposer';
export default function JosylnLauncher() {
  const { pathname } = useLocation();
  const { user, isLoadingAuth } = useAuth();
  const [open, setOpen] = useState(false);
  const [pendingMessage, setPendingMessage] = useState('');
  const chat = useJosyln(pathname);
  // The app shell asks this same chat to open: fresh for New Chat, or on a
  // thread the member picked from their history.
  const chatRef = useRef(chat);
  chatRef.current = chat;
  useEffect(() => { chat.reset(); setOpen(false); }, [user?.id]);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const show = (e) => {
      setOpen(true);
      const detail = e?.detail || {};
      if (detail.reset) { chatRef.current.reset(); setPendingMessage(''); return; }
      if (detail.conversationId) { chatRef.current.loadConversation(detail.conversationId); setPendingMessage(''); return; }
      if (detail.message) setPendingMessage(detail.message);
    };
    window.addEventListener('open-josyln', show);
    return () => window.removeEventListener('open-josyln', show);
  }, []);
  if (isLoadingAuth) return null;
  const shortPage = /^\/shorts?(\/|$)/.test(pathname);
  const feed = /^\/(reels\/?$|vibes\/?$|vibe\/|shorts?$|short\/)/i.test(pathname);
  return <Sheet open={open} onOpenChange={setOpen} modal={!feed}>
    {!feed && <Button onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} className={`josyln-launcher-btn fixed right-4 z-40 min-h-11 rounded-full shadow-lg ${shortPage ? 'bottom-28' : 'bottom-[max(1rem,env(safe-area-inset-bottom))]'}`}><MessageCircle className="h-4 w-4" />Ask Jasmine ✨</Button>}
    <SheetContent side="bottom" className={`josyln-panel flex max-h-[720px] flex-col gap-0 rounded-t-2xl p-0 pb-[env(safe-area-inset-bottom)] sm:bottom-4 sm:left-auto sm:right-4 sm:w-[420px] sm:rounded-2xl ${feed ? 'h-[55dvh]' : 'h-[75dvh]'}`}>
      <header className="border-b border-border p-4 pr-12"><SheetTitle>Jasmine</SheetTitle><SheetDescription>Your Baddie AI assistant. Suggestions need your approval.</SheetDescription></header>
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-2 text-xs">
        <button disabled={chat.busy} onClick={chat.reset} className="min-h-9 underline">New chat</button><button onClick={() => setOpen(false)} className="min-h-9 underline">Minimize</button><Link to="/help" onClick={() => setOpen(false)} className="min-h-9 content-center underline">Human support</Link>
      </div>
      {!user && <p className="px-4 pt-3 text-xs text-muted-foreground">Guest help uses general answers only. <Link to="/login" className="underline">Sign in</Link> for your account.</p>}
      <JosylnMessages messages={chat.messages} busy={chat.busy} send={chat.send} minimize={() => setOpen(false)} />
      {chat.allowance?.quotas_approved && <p className="px-4 py-1 text-xs text-muted-foreground">{chat.allowance.remaining_today} messages left today. Resets at midnight UTC.</p>}
      <JosylnComposer send={chat.send} busy={chat.busy} error={chat.error} initialText={pendingMessage} />
    </SheetContent>
  </Sheet>;
}