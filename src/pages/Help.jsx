import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import SupportRequestForm from '@/components/support/SupportRequestForm';
import SupportTickets from '@/components/support/SupportTickets';
export default function Help() {
  const { user, isLoadingAuth } = useAuth();
  const [refresh, setRefresh] = useState(0);
  return <main className="min-h-screen bg-background px-5 py-10 pb-28 text-foreground"><div className="mx-auto max-w-2xl space-y-6">
    <Link to={user ? '/dashboard' : '/'} className="text-sm underline">Back to {user ? 'dashboard' : 'home'}</Link>
    <header><h1 className="text-3xl font-semibold">Help & Support</h1><p className="mt-2 text-muted-foreground">Josyln helps with general guidance and drafts. A person reviews account problems through support tickets.</p></header>
    <Button onClick={() => window.dispatchEvent(new CustomEvent('open-josyln'))}>Ask Josyln ✨</Button>
    {isLoadingAuth ? <p role="status">Checking your account…</p> : user ? <><SupportRequestForm onCreated={() => setRefresh(n => n + 1)} /><SupportTickets userId={user.id} refresh={refresh} /></> : <p>For a private account question or a support ticket, <Link className="underline" to="/login?returnTo=%2Fhelp">sign in</Link>. General help is available through Josyln without an account.</p>}
  </div></main>;
}