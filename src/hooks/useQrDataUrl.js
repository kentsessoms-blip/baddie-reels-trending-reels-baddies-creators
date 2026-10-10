import { useEffect, useState } from "react";
import { toPngDataUrl } from "@/lib/qrCode";

// Shared hook: generates a QR code data URL locally from any URL string.
// No external API call. Returns { dataUrl, loading }.
export function useQrDataUrl(data, opts = {}) {
  const { margin = 2, color = "#0b0b12", background = "#ffffff", width = 400 } = opts;
  const [dataUrl, setDataUrl] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    toPngDataUrl(data, { margin, color, background, width })
      .then((d) => { if (!cancelled) { setDataUrl(d); setLoading(false); } })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [data, margin, color, background, width]);

  return { dataUrl, loading };
}