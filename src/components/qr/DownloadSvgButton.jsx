import React, { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";

export default function DownloadSvgButton({ qrUrl, username }) {
  const [downloading, setDownloading] = useState(false);
  const download = async () => {
    setDownloading(true);
    try {
      const svgUrl = new URL(qrUrl);
      svgUrl.searchParams.set("format", "svg");
      const response = await fetch(svgUrl.toString());
      if (!response.ok) throw new Error("QR download failed");
      const svg = await response.text();
      if (!svg.includes("<svg")) throw new Error("QR download failed");
      const file = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      const anchor = document.createElement("a");
      anchor.href = file;
      anchor.download = `${username}-baddielink-qr.svg`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(file), 1000);
    } catch {
      toast({ title: "Could not download SVG", variant: "destructive" });
    } finally {
      setDownloading(false);
    }
  };
  return <Button onClick={download} disabled={downloading} variant="outline" className="rounded-xl border-white/15 bg-transparent text-white hover:bg-white/10"><Download className="w-4 h-4" />{downloading ? "Preparing SVG…" : "Download SVG"}</Button>;
}