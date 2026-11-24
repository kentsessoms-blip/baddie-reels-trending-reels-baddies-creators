import React from "react";
import { Heart, Mail, ShoppingBag } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function CreatorConversionSetup({ form, set }) {
  const jumpToLinks = () => document.getElementById("profile-link-actions")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <section className="space-y-3 rounded-2xl border border-fuchsia-400/20 bg-fuchsia-500/[0.06] p-5" aria-label="Grow your audience">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fuchsia-300">Grow your audience</p>
        <h2 className="mt-1 text-lg font-bold">Turn visits into followers, leads, and sales</h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-black/10 p-3">
          <Heart className="h-4 w-4 text-fuchsia-300" />
          <p className="mt-2 text-sm font-semibold">1. Grow followers</p>
          <p className="mt-1 text-xs text-white/55">Add social links. Your published Baddie Reels appear on your profile automatically.</p>
          <button type="button" onClick={jumpToLinks} className="mt-3 text-xs font-semibold text-fuchsia-300 hover:underline">Add a social link</button>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/10 p-3">
          <Mail className="h-4 w-4 text-fuchsia-300" />
          <div className="mt-2 flex items-center justify-between gap-2"><Label htmlFor="conversion-contact" className="text-sm font-semibold">2. Capture leads</Label><Switch id="conversion-contact" checked={form.show_contact_form !== false} onCheckedChange={(value) => set("show_contact_form", value)} /></div>
          <p className="mt-2 text-xs text-white/55">Show a contact form for enquiries, bookings, and potential customers.</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/10 p-3">
          <ShoppingBag className="h-4 w-4 text-fuchsia-300" />
          <p className="mt-2 text-sm font-semibold">3. Promote sales</p>
          <Input value={form.store_url || ""} onChange={(event) => set("store_url", event.target.value)} placeholder="Shop or service URL" className="mt-2 h-9 bg-white/5 border-white/10 text-xs" />
          <Input value={form.tip_url || ""} onChange={(event) => set("tip_url", event.target.value)} placeholder="Support or payment URL" className="mt-2 h-9 bg-white/5 border-white/10 text-xs" />
        </div>
      </div>
    </section>
  );
}