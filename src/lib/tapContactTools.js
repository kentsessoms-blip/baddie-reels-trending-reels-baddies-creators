export const csvCell = value => {
  let text = Array.isArray(value) ? value.join("; ") : String(value ?? "");
  if (/^[\u0000-\u0020]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"','""') + '"';
};
export function contactsCsv(contacts) {
  const headings=["Name","Email","Phone","Business","Message","Private notes","Tags","Status","Follow-up date","Source","Contact consent date","Created"];
  return [headings,...contacts.map(c=>[c.name,c.email,c.phone,c.company,c.message,c.notes,c.tags,c.status,c.followup_date,c.source,c.consented_at,c.created_date])].map(row=>row.map(csvCell).join(",")).join("\r\n");
}
const escapeVCard = value => String(value ?? "").replace(/\\/g,"\\\\").replace(/\r\n|\r|\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");
export function contactVCard(contact) {
  return ["BEGIN:VCARD","VERSION:3.0","FN:"+escapeVCard(contact.name),"N:"+escapeVCard(contact.name)+";;;;",contact.email?"EMAIL;TYPE=INTERNET:"+escapeVCard(contact.email):"",contact.phone?"TEL;TYPE=CELL:"+escapeVCard(contact.phone):"",contact.company?"ORG:"+escapeVCard(contact.company):"","END:VCARD"].filter(Boolean).join("\r\n")+"\r\n";
}
export function matchesContact(contact, term, status) {
  return (status==="all" || contact.status===status) && [contact.name,contact.email,contact.phone,contact.company,contact.notes,contact.message,...(contact.tags||[])].some(value=>String(value||"").toLowerCase().includes(term.trim().toLowerCase()));
}
export function followUpDraft(contact, profileName) {
  const greeting = String(contact.name || "there").replace(/[\r\n]+/g," ").trim().slice(0,120);
  return "Hi "+greeting+",\n\nThank you for connecting with me. I'd love to hear more about what you're looking for and how I can help. Let me know a good time to follow up.\n\nBest,\n"+String(profileName||"").replace(/[\r\n]+/g," ").slice(0,120);
}
export function downloadText(contents,filename,type="text/plain") {
  const url = URL.createObjectURL(new Blob([contents],{type}));
  const link=document.createElement("a");link.href=url;link.download=filename;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
