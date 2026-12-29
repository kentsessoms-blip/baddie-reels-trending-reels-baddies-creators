import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Check, ExternalLink } from "lucide-react";
import DesignControls from "@/components/linkspage/studio/DesignControls";
import LinkOrderList from "@/components/linkspage/studio/LinkOrderList";
import LinksPageAnalytics from "@/components/linkspage/studio/LinksPageAnalytics";
import LinksTemplatePanel from "@/components/linkspage/studio/LinksTemplatePanel";
import { toast } from "@/components/ui/use-toast";
import LinksPageView from "@/components/linkspage/LinksPageView";
import { DEFAULT_SETTINGS, pickDesign } from "@/lib/linksPage/themes";
import { linkPageUrl } from "@/lib/linksPage/url";

export default function LinksPageStudio() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [links, setLinks] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [settingsId, setSettingsId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [templateName, setTemplateName] = useState("");
  const [savingTemplate, setSavingTemplate] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await base44.auth.me();
        const profileRes = await base44.entities.BaddieProfile.filter({ created_by_id: me.id });
        const profiles = profileRes?.items || profileRes || [];
        const own = profiles[0];
        if (!own) return;
        const linkRes = await base44.entities.BaddieLink.filter({ profile_id: own.id }, "order", 200);
        const ownLinks = (linkRes?.items || linkRes || []).filter((link) => link.category !== "reel");
        let existing = null;
        try {
          const settingsRes = await base44.entities.LinksPageSettings.filter({ profile_id: own.id, created_by_id: me.id });
          const rows = settingsRes?.items || settingsRes || [];
          existing = Array.isArray(rows) && rows.length ? rows[0] : null;
        } catch { existing = null; }
        let savedTemplates = [];
        try {
          const templateRes = await base44.entities.LinksPageTemplate.list("-created_date", 50);
          savedTemplates = templateRes?.items || templateRes || [];
        } catch { savedTemplates = []; }
        if (cancelled) return;
        setProfile(own);
        setLinks(ownLinks);
        setTemplates(savedTemplates);
        if (existing) {
          setSettingsId(existing.id);
          setSettings({ ...DEFAULT_SETTINGS, ...existing });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const sortedLinks = useMemo(
    () => [...links].sort((a, b) => (a.order || 0) - (b.order || 0)),
    [links]
  );

  const save = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      const { id, created_date, updated_date, created_by_id, profile_id, ...fields } = settings || {};
      if (settingsId) {
        await base44.entities.LinksPageSettings.update(settingsId, fields);
      } else {
        const created = await base44.entities.LinksPageSettings.create({ ...fields, profile_id: profile.id });
        setSettingsId(created.id);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
    } finally {
      setSaving(false);
    }
  };

  const move = async (index, direction) => {
    const next = [...sortedLinks];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    const reordered = next.map((link, i) => ({ ...link, order: i }));
    setLinks(reordered);
    await Promise.all(reordered.map((link) => base44.entities.BaddieLink.update(link.id, { order: link.order }).catch(() => {})));
  };

  // Drag and drop: move the block to its new slot and write the whole order.
  const reorder = async (from, to) => {
    const next = [...sortedLinks];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    const reordered = next.map((link, i) => ({ ...link, order: i }));
    setLinks(reordered);
    await Promise.all(reordered.map((link) => base44.entities.BaddieLink.update(link.id, { order: link.order }).catch(() => {})));
  };

  const edit = async (link, patch) => {
    setLinks((prev) => prev.map((row) => (row.id === link.id ? { ...row, ...patch } : row)));
    await base44.entities.BaddieLink.update(link.id, patch).catch(() => {});
  };

  const toggle = (link) => edit(link, { enabled: link.enabled === false });

  // A link block's own thumbnail. Passing no file removes it, falling back to
  // the service icon the link already has.
  const setThumbnail = async (link, file) => {
    try {
      if (!file) {
        await edit(link, { custom_image: "" });
        return;
      }
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      await edit(link, { custom_image: file_url });
    } catch {
      toast({ title: "That image didn't upload", description: "Try a JPG or PNG under 5 MB.", variant: "destructive" });
    }
  };

  const saveTemplate = async () => {
    const name = templateName.trim();
    if (!name || !profile) return;
    setSavingTemplate(true);
    try {
      const created = await base44.entities.LinksPageTemplate.create({ name, ...pickDesign(settings) });
      setTemplates((prev) => [created, ...prev]);
      setTemplateName("");
      toast({ title: "Template saved", description: `“${name}” is ready for any of your profiles.` });
    } catch {
      toast({ title: "That template didn't save", variant: "destructive" });
    } finally {
      setSavingTemplate(false);
    }
  };

  const applyTemplate = (template) => {
    setSettings((prev) => ({ ...prev, ...pickDesign(template) }));
    toast({ title: `“${template.name}” applied`, description: "Save the page to publish this look." });
  };

  const deleteTemplate = async (template) => {
    if (!window.confirm(`Delete the template “${template.name}”?`)) return;
    try {
      await base44.entities.LinksPageTemplate.delete(template.id);
      setTemplates((prev) => prev.filter((row) => row.id !== template.id));
    } catch {
      toast({ title: "That template didn't delete", variant: "destructive" });
    }
  };

  if (loading) {
    return <div className="grid min-h-screen place-items-center bg-[#07070b] text-white/50">Loading studio…</div>;
  }

  if (!profile) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#07070b] px-6 text-center text-white">
        <div>
          <h1 className="text-xl font-bold">Create your profile first</h1>
          <p className="mt-2 text-sm text-white/50">Your Links Page uses your Baddie profile handle.</p>
          <Link to="/onboarding" className="mt-5 inline-block rounded-full bg-fuchsia-500 px-5 py-2.5 text-sm font-bold">Get started</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07070b] text-white">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-fuchsia-400">BaddieLink</p>
            <h1 className="text-xl font-extrabold">Links Page</h1>
            <p className="text-xs text-white/45">@{profile.username}</p>
          </div>
          <a href={linkPageUrl(profile.username)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold">
            View page <ExternalLink size={13} />
          </a>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <section className="space-y-5">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <h2 className="mb-3 text-sm font-bold">Design</h2>
              <DesignControls settings={settings} onChange={setSettings} />
            </div>
            <LinksTemplatePanel
              templates={templates}
              name={templateName}
              onNameChange={setTemplateName}
              onSave={saveTemplate}
              onApply={applyTemplate}
              onDelete={deleteTemplate}
              saving={savingTemplate}
            />
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <h2 className="mb-3 text-sm font-bold">Link blocks</h2>
              <p className="mb-3 text-xs text-white/40">Drag the handle to reorder how they appear on your page. Tap a block's image to upload its own thumbnail.</p>
              <LinkOrderList links={sortedLinks} onReorder={reorder} onMove={move} onEdit={edit} onToggle={toggle} onThumbnail={setThumbnail} />
            </div>
            <LinksPageAnalytics />
          </section>

          <aside className="space-y-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/40">Live preview</p>
              <div className="h-[640px] overflow-y-auto rounded-xl border border-white/10">
                <LinksPageView preview profile={profile} links={sortedLinks} settings={settings} />
              </div>
            </div>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-fuchsia-500 py-3 text-sm font-bold text-white disabled:opacity-60"
            >
              {saved ? <><Check size={16} /> Saved</> : saving ? "Saving…" : "Save page"}
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}