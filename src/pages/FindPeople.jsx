import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BadgeCheck, Check, ChevronRight, Contact, Copy, GraduationCap, Link2, Loader2, QrCode, Search, Share2, UserPlus, UsersRound, X, Facebook, ShieldCheck } from "lucide-react";
import BaddieBrand from "@/components/brand/BaddieBrand";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { useQrDataUrl } from "@/hooks/useQrDataUrl";
import { profileUrl, PROFILE_BASE_URL } from "@/lib/profileUrl";
import { filterPeople, loadPeopleDirectory, PEOPLE_PATH, publicHandle } from "@/lib/peopleDirectory.mjs";
import "./find-people.css";

// College identifiers are identical to the existing HBCU collection routes.
// The server applies its own college feature flag and verified-school check.
const COLLEGES = [
  ["howard","Howard University"],["spelman","Spelman College"],["morehouse","Morehouse College"],
  ["famu","Florida A&M University"],["ncat","North Carolina A&T"],["hampton","Hampton University"],
  ["clark-atlanta","Clark Atlanta University"],["tennessee-state","Tennessee State University"],
  ["jackson-state","Jackson State University"],["southern","Southern University"],
  ["prairie-view","Prairie View A&M"],["norfolk-state","Norfolk State University"],
  ["morgan-state","Morgan State University"],["winston-salem-state","Winston-Salem State University"],
  ["north-carolina-central","North Carolina Central"],["alabama-state","Alabama State University"],
  ["alabama-am","Alabama A&M University"],["grambling","Grambling State University"],
];

function Avatar({ card }) {
  const [failed, setFailed] = useState(false);
  return <span className="fp-avatar">
    {card.photo_url && !failed
      ? <img alt="" src={card.photo_url} loading="lazy" onError={() => setFailed(true)} />
      : <span aria-hidden="true">{String(card.display_name || card.username || "B").slice(0,1).toUpperCase()}</span>}
  </span>;
}
function ShareCard({ url, label }) {
  const { dataUrl, loading } = useQrDataUrl(url, { margin: 4, color: "#111116", background: "#ffffff", width: 440 });
  const [message, setMessage] = useState("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setMessage("Link copied."); }
    catch { setMessage("Select and copy the link below."); }
  };
  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: label, url }); }
      catch (error) { if (error?.name !== "AbortError") await copy(); }
    } else await copy();
  };
  return <div className="fp-share">
    <div className="fp-qr">{dataUrl ? <img src={dataUrl} alt={`QR code for ${label}`} /> : <span>{loading ? "Preparing QR…" : "QR unavailable — copy the link instead."}</span>}</div>
    <input aria-label="Shareable link" readOnly value={url} onFocus={event => event.target.select()} />
    <div className="fp-share-actions"><button type="button" onClick={copy}><Copy size={17}/> Copy link</button><button type="button" onClick={share}><Share2 size={17}/> Share</button></div>
    {message && <p role="status">{message}</p>}
  </div>;
}
function PersonCard({ card, following, busy, onFollow, onShare, signedIn, destination }) {
  const handle = card.username;
  return <article className="fp-person">
    <Link className="fp-person-info" to={`/profile/${encodeURIComponent(handle)}${destination ? `?tab=${destination}` : ''}`} aria-label={`View ${card.display_name || handle}'s ${destination === 'media-kit' ? 'media kit' : destination || 'profile'}`}>
      <Avatar card={card}/>
      <span className="fp-person-copy"><strong>{card.display_name || handle}{card.verified && <BadgeCheck size={16} aria-label="Verified BaddieLink member"/>}</strong><small>@{handle}</small></span>
    </Link>
    <button type="button" className="fp-share-icon" aria-label={`Share profile @${handle}`} onClick={() => onShare(handle)}><Share2 size={17}/></button>
    <button type="button" className={`fp-follow${following ? " on" : ""}`} aria-label={signedIn ? `${following ? "Unfollow" : "Follow"} @${handle}` : `Sign in to follow @${handle}`} aria-pressed={following} disabled={busy} onClick={() => onFollow(card)}>{busy ? <Loader2 className="fp-spin" size={17}/> : following ? <Check size={16}/> : <UserPlus size={16}/>}{following ? "Following" : "Follow"}</button>
  </article>;
}

export default function FindPeople({ destination }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("all");
  const [college, setCollege] = useState("");
  const [changes, setChanges] = useState({});
  const [busy, setBusy] = useState({});
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState(null);
  const [qrInput, setQrInput] = useState("");
  const inputRef = useRef(null);
  const resultsRef = useRef(null);
  const activeCollege = mode === "college" ? college : "";
  const returnTo = location.pathname + location.search;
  useSeoMeta({ title: "Find People | BaddieLink", description: "Find approved BaddieLink creators, follow people and share your profile.", path: PEOPLE_PATH, canonicalUrl: PROFILE_BASE_URL + PEOPLE_PATH, robots: "noindex, follow" });

  const directory = useQuery({
    queryKey: ["find-people", user?.id || "guest", activeCollege, destination],
    queryFn: () => loadPeopleDirectory((name, body) => base44.functions.invoke(name, body), { collegeId: activeCollege, destination }),
    enabled: mode !== "college" || !!college,
    staleTime: 0,
    refetchOnWindowFocus: true,
    retry: false,
  });
  // Discard local follow state when the viewer changes; refresh from the server
  // when returning to this page.
  useEffect(() => { setChanges({}); setBusy({}); setError(""); }, [user?.id]);
  useEffect(() => { setChanges({}); }, [directory.dataUpdatedAt]);
  const items = useMemo(() => filterPeople(directory.data?.items, query, mode === "following", changes), [directory.data, query, mode, changes]);

  const myProfile = useQuery({
    queryKey: ["find-people-own-profile", user?.id],
    enabled: !!user?.id && dialog?.type === "qr",
    queryFn: async () => {
      const data = await base44.entities.BaddieProfile.filter({ created_by_id: user.id }, { limit: 1 });
      const row = Array.isArray(data) ? data[0] : data?.items?.[0];
      return row?.username || "";
    },
    staleTime: 30000,
    retry: false,
  });
  const choose = (next) => {
    setError(""); setQuery(""); setMode(next);
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: "start" }));
  };
  const login = () => navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`);
  const follow = async card => {
    if (!user) {
      navigate(`/login?returnTo=${encodeURIComponent(`/profile/${encodeURIComponent(card.username)}?follow=${encodeURIComponent(card.profile_id || '1')}`)}`);
      return;
    }
    const key = card.username.toLowerCase();
    if (busy[key]) return;
    setBusy(prev => ({ ...prev, [key]: true })); setError("");
    try {
      // Existing server resolves the approved public handle to a real profile
      // and uses the signed-in viewer for the Follow row. No client-side writes.
      const res = await base44.functions.invoke("toggleFollow", { username: card.username });
      if (res.data?.error || typeof res.data?.following !== "boolean") throw new Error("Follow unavailable");
      setChanges(prev => ({ ...prev, [key]: { following: res.data.following } }));
    } catch { setError("Could not update this follow. Try again."); }
    finally { setBusy(prev => ({ ...prev, [key]: false })); }
  };
  const openQr = () => { setError(""); setQrInput(""); setDialog({ type: "qr" }); };
  const openProfile = event => {
    event.preventDefault();
    const handle = publicHandle(qrInput);
    if (!handle) { setError("Enter a BaddieLink @handle or paste a valid HTTPS BaddieLink profile URL."); return; }
    setError(""); setDialog(null);
    navigate(`/profile/${encodeURIComponent(handle.toLowerCase())}`);
  };
  const closeDialog = () => { setDialog(null); setError(""); };
  const inviteUrl = PROFILE_BASE_URL + "/register";
  const actions = [
    { title: "Connect Now", desc: "Discover creators in the community", icon: UsersRound, tone: "rose", act: () => choose("all") },
    { title: "My college", desc: "Find approved HBCU campus creators", icon: GraduationCap, tone: "violet", act: () => choose("college") },
    { title: "Use QR code", desc: "Open a profile link or display your own QR", icon: QrCode, tone: "blue", act: openQr },
    { title: "Invite friends", desc: "Copy or share a BaddieLink invitation", icon: Share2, tone: "gold", act: () => setDialog({ type: "invite" }) },
    { title: "Contacts", desc: "Contact matching isn't connected", icon: Contact, tone: "green", planned: true },
    { title: "Facebook", desc: "Facebook friend matching isn't connected", icon: Facebook, tone: "blue", planned: true },
  ];
  return <div className="fp-page">
    <header className="fp-head"><Link to="/baddielink" className="fp-back" aria-label="Back to BaddieLink"><ArrowLeft size={20}/></Link><BaddieBrand to="/baddielink" suffix="Link" size="sm"/><div className="fp-head-right"><Link to={user ? "/dashboard" : "/login"}>{user ? "My Studio" : "Log in"}</Link><BaddieMenuTrigger className="fp-menu"/></div></header>
    <main className="fp-main">
      <div className="fp-hero">
        <div className="fp-kicker"><span/> YOUR COMMUNITY</div><h1>{destination === 'shop' ? 'Creator shops' : destination === 'media-kit' ? 'Creator media kits' : <>Find <em>people.</em></>}</h1>
        <p>{destination === 'shop' ? 'Browse approved creators with published storefronts.' : destination === 'media-kit' ? 'Find approved creators who have published a kit for brand collaborations.' : 'Make real connections. Discover creators, follow your favorites and find your people across BaddieLink.'}</p>
        {!destination && <Link to="/baddielink#creator-location" className="underline">Discover by city, state or country</Link>}
        <div className="fp-search" role="search"><Search size={21} aria-hidden="true"/><input ref={inputRef} value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by name or username" aria-label="Search by name or username" maxLength={80}/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); inputRef.current?.focus(); }}><X size={18}/></button>}</div>
      </div>
      <div className="fp-layout">
        <section className="fp-panel" aria-label="Ways to connect"><h2>Ways to connect</h2><div className="fp-actions">{actions.map(({ title, desc, icon: Icon, tone, act, planned }) => planned
          ? <div className="fp-action fp-planned" key={title}><span className={`fp-action-icon ${tone}`}><Icon size={22}/></span><span><strong>{title}</strong><small>{desc}</small></span><span className="fp-soon">Planned</span></div>
          : <button className="fp-action" type="button" key={title} onClick={act}><span className={`fp-action-icon ${tone}`}><Icon size={22}/></span><span><strong>{title}</strong><small>{desc}</small></span><ChevronRight size={18}/></button>)}</div>
          <div className="fp-privacy"><ShieldCheck size={19}/><span>Only approved, opted-in public profiles appear in discovery. No contacts are uploaded and no invitations are sent automatically.</span></div>
        </section>
        <section className="fp-panel fp-results" ref={resultsRef} aria-label="Creator discovery">
          <div className="fp-result-head"><div><h2>{mode === "college" ? "Campus creators" : mode === "following" ? "Following" : query ? "Search results" : "Suggested accounts"}</h2><p>Real creators who have chosen to be discoverable.</p></div></div>
          <div className="fp-tabs" role="group" aria-label="Discovery filters"><button type="button" onClick={() => choose("all")} aria-pressed={mode === "all"}>Discover</button><button type="button" onClick={() => choose("following")} aria-pressed={mode === "following"}>Following</button><button type="button" onClick={() => choose("college")} aria-pressed={mode === "college"}>My college</button></div>
          {mode === "college" && <div className="fp-college"><label htmlFor="people-college">Choose a college</label><select id="people-college" value={college} onChange={event => { setCollege(event.target.value); setQuery(""); }}><option value="">Select an HBCU</option>{COLLEGES.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select><Link to="/hbcu-baddies">Explore HBCU Baddies <ChevronRight size={14}/></Link></div>}
          {error && !dialog && <p className="fp-error" role="alert">{error}</p>}
          {mode === "following" && !user ? <div className="fp-empty"><UsersRound size={30}/><p>Sign in to see who you follow.</p><button type="button" onClick={login}>Sign in</button></div>
            : mode === "college" && !college ? <div className="fp-empty"><GraduationCap size={30}/><p>Choose your HBCU to find its approved, opted-in creators.</p></div>
            : directory.isPending || directory.isFetching ? <div role="status" className="fp-empty"><Loader2 className="fp-spin" size={27}/><p>Finding creators…</p></div>
            : directory.isError ? <div className="fp-empty" role="alert"><p>We couldn't load the directory right now.</p><button type="button" onClick={() => directory.refetch()}>Try again</button></div>
            : items.length ? <div className="fp-list">{items.map(card => <PersonCard key={card.username} card={card} following={Boolean(changes[card.username.toLowerCase()]?.following ?? card.viewer_following)} busy={Boolean(busy[card.username.toLowerCase()])} signedIn={!!user} destination={destination} onFollow={follow} onShare={handle => setDialog({ type: "share", handle })}/>)}</div>
            : <div className="fp-empty"><Search size={30}/><p>{query ? "No matching profiles in the directory." : mode === "following" ? "No followed discoverable creators to show yet." : destination === 'shop' ? 'No published storefronts to show yet.' : destination === 'media-kit' ? 'No published media kits to show yet.' : directory.data?.note || "No approved, opted-in creators to show yet."}</p>{query && <button type="button" onClick={() => setQuery("")}>Clear search</button>}{mode === "following" && <button type="button" onClick={() => choose("all")}>Discover creators</button>}</div>}
          {directory.data?.limited && <p className="fp-limit">Showing the current discovery collection. The directory is limited; it does not include every BaddieLink profile.</p>}
          {mode === "following" && user && <p className="fp-limit">Following shows discoverable creators you follow. Private profiles do not appear here.</p>}
        </section>
      </div>
    </main>
    <Dialog open={!!dialog} onOpenChange={open => { if (!open) closeDialog(); }}><DialogContent className="fp-dialog">
      <DialogTitle>{dialog?.type === "qr" ? "Use QR code" : dialog?.type === "invite" ? "Invite friends" : dialog?.type === "share" ? "Share profile" : "Share"}</DialogTitle>
      <DialogDescription>{dialog?.type === "qr" ? "Scan with your device's camera app or paste a BaddieLink profile link. We never access your camera or contacts." : "You choose how and with whom to share. Nothing is sent automatically."}</DialogDescription>
      {dialog?.type === "qr" && <>
        <form className="fp-open-profile" onSubmit={openProfile}><label htmlFor="fp-qr-input">BaddieLink handle or profile URL</label><input id="fp-qr-input" placeholder="@username or https://baddie.id/profile/username" value={qrInput} onChange={e => { setQrInput(e.target.value); setError(""); }}/><button type="submit"><Link2 size={17}/> Open profile</button></form>
        {error && <p className="fp-error" role="alert">{error}</p>}
        {user ? myProfile.isLoading ? <p role="status">Loading your profile…</p>
          : myProfile.data ? <><p className="fp-dialog-label">Your profile QR</p><ShareCard url={profileUrl(myProfile.data)} label={`@${myProfile.data} on BaddieLink`}/></>
          : <p>Your profile QR will appear when your profile is set up. <Link to="/dashboard" onClick={closeDialog}>Open Studio</Link></p>
          : <button className="fp-cta" type="button" onClick={login}>Sign in for your profile QR</button>}
      </>}
      {dialog?.type === "invite" && <ShareCard url={inviteUrl} label="Join BaddieLink"/>}
      {dialog?.type === "share" && <ShareCard url={profileUrl(dialog.handle)} label={`@${dialog.handle} on BaddieLink`}/>}
    </DialogContent></Dialog>
  </div>;
}