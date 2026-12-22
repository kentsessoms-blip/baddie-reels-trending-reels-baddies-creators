import React from "react";
import { ServiceBadge } from "@/lib/serviceIcons.jsx";
import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";

// One link row. The thumbnail is the creator's own image when they set one,
// otherwise the emoji/icon they chose. No invented artwork.
export default function LinkBlock({ link, theme, layout, onOpen }) {
  const thumb = link.custom_image || link.background_image;
  const shape = layout === "grid" ? "lp-link lp-link-grid" : layout === "card" ? "lp-link lp-link-card" : "lp-link";

  return (
    <a
      href={link.url}
      target="_blank"
      rel="noreferrer noopener"
      className={shape}
      onClick={() => onOpen?.(link)}
      style={{
        background: theme.card,
        borderColor: theme.border,
        borderRadius: `${theme.radius.radius}px`,
        color: theme.text,
      }}
    >
      {thumb ? (
        <Image src={thumb} alt="" className="lp-link-thumb" fittingType="fill" />
      ) : (
        <span className="lp-link-thumb" style={{ background: `${theme.accent}22` }} aria-hidden="true">
          <ServiceBadge link={link} size={36} />
        </span>
      )}
      <span className="lp-link-text">
        <span className="lp-link-title">{link.label}</span>
        {link.subtitle ? <span className="lp-link-sub">{link.subtitle}</span> : null}
      </span>
      {layout !== "grid" && <ArrowUpRight className="lp-link-arrow" size={16} aria-hidden="true" />}
    </a>
  );
}