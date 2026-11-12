import React, { useEffect } from "react";
import { Share2, X } from "lucide-react";
import { Image } from "@/components/ui/image";
import { toast } from "@/components/ui/use-toast";

// One project, opened large over a backdrop tinted with that photo's own colour.
// Escape and a backdrop tap both close it; share uses the native share sheet and
// falls back to copying the page link.
export default function PortfolioLightbox({ item, color, onClose }) {
  useEffect(() => {
    if (!item) return;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  if (!item) return null;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: item.title, text: item.description || item.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast({ title: "Link copied" });
      }
    } catch {
      /* the visitor dismissed the share sheet */
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-8"
      style={{ backgroundColor: color || "#0b0b12" }}
    >
      <div className="absolute right-4 top-4 z-10 flex gap-2 sm:right-7 sm:top-7">
        <button type="button" onClick={share} aria-label="Share this project" className="grid h-10 w-10 place-items-center rounded-full bg-black/75 text-white transition hover:bg-black/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          <Share2 className="h-4 w-4" />
        </button>
        <button type="button" onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full bg-black/75 text-white transition hover:bg-black/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="flex h-full w-full max-w-4xl flex-col items-center justify-center gap-4">
        <Image src={item.image_url} alt={item.title} fittingType="fit" className="h-[min(70vh,640px)] w-full" />
        <div className="max-w-xl text-center text-white">
          {item.category && <p className="text-[10px] font-bold uppercase tracking-[0.18em] opacity-80">{item.category}</p>}
          <p className="mt-1 font-serif text-xl font-semibold">{item.title}</p>
          {item.description && <p className="mt-1 text-sm opacity-85">{item.description}</p>}
          {item.link_url && (
            <a href={item.link_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-semibold underline">
              Open project
            </a>
          )}
        </div>
      </div>
    </div>
  );
}