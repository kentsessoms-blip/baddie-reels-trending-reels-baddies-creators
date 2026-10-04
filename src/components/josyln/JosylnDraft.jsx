import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
export default function JosylnDraft({ draft, minimize }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notice, setNotice] = useState('');
  const review = () => {
    sessionStorage.setItem(`josyln-bio:${user.id}`, draft.content);
    minimize(); navigate('/dashboard?tab=profile');
    window.dispatchEvent(new CustomEvent('josyln-bio-ready'));
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(draft.content); setNotice('Draft copied.'); }
    catch { setNotice('Select the draft text above to copy it.'); }
  };
  return <div className="mt-3 space-y-2 border-t border-border pt-3">
    <p className="text-xs font-semibold">AI-generated draft. Nothing is saved or published.</p>
    <div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={copy}>Copy draft</Button>{draft.kind === 'bio' && user && <Button size="sm" onClick={review}>Approve for editor</Button>}</div>
    <p className="text-xs text-muted-foreground">Review the bio in your editor, then choose Save Changes to publish.</p>
    {notice && <p role="status" className="text-xs">{notice}</p>}
  </div>;
}