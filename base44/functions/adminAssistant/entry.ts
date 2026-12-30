import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { ADMIN_GUIDE } from '../../shared/adminGuide.ts';

// Admin assistant: answers questions about this console and the functions behind
// it. Admin-only (403 otherwise), bounded input, and knowledge comes from the
// shared guide — the model never sees app records, so it cannot leak or invent
// member data.
const MAX_QUESTION = 1200;
const MAX_HISTORY = 8;
const MAX_HISTORY_CHARS = 600;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const question = String(body.question || '').trim().slice(0, MAX_QUESTION);
    if (!question) return Response.json({ error: 'Ask a question about the console.' }, { status: 400 });

    const history = Array.isArray(body.history) ? body.history.slice(-MAX_HISTORY) : [];
    const transcript = history
      .map((m: any) => `${m?.role === 'assistant' ? 'Assistant' : 'Admin'}: ${String(m?.content || '').slice(0, MAX_HISTORY_CHARS)}`)
      .join('\n');

    const prompt = [
      ADMIN_GUIDE,
      '',
      transcript ? `Conversation so far:\n${transcript}\n` : '',
      `Admin: ${question}`,
      'Assistant:',
    ].join('\n');

    const answer = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    return Response.json({ answer: String(answer || '').trim() });
  } catch (error: any) {
    if (error?.status === 429) {
      const headers = error?.response?.headers || error?.originalError?.response?.headers || {};
      return Response.json({ error: error.message || 'Too many requests.' }, { status: 429, headers: { 'Retry-After': headers['retry-after'] || '60' } });
    }
    return Response.json({ error: error?.message || 'The assistant is unavailable right now.' }, { status: 500 });
  }
}