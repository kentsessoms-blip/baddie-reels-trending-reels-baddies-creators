import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import PageNotFound from "@/lib/PageNotFound";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import LinksPageView, { usePageDesign } from "@/components/linkspage/LinksPageView";
import { downloadVCard } from "@/lib/vcard";
import { detectPlatform, detectDevice } from "@/lib/platforms";

// baddielink.me/<username> — public, no sign-in, one request for the page.
import ProfileViewCounter from '@/components/profile/ProfileViewCounter';

export default function LinksPagePublic() {
  const { username: raw } = useParams();
  const username = (raw || "").replace(/^@/, "").toLowerCase();
  return <PublicCard key={username} username={username} />;
}
function PublicCard({ username }) {
  const [state, setState] = useState({ loading: true, profile: null, links: [], settings: null });

  const settings = usePageDesign(state.profile);
  useSeoMeta({
    title: state.profile ? `${state.profile.display_name} | BaddieLink` : "BaddieLink",
    description: state.profile?.bio || "A BaddieLink page.",
    siteName: "BaddieLink",
    path: `/${username}`,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await base44.functions.invoke("getPublicProfile", {
          username,
          device_type: detectDevice(),
          referrer: document.referrer || "direct",
        });
        const data = res.data || {};
        if (cancelled) return;
        if (!data.profile || data.restricted) {
          setState({ loading: false, profile: null, links: [], settings: null });
          return;
        }
        setState({
          loading: false,
          profile: data.profile,
          links: data.links || [],
          portfolio: data.portfolio || [],
        });
      } catch {
        if (!cancelled) setState({ loading: false, profile: null, links: [], settings: null });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [username]);

  useEffect(() => {
    if (state.loading || !state.profile) return;
    if (new URLSearchParams(window.location.search).get("save") !== "1") return;
    downloadVCard(
      state.profile,
      state.links.filter(
        (l) =>
          l.enabled !== false &&
          !l.locked &&
          !l.is_18_plus &&
          (!l.access_level || l.access_level === "public"),
      ),
    );
  }, [state.loading, state.profile, state.links]);

  const trackTap = (link) => {
    if (!state.profile) return;
    base44.entities.LinkClick.create({
      profile_id: state.profile.id,
      owner_id: state.profile.created_by_id,
      link_id: link.id,
      link_label: link.label || "Link",
      link_url: link.url || "",
      platform: detectPlatform(link.url),
      device_type: detectDevice(),
      referrer: document.referrer || "direct",
    }).catch(() => {});
  };

  const trackSave = () => {
    if (!state.profile) return;
    base44.entities.LinkClick.create({
      profile_id: state.profile.id,
      owner_id: state.profile.created_by_id,
      link_id: "vcard",
      link_label: "Save contact",
      link_url: "",
      platform: "vcard",
      device_type: detectDevice(),
      referrer: document.referrer || "direct",
    }).catch(() => {});
  };

  if (state.loading) {
    return (
      <div style={{ background: "#08080a", minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <div
          style={{
            width: 32,
            height: 32,
            border: "2px solid #fa2d9b55",
            borderTopColor: "#fa2d9b",
            borderRadius: "999px",
            animation: "spin 0.8s linear infinite",
          }}
        />
      </div>
    );
  }

  if (!state.profile) return <PageNotFound />;

  return (
    <>
      <ProfileViewCounter profile={state.profile} />
      <LinksPageView
        profile={state.profile}
        links={state.links}
        settings={settings}
        portfolio={state.portfolio}
        onOpen={trackTap}
        onContactSave={trackSave}
      />
    </>
  );
}