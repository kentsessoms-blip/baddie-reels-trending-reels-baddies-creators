import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/AuthContext";
import { selectPublicReels } from "@/lib/premiumDiscovery";
import { reelCall } from "@/lib/reels";
import { useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import PageNotFound from "@/lib/PageNotFound";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import LinksPageView from "@/components/linkspage/LinksPageView";
import { downloadVCard } from "@/lib/vcard";
import { detectPlatform, detectDevice } from "@/lib/platforms";

// baddielink.me/<username> — public, no sign-in, one request for the page.
export default function LinksPagePublic() {
  const { username: raw } = useParams();
  const username = (raw || "").replace(/^@/, "").toLowerCase();
  const { user } = useAuth();
  const [state, setState] = useState({ loading: true, profile: null, links: [], settings: null });

  const publicProfileReady = !state.loading && state.profile?.username?.toLowerCase() === username;
  const reelsQuery = useQuery({
    queryKey: ["public-link-page-reels", username, user?.id || "guest"],
    queryFn: () => reelCall("getReelsFeed", { search: username }),
    enabled: !!publicProfileReady,
    staleTime: 30000, retry: false,
  });
  const publicReels = selectPublicReels(reelsQuery.data, username);

  useSeoMeta({
    title: publicProfileReady ? `${state.profile.display_name || state.profile.username} | BaddieLink` : "BaddieLink",
    description: (publicProfileReady && state.profile?.bio) || "A BaddieLink page.",
    siteName: "BaddieLink",
    image: undefined,
    path: `/${username}`,
    canonicalUrl: `https://baddielink.me/${encodeURIComponent(username)}`,
    robots: publicProfileReady ? undefined : "noindex, nofollow",
  });

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, profile: null, links: [], settings: null });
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
        let settings = null;
        try {
          const rows = await base44.entities.LinksPageSettings.filter({ profile_id: data.profile.id });
          const list = rows?.items || rows || [];
          settings = Array.isArray(list) && list.length ? list[0] : null;
        } catch { settings = null; }
        if (cancelled) return;
        setState({ loading: false, profile: data.profile, links: data.links || [], settings });
      } catch {
        if (!cancelled) setState({ loading: false, profile: null, links: [], settings: null });
      }
    })();
    return () => { cancelled = true; };
  }, [username, user?.id]);

  useEffect(() => {
    if (state.loading || !state.profile) return;
    if (new URLSearchParams(window.location.search).get("save") !== "1") return;
    downloadVCard(state.profile, state.links);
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

  if (state.loading || (state.profile && !publicProfileReady)) {
    return (
      <div style={{ background: "#08080a", minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <div style={{ width: 32, height: 32, border: "2px solid #ff149355", borderTopColor: "#ff1493", borderRadius: "999px", animation: "spin 0.8s linear infinite" }} />
      </div>
    );
  }

  if (!state.profile) return <PageNotFound />;

  return (
    <LinksPageView
      profile={state.profile}
      links={state.links}
      publicReels={publicReels}
      settings={state.settings}
      onOpen={trackTap}
      onContactSave={trackSave}
    />
  );
}
