import React, { useState } from "react";
import { Copy, Share2, QrCode, Download, Smartphone, Nfc } from "lucide-react";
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
  return <section id="page-share" className="personal-page-panel personal-page-share-panel"><h2>Share My BaddiePage</h2><p>Tap, scan or send your profile.</p><div className="personal-page-share">
    <Link to="/my-tap" aria-label="Set up phone tap sharing"><Smartphone size={20} />Phone Tap</Link><Link to="/tap#how" aria-label="Learn about NFC sharing"><Nfc size={20} />NFC</Link><button onClick={() => setQr(true)}><QrCode size={20} />QR</button><button onClick={copyLink}><Copy size={20} />Copy Link</button><button onClick={share}><Share2 size={20} />Share</button>
  </div>{notice && <p role="status">{notice}</p>}<div className="personal-page-tap-offer"><Link className="personal-page-accent" to="/tap">Get a BaddieTap →</Link><p>Keychains · Phone Stickers · NFC Cards</p></div><details className="personal-page-contact-options"><summary>More sharing options</summary><p className="personal-page-url">{url}</p><button className="personal-page-button" onClick={() => downloadVCard(profile, links)}><Download size={16} />Save contact</button></details><PublicProfileQr open={qr} onClose={() => setQr(false)} url={url} displayName={profile.display_name} /></section>;
}