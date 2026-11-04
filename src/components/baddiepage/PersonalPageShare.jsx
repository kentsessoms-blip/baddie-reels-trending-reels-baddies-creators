import React, { useState } from "react";
import { Copy, Share2, QrCode, Download } from "lucide-react";
import { Link } from "react-router-dom";
import PublicProfileQr from "@/components/PublicProfileQr";
import { downloadVCard } from "@/lib/vcard";

export default function PersonalPageShare({ profile, links, url }) {
  const [qr, setQr] = useState(false);
  const [notice, setNotice] = useState("");
  const copy = async () => { await navigator.clipboard.writeText(url); setNotice("Link copied"); };
  const share = async () => {
    try { if (navigator.share) await navigator.share({ title: `${profile.display_name} | BaddiePage`, url }); else await copy(); }
    catch (error) { if (error.name !== "AbortError") setNotice("Unable to share. Try copying the link."); }
  };
  const copyLink = async () => { try { await copy(); } catch { setNotice("Unable to copy. Select the page address below."); } };
  return <section className="personal-page-panel"><h2>Share My BaddiePage</h2><p>Scan or send this page.</p><div className="personal-page-share">
    <button onClick={() => setQr(true)}><QrCode size={20} />QR</button><button onClick={copyLink}><Copy size={20} />Copy link</button><button onClick={share}><Share2 size={20} />Share</button><button onClick={() => downloadVCard(profile, links)}><Download size={20} />Save contact</button>
  </div><p className="personal-page-url">{url}</p><p role="status">{notice}</p><Link className="personal-page-accent" to="/tap">Get a BaddieTap →</Link><PublicProfileQr open={qr} onClose={() => setQr(false)} url={url} displayName={profile.display_name} /></section>;
}