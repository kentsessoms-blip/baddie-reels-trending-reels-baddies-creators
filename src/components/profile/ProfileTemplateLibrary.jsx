import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";
import { LayoutTemplate } from "lucide-react";
import { PROFILE_TEMPLATES, regroupPlan, suggestedServices, templateLinkOrder } from "@/lib/profileTemplates";
import AddLinkPanel from "@/components/AddLinkPanel";
import ProfileTemplateApplyDialog from "@/components/profile/ProfileTemplateApplyDialog";
import ProfileTemplateCard from "@/components/profile/ProfileTemplateCard";
import ProfileTemplatePanel from "@/components/profile/ProfileTemplatePanel";

const isProProfile = (profile) =>
  !!profile &&
  (profile.is_pro === true ||
    profile.membership_comped === true ||
    profile.subscription_status === "active" ||
    (!!profile.subscription_plan && profile.subscription_plan !== "free"));

// The template library: choose a look, see it on your own links, apply it.
export default function ProfileTemplateLibrary({ profile, entitlement, onApplied }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(PROFILE_TEMPLATES[0].id);
  const [confirming, setConfirming] = useState(false);
  const [applying, setApplying] = useState(false);
  const [appliedId, setAppliedId] = useState(null);
  const [addService, setAddService] = useState(null);

  const load = async () => {
    const rows = await base44.entities.BaddieLink.filter({ profile_id: profile.id }, "order", 200);
    setLinks(rows || []);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    load().finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [profile?.id]);

  const template = PROFILE_TEMPLATES.find((item) => item.id === selectedId) || PROFILE_TEMPLATES[0];
  const premium = !!entitlement?.premium;
  const isLocked = (item) => !!item.pro && !premium && !isProProfile(profile);
  const plan = useMemo(() => regroupPlan(links, template), [links, template]);
  const previewLinks = useMemo(() => templateLinkOrder(links, template), [links, template]);
  const suggestions = useMemo(() => suggestedServices(template, links).slice(0, 9), [template, links]);

  const apply = async () => {
    setApplying(true);
    try {
      // The theme goes through saveProfile first — that is the write the server
      // can refuse (entitlement or validation), and links are only re-grouped
      // once the look is actually saved.
      const res = await base44.functions.invoke("saveProfile", {
        profileId: profile.id,
        fields: { ...template.style, smart_links: false },
      });
      if (plan.updates.length) await base44.entities.BaddieLink.bulkUpdate(plan.updates);
      await load();
      onApplied?.(res.data?.profile);
      setAppliedId(template.id);
      setConfirming(false);
      toast({
        title: `${template.label} applied`,
        description: plan.updates.length
          ? `${plan.total} links grouped into ${plan.sections.filter((section) => section.count).length} sections.`
          : "Your theme is set. The sections appear as you add links.",
      });
    } catch (error) {
      toast({ title: "Could not apply template", description: error?.response?.data?.error || error.message, variant: "destructive" });
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <LayoutTemplate className="h-5 w-5 text-fuchsia-400" /> Profile templates
        </h2>
        <p className="mt-1 text-sm text-white/50">
          Choose a layout style. We apply its colors, font and buttons to your Baddie profile and file your links into its sections — your own links and photos stay yours.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="order-2 grid gap-3 sm:grid-cols-2 lg:order-1">
          {PROFILE_TEMPLATES.map((item) => (
            <ProfileTemplateCard
              key={item.id}
              template={item}
              selected={item.id === template.id}
              locked={isLocked(item)}
              applied={appliedId === item.id}
              onSelect={() => { setSelectedId(item.id); setAddService(null); }}
            />
          ))}
        </div>

        <div className="order-1 lg:order-2">
          <ProfileTemplatePanel
            profile={profile}
            links={previewLinks}
            template={template}
            plan={plan}
            locked={isLocked(template)}
            applying={applying}
            loading={loading}
            applied={appliedId === template.id}
            suggestions={suggestions}
            onApply={() => setConfirming(true)}
            onAddService={setAddService}
          />
        </div>
      </div>

      {addService && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="mb-3 text-xs uppercase tracking-widest text-white/30">
            Add {addService.label} · {addService.group_title}
          </p>
          <AddLinkPanel
            profileId={profile.id}
            order={links.length}
            initialService={addService.key}
            onAdded={async () => { setAddService(null); await load(); }}
            onClose={() => setAddService(null)}
          />
        </div>
      )}

      <ProfileTemplateApplyDialog
        open={confirming}
        onOpenChange={setConfirming}
        template={template}
        plan={plan}
        premium={premium}
        applying={applying}
        onConfirm={apply}
      />
    </div>
  );
}