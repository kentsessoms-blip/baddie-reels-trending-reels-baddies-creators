import React, {useEffect,useState,useRef} from "react";
import {base44} from "@/api/base44Client";
import {contactsCsv,contactVCard,matchesContact,followUpDraft,downloadText} from "@/lib/tapContactTools";
import {Button} from "@/components/ui/button";

const empty={name:"",email:"",phone:"",company:"",message:"",notes:"",tags:"",status:"new",followup_date:""};
const field="w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2 text-sm text-white";
const statuses=["new","contacted","qualified","closed"];
function ContactEditor({record,onSave,onCancel,busy}) {
 const [form,setForm]=useState({...empty,...record,tags:Array.isArray(record?.tags)?record.tags.join(", "):record?.tags||""});
 const [permission,setPermission]=useState(false);
 const readOnly=record?.source==="visitor";
 return <form onSubmit={e=>{e.preventDefault();onSave(form,permission)}} className="grid gap-3 rounded-xl border border-white/15 p-4">
  <h3 className="font-semibold">{record?.id?"Edit contact":"Add contact"}</h3>
  <div className="grid gap-2 sm:grid-cols-2">{[["name","Name",120],["email","Email",254],["phone","Phone",40],["company","Business",120]].map(([name,label,max])=><label key={name} className="text-xs text-white/70">{label}<input className={field} maxLength={max} type={name==="email"?"email":"text"} required={name==="name"} readOnly={readOnly} value={form[name]||""} onChange={e=>setForm({...form,[name]:e.target.value})}/></label>)}</div>
  <label className="text-xs text-white/70">Private notes<textarea className={field} maxLength={2000} rows={3} value={form.notes||""} onChange={e=>setForm({...form,notes:e.target.value})}/></label>
  <label className="text-xs text-white/70">Tags (comma separated)<input className={field} maxLength={384} value={form.tags} onChange={e=>setForm({...form,tags:e.target.value})}/></label>
  <div className="grid gap-2 sm:grid-cols-2"><label className="text-xs text-white/70">Lead status<select className={field} value={form.status||"new"} onChange={e=>setForm({...form,status:e.target.value})}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label><label className="text-xs text-white/70">Follow-up reminder date<input type="date" className={field} value={form.followup_date||""} onChange={e=>setForm({...form,followup_date:e.target.value})}/></label></div>
  {!record?.id&&<label className="flex gap-2 text-xs text-white/70"><input type="checkbox" required checked={permission} onChange={e=>setPermission(e.target.checked)}/> I have permission or another lawful basis to store these contact details.</label>}
  <div className="flex gap-2"><Button type="submit" disabled={busy||(!record?.id&&!permission)}>{busy?"Saving…":"Save contact"}</Button><Button type="button" variant="outline" className="bg-transparent" disabled={busy} onClick={onCancel}>Cancel</Button></div>
 </form>
}
export default function TapContactsWorkspace({profile}) {
 const [contacts,setContacts]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[notice,setNotice]=useState(""),[query,setQuery]=useState(""),[status,setStatus]=useState("all"),[edit,setEdit]=useState(null),[busy,setBusy]=useState(false),[draft,setDraft]=useState(null);
 const lock=useRef(false);
 const invoke=async(action,details={})=>{const r=await base44.functions.invoke("manageTapContacts",{action,profile_id:profile.id,...details});if(r.data?.error)throw new Error(r.data.error);return r.data};
 useEffect(()=>{let active=true;setLoading(true);setError("");invoke("list").then(data=>{if(active)setContacts(data.contacts||[])}).catch(e=>{if(active)setError(e.response?.data?.error||e.message||"Unable to load contacts.")}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[profile.id]);
 async function save(form,permission) {
   if(lock.current)return;lock.current=true;setBusy(true);setError("");
   try {const data=await invoke(edit?.id?"update":"create",{contact_id:edit?.id,contact:form,right_to_store:permission});const row=data.contact;setContacts(rows=>edit?.id?rows.map(x=>x.id===row.id?row:x):[row,...rows]);setEdit(null);setNotice("Contact saved privately.");}
   catch(e){setError(e.response?.data?.error||e.message||"Unable to save.");}finally{lock.current=false;setBusy(false)}
 }
 async function remove(row) {
   if(lock.current||!window.confirm("Delete this saved contact?"))return;lock.current=true;setBusy(true);
   try {await invoke("delete",{contact_id:row.id});setContacts(rows=>rows.filter(x=>x.id!==row.id));setNotice("Contact removed.");}catch(e){setError(e.response?.data?.error||e.message||"Unable to delete.");}finally{lock.current=false;setBusy(false)}
 }
 const filtered=contacts.filter(c=>matchesContact(c,query,status));
 return <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
   <header><h2 className="text-xl font-bold">My private contact book</h2><p className="mt-1 text-sm text-white/55">Contacts shared through your profile and any you add yourself. No automatic emails or texts.</p></header>
   <div className="flex flex-wrap gap-2"><Button disabled={busy||loading||!!error||!!edit} onClick={()=>setEdit({})}>Add contact</Button><Button variant="outline" className="bg-transparent" disabled={!filtered.length||loading} onClick={()=>downloadText(contactsCsv(filtered),"tap-contacts.csv","text/csv;charset=utf-8")}>Export filtered CSV</Button><Button variant="outline" className="bg-transparent" disabled={busy||loading} onClick={async()=>{setLoading(true);setError("");try{const data=await invoke("list");setContacts(data.contacts||[])}catch(e){setError(e.response?.data?.error||e.message)}finally{setLoading(false)}}}>Refresh</Button></div>
   <div className="flex gap-2"><input aria-label="Search contacts" className={field} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search name, company, email or tag"/><select aria-label="Filter status" className="rounded-lg border border-white/15 bg-black/40 px-2 text-sm" value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></div>
   {edit&&<ContactEditor key={edit.id||"new"} record={edit} busy={busy} onSave={save} onCancel={()=>setEdit(null)}/>}
   {loading&&<p className="text-sm text-white/50">Loading your contacts…</p>}{error&&<p role="alert" className="text-sm text-red-300">{error}</p>}{notice&&<p role="status" className="text-sm text-emerald-300">{notice}</p>}
   {!loading&&!error&&<p className="text-xs text-white/50">{filtered.length} displayed of {contacts.length}{contacts.length===500?" (most recent 500)":""} · reminder dates are shown here only.</p>}
   {!loading&&!error&&!filtered.length&&<p className="py-4 text-sm text-white/55">No matching contacts yet.</p>}
   {filtered.map(c=><article key={c.id} className="rounded-xl border border-white/10 p-4"><div className="flex justify-between gap-2"><h3 className="font-semibold break-all">{c.name}</h3><span className="text-xs text-white/60">{c.status||"new"}</span></div><p className="text-sm text-white/70 break-all">{[c.company,c.email,c.phone].filter(Boolean).join(" · ")}</p><p className="text-xs text-white/50">{c.source==="visitor"?"Visitor shared details with consent":"Manually added"}</p>{c.message&&<p className="mt-2 text-sm text-white/75 whitespace-pre-wrap break-words">{c.message}</p>}{c.notes&&<p className="mt-2 text-sm text-white/65 whitespace-pre-wrap break-words">Notes: {c.notes}</p>}{c.tags?.length>0&&<p className="mt-2 text-xs text-white/60">Tags: {c.tags.join(", ")}</p>}{c.followup_date&&<p className="mt-2 text-xs text-amber-300">Follow up: {c.followup_date}</p>}<div className="mt-3 flex flex-wrap gap-2"><Button variant="outline" className="bg-transparent" size="sm" disabled={busy||!!edit} onClick={()=>setEdit(c)}>Edit</Button><Button variant="outline" className="bg-transparent" size="sm" onClick={()=>downloadText(contactVCard(c),"contact.vcf","text/vcard;charset=utf-8")}>Save to phone</Button><Button variant="outline" className="bg-transparent" size="sm" onClick={()=>setDraft({id:c.id,text:followUpDraft(c,profile.display_name)})}>Draft follow-up</Button><Button variant="ghost" size="sm" disabled={busy||!!edit} onClick={()=>remove(c)}>Delete</Button></div>{draft?.id===c.id&&<div className="mt-3"><label className="text-xs text-white/50">Editable draft; review and copy yourself. Nothing is sent.<textarea className={field} rows={5} value={draft.text} onChange={e=>setDraft({...draft,text:e.target.value})}/></label><Button size="sm" onClick={async()=>{try{await navigator.clipboard.writeText(draft.text);setNotice("Draft copied. Nothing sent.")}catch{setNotice("Select and copy the text manually.")}}}>Copy draft</Button></div>}</article>)}
 </section>
}
