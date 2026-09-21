import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import CardDesigner from "@/components/CardDesigner";
import CardPreview from "@/components/CardPreview";
import AddLinkPanel from "@/components/AddLinkPanel";
import { defaultDesignData, getTier, getTemplate, PRO_PRICE } from "@/lib/cardCatalog";
import ProofReview from "@/components/ProofReview";
import { designHash, buildProductionAssets } from "@/lib/proofValidation";
import { getModelId, getTemplateSpec } from "@/lib/supplierTemplates";
import { findService } from "@/lib/baddieServices";
import { Loader2, CreditCard, Check, ArrowLeft, ArrowRight, Sparkles, Plus, ExternalLink } from "lucide-react";

const STEPS = ["Design", "Your Baddie Page", "Review & Approve", "Checkout"];

export default function CardStudio() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [design, setDesign] = useState(null);
  const [designId, setDesignId] = useState(null);
  const [savingDesign, setSavingDesign] = useState(false);
  const [approvedVersion, setApprovedVersion] = useState(null);
  const currentHash = design ? designHash(design) : null;
  const isApproved = !!(approvedVersion && currentHash && approvedVersion === currentHash);
  const [links, setLinks] = useState([]);
  const [showAddLink, setShowAddLink] = useState(false);
  const [shipping, setShipping] = useState({ name: "", phone: "", addressLine1: "", addressLine2: "", city: "", postcode: "", countryCode: "US" });
  const [addPro, setAddPro] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    (async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const tplParam = urlParams.get("template");
      const tierParam = urlParams.get("tier");
      const initialTpl = tplParam && getTemplate(tplParam) ? tplParam : "midnight-baddie";
      const initialTier = tierParam && getTier(tierParam) ? tierParam : "classic-nfc";
      try {
        const me = await base44.auth.me();
        setUser(me);
        const found = await base44.entities.BaddieProfile.filter({ created_by_id: me.id });
        if (found[0]) {
          setProfile(found[0]);
          loadLinks(found[0].id);
          try {
            const designs = await base44.entities.CardDesign.filter({ owner_id: me.id, profile_id: found[0].id }, "-updated_date", 1);
            if (designs[0] && designs[0].design_data) {
              setDesign(JSON.parse(designs[0].design_data));
              setDesignId(designs[0].id);
              if (designs[0].approved_version) setApprovedVersion(designs[0].approved_version);
            } else {
              setDesign(defaultDesignData(initialTpl, initialTier, found[0]));
            }
          } catch (e) {
            setDesign(defaultDesignData(initialTpl, initialTier, found[0]));
          }
        } else {
          setDesign(defaultDesignData(initialTpl, initialTier));
        }
      } catch (e) {
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const loadLinks = async (profileId) => {
    try {
      const list = await base44.entities.BaddieLink.filter({ profile_id: profileId }, "order", 100);
      setLinks(list);
    } catch (e) {}
  };

  const ensureProfile = async () => {
    if (profile) return profile;
    const username = (design.card_username || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (!username) throw new Error("Pick a username first");
    const existing = await base44.entities.BaddieProfile.filter({ username });
    if (existing.length) throw new Error("That handle is taken");
    const created = await base44.entities.BaddieProfile.create({
      username,
      display_name: design.card_name || username,
      theme_color: design.colors?.accent || "#ec4899",
      theme_preset: "baddie",
      background_type: "gradient",
      gradient: "linear-gradient(160deg,#ec4899,#8b5cf6)",
      button_style: "solid",
      font: "poppins",
      layout_mode: "stack",
      animation: "fade",
      dark_mode: true,
      photo_url: design.photo_url || undefined,
    });
    setProfile(created);
    return created;
  };

  const saveDesign = async () => {
    setSavingDesign(true);
    try {
      const p = await ensureProfile();
      const payload = {
        owner_id: user.id,
        profile_id: p.id,
        name: (design.card_name || "My Baddie Card"),
        template: design.template,
        card_type: design.card_type,
        tier: design.tier,
        card_name: design.card_name || "",
        card_username: design.card_username || p.username,
        card_title: design.card_title || "",
        photo_url: design.photo_url || "",
        design_data: JSON.stringify(design),
      };
      let saved;
      if (designId) {
        saved = await base44.entities.CardDesign.update(designId, payload);
      } else {
        saved = await base44.entities.CardDesign.create(payload);
        setDesignId(saved.id);
      }
      return saved;
    } catch (e) {
      toast({ title: e.message || "Failed to save design", variant: "destructive" });
      throw e;
    } finally {
      setSavingDesign(false);
    }
  };

  const handleApprove = async () => {
    setSavingDesign(true);
    try {
      const p = await ensureProfile();
      const spec = getTemplateSpec(design.tier);
      const assets = buildProductionAssets(design, spec, null);
      const hash = designHash(design);
      const payload = {
        owner_id: user.id,
        profile_id: p.id,
        name: design.card_name || "My Baddie Card",
        template: design.template,
        card_type: design.card_type,
        tier: design.tier,
        card_name: design.card_name || "",
        card_username: design.card_username || p.username,
        card_title: design.card_title || "",
        photo_url: design.photo_url || "",
        design_data: JSON.stringify(design),
        approval_status: "approved",
        approved_version: hash,
        approved_at: new Date().toISOString(),
        production_assets_front: assets.front,
        production_assets_back: assets.back,
        supplier_model_id: getModelId(design.tier) || "",
      };
      if (designId) {
        await base44.entities.CardDesign.update(designId, payload);
      } else {
        const saved = await base44.entities.CardDesign.create(payload);
        setDesignId(saved.id);
      }
      setApprovedVersion(hash);
      toast({ title: "Design approved!", description: "You can continue to checkout." });
    } catch (e) {
      toast({ title: e.message || "Approval failed", variant: "destructive" });
    } finally {
      setSavingDesign(false);
    }
  };

  const nextFromDesign = async () => {
    try {
      await saveDesign();
      setStep(1);
    } catch (e) {}
  };

  const onLinkAdded = (link) => {
    setLinks((l) => [...l, link]);
    setShowAddLink(false);
  };

  const checkout = async () => {
    if (!isApproved) {
      toast({ title: "Please review and approve your design first", variant: "destructive" });
      return;
    }
    if (!shipping.name || !shipping.addressLine1 || !shipping.city || !shipping.postcode || !shipping.countryCode) {
      toast({ title: "Add your full shipping address", variant: "destructive" });
      return;
    }
    setCheckingOut(true);
    try {
      const p = await ensureProfile();
      if (!designId) await saveDesign();
      const tier = getTier(design.tier);
      const origin = window.location.origin;
      const metadata = {
        type: "card_order",
        customer_name: design.card_name || user.full_name || "",
        handle: p.username,
        email: user.email,
        user_id: user.id,
        profile_id: p.id,
        card_design: design.template,
        tier: design.tier,
        card_type: design.card_type,
        template: design.template,
        design_id: designId || "",
        photo_url: design.photo_url || "",
        shipping_name: shipping.name,
        shipping_phone: shipping.phone || "",
        shipping_address_line1: shipping.addressLine1,
        shipping_address_line2: shipping.addressLine2 || "",
        shipping_city: shipping.city,
        shipping_postcode: shipping.postcode,
        shipping_country_code: shipping.countryCode,
        shipping_address: `${shipping.addressLine1}${shipping.addressLine2 ? ", " + shipping.addressLine2 : ""}, ${shipping.city}, ${shipping.postcode} ${shipping.countryCode}`,
        is_pro: addPro ? "true" : "false",
        approved_version: approvedVersion || "",
        supplier_model_id: getModelId(design.tier) || "",
        origin,
      };
      const res = await base44.functions.invoke("createCheckoutSession", {
        mode: "card",
        origin,
        email: user.email,
        tier: design.tier,
        addPro,
        metadata,
      });
      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        toast({ title: res.data?.error || "Checkout failed", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: e.message || "Checkout failed", variant: "destructive" });
    } finally {
      setCheckingOut(false);
    }
  };

  if (loading || !design) {
    return <div className="min-h-screen grid place-items-center bg-[#0b0b12] text-white"><Loader2 className="w-8 h-8 animate-spin text-fuchsia-400" /></div>;
  }

  const tier = getTier(design.tier);
  const total = tier.price + (addPro ? PRO_PRICE : 0);

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white">
      <header className="border-b border-white/5 sticky top-0 z-20 bg-[#0b0b12]/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png" alt="Baddie.Cards" className="h-9 w-auto rounded-full" />
          </Link>
          <Link to="/dashboard" className="text-sm text-white/60 hover:text-white">← Dashboard</Link>
        </div>
      </header>

      {/* Stepper */}
      <div className="max-w-6xl mx-auto px-5 pt-6">
        <div className="flex items-center gap-2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
                i === step ? "bg-fuchsia-500/20 border-fuchsia-500/50 text-white" : i < step ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300" : "bg-white/5 border-white/10 text-white/40"
              }`}>
                <span className="w-5 h-5 rounded-full grid place-items-center text-[10px]">{i < step ? <Check className="w-3 h-3" /> : i + 1}</span>
                {s}
              </div>
              {i < STEPS.length - 1 && <div className="w-4 h-px bg-white/15" />}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 py-6 grid lg:grid-cols-[1fr_360px] gap-8">
        {/* Left: step content */}
        <div className="order-2 lg:order-1">
          {step === 0 && (
            <>
              <h1 className="text-2xl font-bold mb-1">Design your card</h1>
              <p className="text-white/50 text-sm mb-5">Make it yours — what you see is what we make.</p>
              <CardDesigner value={design} onChange={setDesign} />
              <Button onClick={nextFromDesign} disabled={savingDesign || !design.card_username} className="w-full mt-5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 h-12">
                {savingDesign ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Continue <ArrowRight className="w-4 h-4 ml-1" /></>}
              </Button>
            </>
          )}

          {step === 1 && (
            <>
              <h1 className="text-2xl font-bold mb-1">Your Baddie Page</h1>
              <p className="text-white/50 text-sm mb-5">This is where your card sends people. Add your links.</p>

              <div className="p-4 rounded-2xl bg-gradient-to-br from-fuchsia-600/20 to-purple-700/10 border border-white/10 mb-4">
                <p className="text-xs text-white/50">Your page</p>
                <p className="font-mono text-fuchsia-300 text-sm break-all">baddie.cards/u/{design.card_username || "yourname"}</p>
                {profile && (
                  <a href={`/u/${profile.username}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-cyan-300 mt-2 hover:underline">
                    <ExternalLink className="w-3 h-3" /> Open my page
                  </a>
                )}
              </div>

              <div className="space-y-2 mb-3">
                {links.map((l) => {
                  const svc = findService(l.icon) || SERVICE_BY_LABEL(l.label);
                  return (
                    <div key={l.id} className="flex items-center gap-2.5 p-3 rounded-xl bg-white/5 border border-white/10">
                      <span className="text-base">{l.icon || svc?.emoji || "🔗"}</span>
                      <span className="text-sm flex-1 truncate">{l.label}</span>
                      <span className="text-[11px] text-white/30 truncate max-w-[160px]">{l.url}</span>
                    </div>
                  );
                })}
                {links.length === 0 && <p className="text-white/40 text-sm text-center py-4">No links yet — add your socials.</p>}
              </div>

              {showAddLink ? (
                <AddLinkPanel profileId={profile?.id} onAdded={onLinkAdded} onClose={() => setShowAddLink(false)} />
              ) : (
                profile && (
                  <Button variant="outline" onClick={() => setShowAddLink(true)} className="rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
                    <Plus className="w-4 h-4 mr-1" /> Add a link
                  </Button>
                )
              )}

              <div className="flex gap-2 mt-6">
                <Button variant="outline" onClick={() => setStep(0)} className="rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
                  <ArrowLeft className="w-4 h-4 mr-1" /> Back
                </Button>
                <Button onClick={() => setStep(2)} className="flex-1 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
                  Continue to review <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="text-2xl font-bold mb-1">Review & Approve</h1>
              <p className="text-white/50 text-sm mb-5">This is exactly what we'll make. Review every detail before you pay.</p>
              <ProofReview
                design={design}
                isApproved={isApproved}
                onApprove={handleApprove}
                onSaveDraft={saveDesign}
                onEditDesign={() => setStep(0)}
                onContinue={() => setStep(3)}
                saving={savingDesign}
              />
            </>
          )}

          {step === 3 && (
            <>
              <h1 className="text-2xl font-bold mb-1">Checkout</h1>
              <p className="text-white/50 text-sm mb-5">Pay securely — we'll manufacture and ship your card.</p>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                  <p className="text-xs uppercase tracking-widest text-white/40">Shipping (US only — more countries soon)</p>
                  <div>
                    <Label className="text-xs text-white/60">Full name</Label>
                    <Input value={shipping.name} onChange={(e) => setShipping({ ...shipping, name: e.target.value })} placeholder="Jane Doe" className="bg-white/5 border-white/10 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs text-white/60">Phone</Label>
                    <Input value={shipping.phone} onChange={(e) => setShipping({ ...shipping, phone: e.target.value })} placeholder="+1 555 123 4567" className="bg-white/5 border-white/10 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs text-white/60">Address line 1</Label>
                    <Input value={shipping.addressLine1} onChange={(e) => setShipping({ ...shipping, addressLine1: e.target.value })} placeholder="123 Main St" className="bg-white/5 border-white/10 mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs text-white/60">Address line 2 (optional)</Label>
                    <Input value={shipping.addressLine2} onChange={(e) => setShipping({ ...shipping, addressLine2: e.target.value })} placeholder="Apt 4B" className="bg-white/5 border-white/10 mt-1" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-white/60">City</Label>
                      <Input value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} placeholder="Los Angeles" className="bg-white/5 border-white/10 mt-1" />
                    </div>
                    <div>
                      <Label className="text-xs text-white/60">Postcode</Label>
                      <Input value={shipping.postcode} onChange={(e) => setShipping({ ...shipping, postcode: e.target.value })} placeholder="90001" className="bg-white/5 border-white/10 mt-1" />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-white/60">Country</Label>
                    <select value={shipping.countryCode} onChange={(e) => setShipping({ ...shipping, countryCode: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm">
                      <option value="US" className="bg-[#1a1a24]">United States</option>
                    </select>
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border transition ${addPro ? "border-fuchsia-500/50 bg-fuchsia-500/10" : "border-white/10 bg-white/5"}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-5 h-5 text-fuchsia-400" />
                      <div>
                        <p className="font-semibold text-sm">Add Baddie Pro — $9/mo</p>
                        <p className="text-white/50 text-xs">Premium themes, analytics, custom domain</p>
                      </div>
                    </div>
                    <Switch checked={addPro} onCheckedChange={setAddPro} />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-white/60">{tier.label}</span><span>${(tier.price / 100).toFixed(2)}</span></div>
                  {addPro && <div className="flex justify-between"><span className="text-white/60">Baddie Pro (monthly)</span><span>${(PRO_PRICE / 100).toFixed(2)}</span></div>}
                  <div className="flex justify-between font-bold pt-2 border-t border-white/10"><span>Total today</span><span className="text-fuchsia-300">${(total / 100).toFixed(2)}</span></div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setStep(2)} className="rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
                    <ArrowLeft className="w-4 h-4 mr-1" /> Back
                  </Button>
                  <Button onClick={checkout} disabled={checkingOut} className="flex-1 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 h-12">
                    {checkingOut ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CreditCard className="w-4 h-4 mr-1" /> Pay ${(total / 100).toFixed(2)}</>}
                  </Button>
                </div>
                <p className="text-[11px] text-white/30 text-center">Your NFC chip is programmed to baddie.cards/t/yourcode — change your profile anytime, no reprogramming.</p>
              </div>
            </>
          )}
        </div>

        {/* Right: sticky live preview */}
        <div className="order-1 lg:order-2 lg:sticky lg:top-24 h-fit">
          <p className="text-xs uppercase tracking-widest text-white/30 mb-3 text-center">Live preview</p>
          <CardPreview design={design} />
          <div className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/10 text-sm text-white/60 space-y-2">
            <p className="flex items-center gap-2"><Check className="w-4 h-4 text-fuchsia-400" /> {tier.card_type === "nfc" ? "NFC chip pre-programmed to your URL" : "Printed QR code to your URL"}</p>
            <p className="flex items-center gap-2"><Check className="w-4 h-4 text-fuchsia-400" /> Change anything later — no reprogramming</p>
            <p className="flex items-center gap-2"><Check className="w-4 h-4 text-fuchsia-400" /> Free shipping in the US</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SERVICE_BY_LABEL(label) {
  // fallback icon lookup by label
  return null;
}