import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Sparkles, Mic, Plus, Trash2, Lock, Loader2, AlertCircle, CheckCircle2, Clock } from "lucide-react";

const LINK_SOURCES = [
  { key: "social", label: "Social links" },
  { key: "contact", label: "Contact form" },
  { key: "booking", label: "Booking / Book Me" },
  { key: "store", label: "Store" },
  { key: "payment", label: "Payment / tips" },
  { key: "promo", label: "Promo cards" },
];

export default function PersonalAIPanel({ profile, entitlement }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState(null);
  const [config, setConfig] = useState({
    enabled: false,
    assistant_name: "Jasmine",
    approved_knowledge_keys: [],
    custom_faq: [],
    permitted_link_sources: ["social", "contact"],
    collect_leads: true,
    voice_enabled: false,
    voice_provider_id: "",
  });

  const isPremium = !!entitlement?.personal_ai;

  const load = async () => {
    setLoading(true);
    try {
      const res = await base44.functions.invoke("getPersonalAIConfig", { profile_id: profile.id });
      setData(res.data);
      if (res.data?.config) setConfig(res.data.config);
    } catch {
      toast({ title: "Could not load AI settings", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [profile.id]);

  const save = async () => {
    setSaving(true);
    try {
      const res = await base44.functions.invoke("savePersonalAIConfig", {
        profile_id: profile.id,
        ...config,
      });
      if (res.data?.error) {
        toast({ title: res.data.error, variant: "destructive" });
      } else {
        toast({ title: "AI settings saved", description: "Your assistant configuration is live." });
        if (res.data?.config) setConfig(res.data.config);
      }
    } catch (e) {
      toast({ title: "Save failed", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const addFaq = () => setConfig((c) => ({ ...c, custom_faq: [...c.custom_faq, { q: "", a: "" }] }));
  const updateFaq = (i, field, val) => setConfig((c) => ({
    ...c,
    custom_faq: c.custom_faq.map((f, idx) => idx === i ? { ...f, [field]: val } : f),
  }));
  const removeFaq = (i) => setConfig((c) => ({ ...c, custom_faq: c.custom_faq.filter((_, idx) => idx !== i) }));

  const toggleSource = (key) => setConfig((c) => ({
    ...c,
    permitted_link_sources: c.permitted_link_sources.includes(key)
      ? c.permitted_link_sources.filter((s) => s !== key)
      : [...c.permitted_link_sources, key],
  }));

  if (loading) return <div className="grid place-items-center py-12"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>;

  if (!isPremium) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
        <Lock className="w-8 h-8 mx-auto text-white/30 mb-3" />
        <h3 className="text-lg font-bold">Personal AI is a Premium feature</h3>
        <p className="mt-2 text-sm text-white/60 max-w-md mx-auto">
          Upgrade to BaddieLink Premium ($10/mo) to configure your own AI assistant. Visitors ask about you; Jasmine answers only what you approve.
        </p>
        <p className="mt-4 text-xs text-white/40">Free profiles cannot enable a personal assistant.</p>
      </div>
    );
  }

  const voice = data?.voice || {};
  const readiness = voice?.readiness || {};

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2"><Sparkles className="w-5 h-5 text-fuchsia-400" /> Personal AI Assistant</h3>
            <p className="mt-1 text-sm text-white/60">Visitors ask about you. {config.assistant_name || "Jasmine"} answers only what you approve.</p>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="ai-enabled" className="text-sm text-white/70">Enabled</Label>
            <Switch id="ai-enabled" checked={config.enabled} onCheckedChange={(v) => setConfig((c) => ({ ...c, enabled: v }))} />
          </div>
        </div>
      </div>

      {/* Assistant name */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
        <Label className="text-sm font-semibold">Assistant name</Label>
        <Input
          value={config.assistant_name}
          onChange={(e) => setConfig((c) => ({ ...c, assistant_name: e.target.value.slice(0, 40) }))}
          placeholder="Jasmine"
          className="bg-white/5 border-white/15 text-white"
        />
        <p className="text-xs text-white/40">The name visitors see. Default is Jasmine.</p>
      </div>

      {/* Permitted link sources */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
        <Label className="text-sm font-semibold">What your assistant can route to</Label>
        <p className="text-xs text-white/50">Routing is not completion of bookings, payments or purchases — the assistant directs visitors to your links.</p>
        <div className="grid grid-cols-2 gap-2">
          {LINK_SOURCES.map((s) => (
            <label key={s.key} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 cursor-pointer hover:bg-white/5">
              <input
                type="checkbox"
                checked={config.permitted_link_sources.includes(s.key)}
                onChange={() => toggleSource(s.key)}
                className="accent-fuchsia-500"
              />
              <span className="text-sm text-white/80">{s.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Custom FAQ */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold">Approved FAQ</Label>
          <Button onClick={addFaq} size="sm" variant="outline" className="rounded-full border-fuchsia-400/40 text-fuchsia-200 hover:bg-fuchsia-500/10">
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Q&A
          </Button>
        </div>
        <p className="text-xs text-white/50">Your assistant answers from these approved pairs. Drafts and private content are never used.</p>
        {config.custom_faq.length === 0 && <p className="text-sm text-white/40 py-2">No FAQ yet. Add common questions visitors ask about you.</p>}
        {config.custom_faq.map((faq, i) => (
          <div key={i} className="space-y-2 rounded-lg border border-white/10 p-3 bg-black/20">
            <Input
              value={faq.q}
              onChange={(e) => updateFaq(i, "q", e.target.value)}
              placeholder="Question visitors ask"
              className="bg-white/5 border-white/15 text-white text-sm"
            />
            <Textarea
              value={faq.a}
              onChange={(e) => updateFaq(i, "a", e.target.value)}
              placeholder="Your approved answer"
              className="bg-white/5 border-white/15 text-white text-sm min-h-[60px]"
            />
            <Button onClick={() => removeFaq(i)} size="sm" variant="ghost" className="text-white/40 hover:text-red-400">
              <Trash2 className="w-3.5 h-3.5 mr-1" /> Remove
            </Button>
          </div>
        ))}
      </div>

      {/* Lead collection — saved to the owner's Contacts tab. */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Label htmlFor="ai-collect-leads" className="text-sm font-semibold">Collect visitor details</Label>
            <p className="mt-1 text-xs text-white/50">Interested visitors can leave a name, email and what they want. Leads land in your Contacts tab, marked as coming from the AI receptionist.</p>
          </div>
          <Switch id="ai-collect-leads" checked={config.collect_leads !== false} onCheckedChange={(v) => setConfig((c) => ({ ...c, collect_leads: v }))} />
        </div>
      </div>

      {/* Voice section */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Mic className="w-5 h-5 text-fuchsia-400" />
          <h4 className="text-sm font-semibold">Voice assistant</h4>
          <span className="ml-auto rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wider" style={{ background: voice.available ? "#22c55e20" : "#ffffff10", color: voice.available ? "#22c55e" : "#9a9a9e" }}>
            {voice.status_label}
          </span>
        </div>
        <p className="text-xs text-white/50">
          {voice.available
            ? "Voice is available. Visitors use your shared 20-minute monthly allowance."
            : "Voice is coming soon. AI text is available with Premium today. No unlimited voice, no automatic top-ups."}
        </p>
        {voice.available && (
          <div className="flex items-center gap-2">
            <Switch id="voice-enabled" checked={config.voice_enabled} onCheckedChange={(v) => setConfig((c) => ({ ...c, voice_enabled: v }))} disabled={!voice.available} />
            <Label htmlFor="voice-enabled" className="text-sm text-white/70">Enable voice on this profile</Label>
          </div>
        )}
        <div className="rounded-lg bg-black/20 p-3 text-xs text-white/60 space-y-1">
          <div className="flex justify-between"><span>Included monthly:</span><span className="text-white/80">{Math.floor((voice.included_seconds || 1200) / 60)} min</span></div>
          <div className="flex justify-between"><span>Used this period:</span><span className="text-white/80">{voice.used_seconds || 0}s</span></div>
          <div className="flex justify-between"><span>Remaining:</span><span className="text-fuchsia-300 font-semibold">{voice.remaining_label || "20 min"}</span></div>
          {voice.reset_at && <div className="flex justify-between"><span>Resets:</span><span className="text-white/60">{new Date(voice.reset_at).toLocaleDateString()}</span></div>}
        </div>
        <p className="text-xs text-white/40">Extra minutes must be purchased explicitly. No automatic top-ups or surprise overages.</p>
      </div>

      {/* Readiness report (owner-only) */}
      <div className="rounded-2xl border border-white/10 bg-black/30 p-5 space-y-2">
        <h4 className="text-sm font-semibold flex items-center gap-2"><AlertCircle className="w-4 h-4 text-amber-400" /> Readiness report</h4>
        <div className="space-y-1.5 text-xs">
          <ReadinessRow label="UI implemented" ok={readiness.ui_implemented} />
          <ReadinessRow label="Backend implemented" ok={readiness.backend_implemented} />
          <ReadinessRow label="Provider configured" ok={readiness.provider_configured} />
          <ReadinessRow label="Sandbox tested" ok={readiness.sandbox_tested} />
          <ReadinessRow label="Production verified" ok={readiness.production_verified} />
        </div>
        <p className="text-xs text-white/40 pt-1">Voice is not sold as working until the provider is configured and verified. AI text is available today.</p>
      </div>

      {/* Save */}
      <Button onClick={save} disabled={saving} className="w-full rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500 hover:from-fuchsia-600 hover:to-pink-600">
        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
        {saving ? "Saving..." : "Save AI settings"}
      </Button>
    </div>
  );
}

function ReadinessRow({ label, ok }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-white/60">{label}</span>
      {ok ? <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> : <Clock className="w-3.5 h-3.5 text-white/30" />}
    </div>
  );
}