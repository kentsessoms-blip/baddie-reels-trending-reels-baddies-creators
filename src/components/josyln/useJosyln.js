import { useState } from 'react';
import { base44 } from '@/api/base44Client';
export default function useJosyln(path) {
  const [messages, setMessages] = useState([]);
  const [conversation, setConversation] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [allowance, setAllowance] = useState(null);
  const send = async (text, onReply) => {
    if (busy || !text.trim()) return false;
    setBusy(true); setError('');
    try {
      const { data } = await base44.functions.invoke('askJosyln', { message: text, conversation_id: conversation, request_id: crypto.randomUUID(), site_key: 'baddielink', page_context: { path } });
      if (data.error) throw new Error(data.error);
      setMessages(old => [...old, { role: 'user', content: text }, { role: 'assistant', content: data.reply, draft: data.draft, support: data.support_offer, id: data.message_id }]);
      if (data.conversation_id) setConversation(data.conversation_id);
      setAllowance(data.allowance);
      if (typeof onReply === 'function') onReply(data);
      return true;
    } catch (e) { setError(e.response?.data?.error || e.message || 'Unable to send. Please try again.'); return false; }
    finally { setBusy(false); }
  };
  // Reopen one of the member's own threads from the shell. The server only ever
  // returns threads belonging to the signed-in member.
  const loadConversation = async (id) => {
    if (!id) return false;
    setBusy(true); setError('');
    try {
      const { data } = await base44.functions.invoke('manageJosylnConversation', { action: 'open', conversation_id: id });
      if (data?.error) throw new Error(data.error);
      setConversation(id);
      setMessages((data.messages || []).map((m) => ({ role: m.role, content: m.content, draft: m.draft_content || null, id: m.id })));
      return true;
    } catch (e) { setError(e.response?.data?.error || e.message || 'That chat could not be opened.'); return false; }
    finally { setBusy(false); }
  };
  const reset = () => { setMessages([]); setConversation(null); setError(''); };
  return { messages, conversation, busy, error, allowance, send, loadConversation, reset };
}