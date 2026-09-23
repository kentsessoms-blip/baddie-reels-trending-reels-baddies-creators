import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Pin, Trash2 } from "lucide-react";

export default function TestimonialManager({ profile, user }) {
  const [items, setItems] = useState([]);
  const [quote, setQuote] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const load = () => base44.entities.Testimonial.filter({ profile_id: profile.id }, "order", 100).then(setItems);
  useEffect(() => { load(); }, [profile.id]);
  const add = async (e) => {
    e.preventDefault();
    if (!quote.trim() || !name.trim()) return;
    await base44.entities.Testimonial.create({ profile_id: profile.id, owner_id: user.id, quote: quote.trim(), name: name.trim(), role: role.trim(), pinned: true, order: items.length });
    setQuote(""); setName(""); setRole(""); load();
  };
  return <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
    <div className="mb-5"><h2 className="text-lg font-bold">Testimonials</h2><p className="mt-1 text-sm text-white/50">Pin reviews from clients and collaborators to your public profile.</p></div>
    <form onSubmit={add} className="space-y-3">
      <Textarea value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="What did they say about working with you?" className="min-h-24 bg-white/5 border-white/10" />
      <div className="grid sm:grid-cols-2 gap-3"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Their name" className="bg-white/5 border-white/10" /><Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Role or business (optional)" className="bg-white/5 border-white/10" /></div>
      <Button type="submit" className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">Add testimonial</Button>
    </form>
    {items.length > 0 && <div className="mt-6 space-y-3">{items.map((item) => <div key={item.id} className="rounded-xl border border-white/10 p-4">
      <p className="text-sm leading-relaxed text-white/80">“{item.quote}”</p><p className="mt-3 text-sm font-semibold">{item.name}{item.role && <span className="font-normal text-white/45"> · {item.role}</span>}</p>
      <div className="mt-3 flex gap-2"><Button size="sm" variant="outline" onClick={async () => { await base44.entities.Testimonial.update(item.id, { pinned: !item.pinned }); load(); }} className="border-white/15 bg-transparent text-white hover:bg-white/10"><Pin className="mr-1.5 w-3.5 h-3.5" />{item.pinned ? "Pinned" : "Pin to profile"}</Button><Button size="sm" variant="ghost" onClick={async () => { await base44.entities.Testimonial.delete(item.id); load(); }} className="text-white/50 hover:text-rose-300"><Trash2 className="w-3.5 h-3.5" /></Button></div>
    </div>)}</div>}
  </section>;
}