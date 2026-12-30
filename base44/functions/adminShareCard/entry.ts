import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { jsPDF } from 'npm:jspdf@4.0.0';
import { cardTapUrl, freeCardUrl } from '../../shared/profileUrls.ts';
import { qrPngDataUrl } from '../../shared/nfcQr.ts';

// Admin-only card delivery. Emails the recipient the print-ready card as a PDF
// attachment plus the card's own activation link on the canonical domain. The
// PDF never carries an activation secret: paid slips are printed in person, so
// emailing a card can never rotate or leak one.

const CARD_W = 3.375;
const CARD_H = 2.125;
const INK = '#0b0b12';
const PINK = '#fa2d9b';
const ROSE = '#c990a6';
const IVORY = '#f7f5f3';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function asArray(res: any): any[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.items)) return res.items;
  return [];
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

// One CR80 page: the card design plus its QR. Same geometry as the admin print
// sheet so what arrives by email prints the same size as what is printed here.
function cardPdfBase64(card: any, qrPng: string, meta: any): string {
  const doc = new jsPDF({ unit: 'in', format: [CARD_W, CARD_H], orientation: 'landscape', compress: true });

  doc.setFillColor(INK);
  doc.rect(0, 0, CARD_W, CARD_H, 'F');

  doc.setDrawColor(201, 144, 166);
  doc.setLineWidth(0.012);
  doc.rect(0.09, 0.09, CARD_W - 0.18, CARD_H - 0.18);

  doc.setTextColor(IVORY);
  doc.setFont('times', 'bold');
  doc.setFontSize(15);
  doc.text('BaddieLink', 0.24, 0.46);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5);
  doc.setTextColor(ROSE);
  doc.text('BADDIE  CARD', 0.25, 0.62);

  doc.setTextColor(IVORY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(String(meta.memberName || 'Member').slice(0, 30), 0.24, 1.06);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(ROSE);
  if (meta.username) doc.text(`@${String(meta.username).slice(0, 24)}`, 0.24, 1.24);

  doc.setFontSize(7);
  doc.setTextColor(PINK);
  doc.text(meta.memberNumber ? `MEMBER ${meta.memberNumber}` : 'MEMBER NUMBER PENDING', 0.24, 1.46);

  doc.setTextColor('#969196');
  doc.setFontSize(5);
  doc.text(String(card.card_code), 0.24, 1.62);

  const qrSize = 1.1;
  const qrX = CARD_W - qrSize - 0.28;
  const qrY = (CARD_H - qrSize) / 2;
  doc.setFillColor(255, 255, 255);
  doc.rect(qrX - 0.06, qrY - 0.06, qrSize + 0.12, qrSize + 0.12, 'F');
  doc.addImage(qrPng, 'PNG', qrX, qrY, qrSize, qrSize, undefined, 'FAST');

  doc.setTextColor('#787478');
  doc.setFontSize(4.4);
  doc.text('TAP OR SCAN', qrX + qrSize / 2, qrY + qrSize + 0.16, { align: 'center' });

  return toBase64(new Uint8Array(doc.output('arraybuffer') as ArrayBuffer));
}

export default async function (req: Request): Promise<Response> {
  try {
    const body = await req.json().catch(() => ({}));
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const cardCode = String(body.card_code || '').trim().toUpperCase();
    const to = String(body.to_email || '').trim().toLowerCase();
    if (!cardCode) return Response.json({ error: 'A card code is required.' }, { status: 400 });
    if (!EMAIL_RE.test(to)) return Response.json({ error: 'Enter a valid email address.' }, { status: 400 });

    const sr = base44.asServiceRole;
    const cards = asArray(await sr.entities.NfcCard.filter({ card_code: cardCode }, { limit: 1 }));
    const card = cards[0];
    if (!card) return Response.json({ error: 'That card is not in the registry.' }, { status: 404 });

    const [identities, profiles] = await Promise.all([
      card.owner_id ? asArray(await sr.entities.MemberIdentity.filter({ user_id: card.owner_id }, { limit: 1 })) : [],
      card.owner_id ? asArray(await sr.entities.BaddieProfile.filter({ created_by_id: card.owner_id }, '-created_date', 1)) : [],
    ]);
    const identity = identities[0] || null;
    const profile = profiles[0] || null;

    const meta = {
      memberName: profile?.display_name || card.assigned_username || '',
      username: profile?.username || card.assigned_username || '',
      memberNumber: identity?.member_number || identity?.member_id || '',
    };
    const activationUrl = card.batch_type === 'free' ? freeCardUrl(card.card_code) : cardTapUrl(card.card_code);
    const qrPng = await qrPngDataUrl(activationUrl, 900);
    const filename = `baddie-card-${card.card_code}.pdf`;
    const pdfBase64 = cardPdfBase64(card, qrPng, meta);

    const result = await sr.integrations.Core.SendEmail({
      to,
      template_name: 'CardDelivery',
      category: 'transactional',
      variables: {
        recipient_name: meta.memberName || 'there',
        card_code: card.card_code,
        member_number: meta.memberNumber || 'Pending',
        activation_url: activationUrl,
      },
      attachments: [{ filename, content: pdfBase64 }],
    });

    if (result && result.success === false) {
      console.log('card delivery blocked', card.card_code, result.reason);
      return Response.json({
        error: result.message || 'That address cannot receive email from this app yet.',
        reason: result.reason || '',
      }, { status: 400 });
    }

    await sr.entities.NfcCard.update(card.id, { recipient_email: to }).catch((e: any) => {
      console.log('card recipient email not saved', card.card_code, e?.message);
    });

    return Response.json({ sent: true, to, attachment: filename, activation_url: activationUrl });
  } catch (error: any) {
    console.log('adminShareCard failed', error?.message);
    if (error?.status === 429) {
      const headers = error?.response?.headers || {};
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers['retry-after'] || '60' } });
    }
    return Response.json({ error: error?.message || 'Unable to send that card' }, { status: 500 });
  }
}