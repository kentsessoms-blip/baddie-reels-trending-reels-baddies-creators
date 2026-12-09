import React, { useEffect, useState } from "react";
import { Download, QrCode, Share2, Check } from "lucide-react";
import { downloadVCard } from "@/lib/vcard";
import { toPngDataUrl } from "@/lib/qrCode";
import { t } from "@/lib/linksPage/i18n";

// Save contact, share and QR. The QR encodes this page with ?save=1, so a scan
// opens the same contact card the button downloads.
export default function SaveContact({ profile, links, pageUrl, theme, language, onSave }) {
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [qr, setQr] = useState("");

  useEffect(() => {
    if (!qrOpen) return;
    toPngDataUrl(`${pageUrl}?save=1`, { margin: 2, width: 420 }).then(setQr).catch(() => {});
  }, [qrOpen, pageUrl]);

  const save = () => {
    downloadVCard(profile, links);
    onSave?.();
  };

  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: profile.display_name, url: pageUrl }); return; } catch { return; }
    }
    try { await navigator.clipboard.writeText(pageUrl); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  };

  const downloadQr = () => {
    if (!qr) return;
    const a = document.createElement("a");
    a.href = qr;
    a.download = `${(profile.username || "contact").replace(/[^a-z0-9_-]/gi, "_")}-qr.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <>
      <div className="lp-actions">
        <button
          type="button"
          onClick={save}
          className="lp-btn lp-btn-primary"
          style={{ background: theme.accent, borderRadius: theme.radius.radius }}
        >
          <Download size={18} aria-hidden="true" /> {t(language, "save_contact")}
        </button>
        <div className="lp-btn-row">
          <button
            type="button"
            onClick={share}
            className="lp-btn lp-btn-ghost"
            style={{ borderRadius: theme.radius.radius, color: theme.text }}
          >
            {copied ? <Check size={17} aria-hidden="true" /> : <Share2 size={17} aria-hidden="true" />}
            {copied ? t(language, "copied") : t(language, "share")}
          </button>
          <button
            type="button"
            onClick={() => setQrOpen(true)}
            className="lp-btn lp-btn-ghost"
            style={{ borderRadius: theme.radius.radius }}
          >
            <QrCode size={18} aria-hidden="true" /> QR
          </button>
        </div>
      </div>

      {qrOpen && (
        <div className="lp-qr-backdrop" role="dialog" aria-modal="true" onClick={() => setQrOpen(false)}>
          <div className="lp-qr-card" onClick={(event) => event.stopPropagation()}>
            <p className="lp-qr-title">{t(language, "scan_save")}</p>
            {qr ? <img src={qr} alt="QR code that opens this contact card" /> : <div style={{ height: 220 }} />}
            <button type="button" className="lp-qr-close" onClick={downloadQr}>{t(language, "download_qr")}</button>
            <button type="button" className="lp-qr-close" onClick={() => setQrOpen(false)}>{t(language, "close")}</button>
          </div>
        </div>
      )}
    </>
  );
}