import React,{useState,useRef} from "react";
import {base44} from "@/api/base44Client";
import {downloadVCard} from "@/lib/vcard";
import {Send,Download} from "lucide-react";
const blank={name:"",email:"",phone:"",company:"",message:""};
export default function VisitorContactForm({profile,links=[],dark,theme}) {
 const [form,setForm]=useState(blank),[consent,setConsent]=useState(false),[status,setStatus]=useState("idle"),[error,setError]=useState(""),[trap,setTrap]=useState("");
 const lock=useRef(false);
 const field="w-full rounded-lg border px-3 py-2 text-sm outline-none "+(dark?"border-white/20 bg-white/5":"border-black/15 bg-white");
 if(profile.show_contact_form===false||profile.adults_only||profile.is_age_restricted||profile.requires_verified_age)return null;
 async function submit(e){
  e.preventDefault();if(lock.current||!consent)return;lock.current=true;setStatus("saving");setError("");
  try{
   const response=await base44.functions.invoke("manageTapContacts",{action:"submit",profile_id:profile.id,username:profile.username,...form,consent:true,honeypot:trap,access_grant:sessionStorage.getItem("baddie_grant_"+profile.username.toLowerCase())||""});
   if(!response.data?.ok)throw new Error(response.data?.error||"Unable to save.");
   setStatus("sent");setForm(blank);setConsent(false);
  }catch(e){setError(e.response?.data?.error||"Couldn't save your details. Please try again.");setStatus("idle");}
  finally{lock.current=false;}
 }
 return <section className={"space-y-4 rounded-2xl border p-5 "+(dark?"border-white/15 bg-bl-panel text-bl-ivory":"border-black/10 bg-white text-bl-ink")}>
  <h2 className="font-bold text-lg">Exchange contact</h2><p className="text-xs opacity-70">Save {profile.display_name}'s card or choose to share your own details. No sign-up needed.</p>
  <button type="button" className="rounded-xl border px-3 py-2 text-sm font-semibold flex items-center gap-2" style={{borderColor:theme}} onClick={()=>downloadVCard(profile,links)}><Download className="h-4 w-4"/> Save contact to phone</button>
  {status==="sent"?<p role="status" className="text-sm font-semibold">Thanks! Your contact details were saved for {profile.display_name}.</p>:<form onSubmit={submit} className="space-y-2">
    {[["name","Name",120],["email","Email",254],["phone","Phone (optional)",40],["company","Business (optional)",120]].map(([key,label,max])=><label key={key} className="block text-xs font-medium">{label}<input className={field} type={key==="email"?"email":"text"} maxLength={max} required={key==="name"||key==="email"} disabled={status==="saving"} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/></label>)}
    <label className="block text-xs">Message (optional)<textarea className={field} maxLength={1000} rows={3} disabled={status==="saving"} value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/></label>
    <div className="hidden" aria-hidden="true"><label>Leave empty<input value={trap} onChange={e=>setTrap(e.target.value)} tabIndex={-1} autoComplete="off"/></label></div>
    <label className="flex gap-2 text-xs leading-relaxed"><input type="checkbox" required checked={consent} disabled={status==="saving"} onChange={e=>setConsent(e.target.checked)}/> I agree to share these details with {profile.display_name} for this connection and possible follow-up. This is not permission for unrelated marketing.</label>
    <button type="submit" disabled={status==="saving"||!consent} className="w-full flex items-center justify-center gap-2 rounded-xl border px-3 py-3 font-bold text-sm disabled:opacity-50" style={{borderColor:theme}}><Send className="h-4 w-4"/>{status==="saving"?"Saving…":"Share my contact"}</button>
    {error&&<p role="alert" className="text-sm text-red-400">{error}</p>}
  </form>}
 </section>
}