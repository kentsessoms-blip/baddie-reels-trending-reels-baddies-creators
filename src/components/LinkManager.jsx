import React, { useEffect, useState } from "react";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { base44 } from "@/api/base44Client";
import useMobileRefresh from "@/hooks/useMobileRefresh";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { GripVertical, LockKeyhole, Pencil, Plus, Radio, Sparkles, Star, Trash2, Wand2, X, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
import AddLinkPanel from "@/components/AddLinkPanel";
import LinkBackgroundEditor from "@/components/LinkBackgroundEditor";

const isProProfile = (profile) => !!profile && (profile.is_pro === true || profile.membership_comped === true || profile.subscription_status === "active" || (!!profile.subscription_plan && profile.subscription_plan !== "free"));

function ProBadge() {
  return <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-500/15 px-2 py-0.5 text-[10px] font-bold text-fuchsia-300"><LockKeyhole className="h-3 w-3" /> Pro</span>;
}

function PromoForm({ onSave, onClose }) {
  const [draft, setDraft] = useState({ promo_headline: "", promo_supporting_line: "", promo_button_label: "Say hi", promo_button_action: "contact", promo_button_url: "" });
  const update = (field, value) => setDraft((current) => ({ ...current, [field]: value }));
  const submit = (event) => {
    event.preventDefault();
    if (!draft.promo_headline.trim() || !draft.promo_button_label.trim() || (draft.promo_button_action === "url" && !draft.promo_button_url.trim())) return;
    onSave(draft);
  };
  return <form onSubmit={submit} className="space-y-3 rounded-2xl border border-fuchsia-400/25 bg-fuchsia-500/10 p-4">
    <div className="flex items-center justify-between"><div className="flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4 text-fuchsia-300" /> New promo card</div><button type="button" onClick={onClose}><X className="h-4 w-4 text-white/50" /></button></div>
    <input required value={draft.promo_headline} onChange={(e) => update("promo_headline", e.target.value)} placeholder="Headline" className="w-full rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-sm" />
    <input value={draft.promo_supporting_line} onChange={(e) => update("promo_supporting_line", e.target.value)} placeholder="Supporting line (optional)" className="w-full rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-sm" />
    <input required value={draft.promo_button_label} onChange={(e) => update("promo_button_label", e.target.value)} placeholder="Button label" className="w-full rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-sm" />
    <select value={draft.promo_button_action} onChange={(e) => update("promo_button_action", e.target.value)} className="w-full rounded-lg border border-white/10 bg-[#15121a] px-3 py-2 text-sm"><option value="contact">Open contact form</option><option value="url">Open custom URL</option></select>
    {draft.promo_button_action === "url" && <input required type="url" value={draft.promo_button_url} onChange={(e) => update("promo_button_url", e.target.value)} placeholder="https://..." className="w-full rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-sm" />}
    <Button type="submit" size="sm" className="bg-fuchsia-500 hover:bg-fuchsia-400">Add promo card</Button>
  </form>;
}

export default function LinkManager({ profileId, profile, entitlement }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [liveSavingId, setLiveSavingId] = useState(null);
  const isPro = isProProfile(profile);
  const isPremium = !!entitlement?.premium;
  const FREE_SOCIAL_CAP = 5;
  const socialLinks = links.filter((l) => l.category === "social" && l.enabled !== false);
  const socialCount = socialLinks.length;
  const hiddenSocialIds = new Set();
  if (!isPremium && socialCount > FREE_SOCIAL_CAP) {
    const sorted = [...socialLinks].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    sorted.slice(FREE_SOCIAL_CAP).forEach((l) => hiddenSocialIds.add(l.id));
  }
  // Vibes are managed in the My BaddieVibes panel, never as ordinary link rows here.
  const load = async () => { setLoading(true); try { const records = await base44.entities.BaddieLink.filter({ profile_id: profileId }, "order", 200); setLinks((records || []).filter((link) => link.category !== "reel")); } finally { setLoading(false); } };
  useMobileRefresh(load, !!profileId && !adding && !editingId && !promoOpen);
  useEffect(() => { load(); }, [profileId]);
  // Optimistic: show the change immediately, keep it if the server agrees and
  // put the previous row back with a toast when it doesn't.
  const save = async (link, changes) => {
    const previous = links;
    setLinks((items) => items.map((item) => item.id === link.id ? { ...item, ...changes } : item));
    try {
      const updated = await base44.entities.BaddieLink.update(link.id, changes);
      setLinks((items) => items.map((item) => item.id === link.id ? { ...item, ...changes, ...(updated || {}) } : item));
      return true;
    } catch {
      setLinks(previous);
      toast({ title: "That change didn't save", description: "Your link was restored. Please try again.", variant: "destructive" });
      return false;
    }
  };
  const toggleLive = async (link) => {
    setLiveSavingId(link.id);
    try {
      const saved = await save(link, { is_live: !link.is_live });
      if (saved) toast({ title: link.is_live ? "LIVE ended" : "Link is LIVE", description: link.is_live ? "The link is back in its usual position." : "Your link now appears first on your profile." });
    } finally { setLiveSavingId(null); }
  };
  const remove = async (link) => {
    const previous = links;
    setLinks((items) => items.filter((item) => item.id !== link.id));
    try {
      await base44.entities.BaddieLink.delete(link.id);
    } catch {
      setLinks(previous);
      toast({ title: "Link wasn't removed", description: "It is back in your list. Please try again.", variant: "destructive" });
    }
  };
  const addPromo = async (draft) => {
    const created = await base44.entities.BaddieLink.create({ profile_id: profileId, category: "promo", label: draft.promo_headline.trim(), ...draft, enabled: true, featured: false, order: links.length });
    setLinks((items) => [...items, created]); setPromoOpen(false);
  };
  const onDragEnd = async ({ source, destination }) => {
    if (!destination || source.index === destination.index) return;
    const previous = links;
    const next = [...links]; const [moved] = next.splice(source.index, 1); next.splice(destination.index, 0, moved);
    setLinks(next);
    try {
      await base44.entities.BaddieLink.bulkUpdate(next.map((link, index) => ({ id: link.id, order: index })));
    } catch {
      setLinks(previous);
      toast({ title: "New order wasn't saved", description: "Your links were put back. Please try again.", variant: "destructive" });
    }
  };
  const [smart, setSmart] = useState(!!profile?.smart_links);
  const toggleSmart = async (value) => {
    const previous = smart;
    setSmart(value);
    try {
      const res = await base44.functions.invoke("saveProfile", { profileId, fields: { smart_links: value } });
      if (res.data?.error) throw new Error(res.data.error);
      toast({ title: value ? "Smart Mode on" : "Smart Mode off", description: value ? "Your most-clicked links now rise to the top." : "Your links show in the order you set." });
    } catch {
      setSmart(previous);
      toast({ title: "Smart Mode wasn't saved", description: "Your previous setting was restored.", variant: "destructive" });
    }
  };
  const blocked = () => toast({ title: "Pro feature", description: "Upgrade to Pro to add link subtitles and promo cards." });
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-white/50">Drag links and promo cards into any order.</p><div className="flex gap-2"><Button onClick={() => setAdding((open) => !open)} size="sm" className="rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500"><Plus className="mr-1 h-4 w-4" /> Add link</Button><Button onClick={() => isPro ? setPromoOpen((open) => !open) : blocked()} size="sm" variant="outline" className="rounded-full border-fuchsia-400/40 text-fuchsia-200 hover:bg-fuchsia-500/10"><Sparkles className="mr-1 h-4 w-4" /> Add promo <ProBadge /></Button><Link to="/links-studio" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 px-3 text-xs font-semibold text-white/75 hover:border-fuchsia-400/60 hover:text-white"><Wand2 className="h-4 w-4" /> Design &amp; templates</Link></div></div>
    {!isPro && <p className="text-xs text-white/45">Link subtitles and promo cards are Pro features. <a href="/pricing" className="text-fuchsia-300 hover:underline">View plans</a></p>}
    {!isPremium && socialCount > FREE_SOCIAL_CAP && (
      <div className="rounded-xl border border-fuchsia-400/25 bg-fuchsia-500/10 p-4">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-fuchsia-200"><EyeOff className="w-4 h-4" /> Free plan: 5 active social links</p>
        <p className="mt-1 text-xs text-white/60">{socialCount - FREE_SOCIAL_CAP} of your social links are hidden from your public profile. Drag to reorder — the first 5 are active. Upgrade to Premium to reactivate all your links.</p>
        <Link to="/pricing" className="mt-2 inline-block text-xs font-semibold text-fuchsia-300 hover:underline">View plans →</Link>
      </div>
    )}
    {isPremium && entitlement?.source === "trial" && socialCount > FREE_SOCIAL_CAP && (
      <div className="rounded-xl border border-fuchsia-400/20 bg-fuchsia-500/5 p-3">
        <p className="text-xs text-white/60">You have {socialCount} social links. During your Premium trial all are active. When the trial ends, only the first 5 remain active on Free. <Link to="/pricing" className="text-fuchsia-300 hover:underline">Upgrade to keep all active →</Link></p>
      </div>
    )}
    <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
      <div><p className="flex items-center gap-1.5 text-sm font-semibold"><Wand2 className="h-4 w-4 text-fuchsia-300" /> Smart Mode</p><p className="mt-0.5 text-xs text-white/50">LIVE links appear first, then Featured links. Your other links move up by clicks when Smart Mode is on.</p></div>
      <Switch checked={smart} onCheckedChange={toggleSmart} />
    </div>
    <p className="text-xs text-white/45">Use the broadcast icon on a link to mark it LIVE. Turn it off when your stream ends; LIVE status is set manually.</p>
    {adding && <AddLinkPanel profileId={profileId} order={Math.max(-1, ...links.map((link) => link.order ?? -1)) + 1} onAdded={(created) => { setLinks((items) => [...items, created]); setAdding(false); }} onClose={() => setAdding(false)} />}
    {promoOpen && <PromoForm onSave={addPromo} onClose={() => setPromoOpen(false)} />}
    {loading ? <p className="py-8 text-center text-sm text-white/45">Loading links…</p> : links.length === 0 ? <p className="py-10 text-center text-sm text-white/40">No links yet.</p> : <DragDropContext onDragEnd={onDragEnd}><Droppable droppableId="profile-links">{(provided) => <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-2">{links.map((link, index) => <Draggable key={link.id} draggableId={link.id} index={index}>{(drag) => <div ref={drag.innerRef} {...drag.draggableProps} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3">
      <button {...drag.dragHandleProps} className="text-white/35 hover:text-white"><GripVertical className="h-4 w-4" /></button>
      <div className="min-w-0 flex-1">{editingId === link.id ? <div className="space-y-2"><input defaultValue={link.category === "promo" ? link.promo_headline : link.label} onBlur={(e) => save(link, link.category === "promo" ? { promo_headline: e.target.value, label: e.target.value } : { label: e.target.value })} className="w-full rounded bg-white/10 px-2 py-1 text-sm" placeholder="Title" />{link.category === "promo" ? <><input defaultValue={link.promo_supporting_line} onBlur={(e) => save(link, { promo_supporting_line: e.target.value })} className="w-full rounded bg-white/10 px-2 py-1 text-xs" placeholder="Supporting line" /><input defaultValue={link.promo_button_label} onBlur={(e) => save(link, { promo_button_label: e.target.value })} className="w-full rounded bg-white/10 px-2 py-1 text-xs" placeholder="Button label" /><select defaultValue={link.promo_button_action || "contact"} onChange={(e) => save(link, { promo_button_action: e.target.value })} className="w-full rounded bg-[#15121a] px-2 py-1 text-xs"><option value="contact">Open contact form</option><option value="url">Open custom URL</option></select>{link.promo_button_action === "url" && <input defaultValue={link.promo_button_url} type="url" onBlur={(e) => save(link, { promo_button_url: e.target.value })} className="w-full rounded bg-white/10 px-2 py-1 text-xs" placeholder="https://..." />}</> : <><input defaultValue={link.url} onBlur={(e) => save(link, { url: e.target.value })} className="w-full rounded bg-white/10 px-2 py-1 text-xs" placeholder="URL" /><div className="relative"><input disabled={!isPro} defaultValue={link.subtitle} onBlur={(e) => isPro && save(link, { subtitle: e.target.value })} className="w-full rounded bg-white/10 px-2 py-1 text-xs disabled:opacity-40" placeholder="Subtitle (Pro)" />{!isPro && <span className="absolute right-1 top-1"><ProBadge /></span>}</div><LinkBackgroundEditor value={link.background_image} onChange={(url) => save(link, { background_image: url })} /></>}</div> : <><p className="flex items-center gap-1.5 text-sm font-medium">{link.category === "promo" ? link.promo_headline : link.label}{link.category === "promo" && <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />}{link.featured && <Star className="h-3 w-3 fill-fuchsia-400 text-fuchsia-400" />}{hiddenSocialIds.has(link.id) && <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] font-bold text-white/50">Hidden</span>}{link.is_live && <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold text-white">LIVE</span>}{link.is_18_plus && <span className="rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-bold text-rose-300">18+</span>}</p><p className="truncate text-xs text-white/40">{link.category === "promo" ? `${link.promo_button_label || "CTA"} · ${link.promo_button_action === "contact" ? "Contact form" : link.promo_button_url || "Custom URL"}` : link.subtitle || link.url}</p></>}</div>
      {link.category !== "promo" && <><button type="button" disabled={liveSavingId === link.id} onClick={() => toggleLive(link)} title={link.is_live ? "End LIVE" : "Mark LIVE"} aria-label={link.is_live ? `End LIVE for ${link.label}` : `Mark ${link.label} LIVE`} className={link.is_live ? "text-rose-400" : "text-white/40 hover:text-rose-400"}><Radio className="h-4 w-4" /></button><button type="button" title={link.featured ? "Unfeature" : "Feature"} aria-label={`${link.featured ? "Unfeature" : "Feature"} ${link.label}`} onClick={() => save(link, { featured: !link.featured })} className={link.featured ? "text-fuchsia-400" : "text-white/30"}><Star className="h-4 w-4" /></button><button type="button" title={link.is_18_plus ? "Remove 18+ flag" : "Mark 18+"} aria-label={`${link.is_18_plus ? "Remove 18+ flag for" : "Mark 18+ for"} ${link.label}`} onClick={() => save(link, { is_18_plus: !link.is_18_plus })} className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${link.is_18_plus ? "bg-rose-500 text-white" : "bg-white/10 text-white/50"}`}>18+</button></>}<button onClick={() => setEditingId(editingId === link.id ? null : link.id)} className="text-white/45 hover:text-fuchsia-300"><Pencil className="h-4 w-4" /></button><Switch checked={link.enabled} onCheckedChange={() => save(link, { enabled: !link.enabled })} /><button onClick={() => remove(link)} className="text-white/40 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
    </div>}</Draggable>)}{provided.placeholder}</div>}</Droppable></DragDropContext>}
  </div>;
}