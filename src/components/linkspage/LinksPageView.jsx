import React from "react";
import { BadgeCheck, MapPin } from "lucide-react";
import { Image } from "@/components/ui/image";
import { resolveTheme, backgroundStyle } from "@/lib/linksPage/themes";
import { parseEmbed, socialKey } from "@/lib/linksPage/embeds";
import { t } from "@/lib/linksPage/i18n";
import { linkPageUrl } from "@/lib/linksPage/url";
import LinkBlock from "./LinkBlock";
import EmbedFrame from "./EmbedFrame";
import SocialRow from "./SocialRow";
import SaveContact from "./SaveContact";
import BookingSection from "@/components/booking/BookingSection";
import "@/components/linkspage/linkspage.css";

// The public Links Page. One data pass, no app chrome, no invented content:
// every element comes from the creator's own record.
export default function LinksPageView({ profile, links = [], settings, onOpen, onContactSave, preview = false }) {
  const theme = resolveTheme(settings, profile);
  const language = settings?.language || "en";
  const layout = settings?.layout || "stack";
  const bg = backgroundStyle(settings, theme);
  const pageUrl = linkPageUrl(profile.username);

  const visible = links
    .filter((link) => link.enabled !== false && link.category !== "reel" && link.category !== "promo")
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const socials = visible
    .map((link) => ({ ...link, key: socialKey(link.url) }))
    .filter((link) => link.key);

  const chip = settings?.chip_text || profile.location || "";
  const isHero = layout === "hero";
  const heroUrl = settings?.hero_url || (isHero ? profile.cover_url : "");
  const heroIsVideo = settings?.hero_type === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(heroUrl || "");

  return (
    <div
      className="lp"
      style={{
        ...bg,
        color: theme.text,
        fontFamily: theme.fonts.body,
      }}
    >
      {settings?.background_type === "photo" && settings?.background_url ? (
        <>
          <img className="lp-bg-photo" src={settings.background_url} alt="" />
          <div className="lp-bg-scrim" style={{ background: "rgba(6,6,8,0.72)" }} />
        </>
      ) : null}

      {isHero && heroUrl ? (
        <div className="lp-hero">
          {heroIsVideo ? (
            <video src={heroUrl} autoPlay muted loop playsInline />
          ) : (
            <Image src={heroUrl} alt="" className="lp-hero-img" fittingType="fill" />
          )}
          <div className="lp-hero-shade" />
        </div>
      ) : null}

      <div className="lp-shell">
        <header style={{ textAlign: "center" }}>
          {profile.photo_url ? (
            <Image
              src={profile.photo_url}
              alt={profile.display_name}
              className="lp-avatar"
              fittingType="fill"
              style={{
                width: 92,
                height: 92,
                borderRadius: "999px",
                margin: "0 auto",
                display: "block",
                objectFit: "cover",
                boxShadow: `0 0 0 3px ${theme.accent}`,
              }}
            />
          ) : (
            <div
              style={{
                width: 92,
                height: 92,
                borderRadius: "999px",
                margin: "0 auto",
                display: "grid",
                placeItems: "center",
                background: `${theme.accent}26`,
                boxShadow: `0 0 0 3px ${theme.accent}`,
                fontSize: 30,
                fontWeight: 800,
              }}
            >
              {(profile.display_name || profile.username || "B").slice(0, 1).toUpperCase()}
            </div>
          )}

          <h1 className="lp-name" style={{ fontFamily: theme.fonts.heading, fontSize: 26 }}>
            {profile.display_name || profile.username}
            {profile.verified === true ? (
              <BadgeCheck size={20} style={{ color: theme.accent }} aria-label="Verified" />
            ) : null}
          </h1>

          <p style={{ margin: "4px 0 0", fontSize: 13, opacity: 0.6 }}>@{profile.username}</p>

          {profile.bio ? (
            <p style={{ margin: "12px auto 0", maxWidth: 420, fontSize: 14, lineHeight: 1.6, opacity: 0.86 }}>
              {profile.bio}
            </p>
          ) : null}

          {chip ? (
            <span className="lp-chip" style={{ color: theme.accent, borderColor: `${theme.accent}66` }}>
              <MapPin size={12} aria-hidden="true" /> {chip}
            </span>
          ) : null}

          <SocialRow items={socials} theme={theme} onOpen={onOpen} />
        </header>

        <SaveContact
          profile={profile}
          links={visible}
          pageUrl={pageUrl}
          theme={theme}
          language={language}
          onSave={onContactSave}
        />

        <p className="lp-section-label">{t(language, "links")}</p>

        {visible.length === 0 ? (
          <p style={{ fontSize: 13, opacity: 0.5 }}>{t(language, "no_links")}</p>
        ) : (
          <div className={`lp-links ${layout === "grid" ? "lp-links-grid" : ""}`}>
            {visible.map((link) => {
              const embed = parseEmbed(link.url);
              if (embed) return <EmbedFrame key={link.id} embed={embed} />;
              return <LinkBlock key={link.id} link={link} theme={theme} layout={layout} onOpen={onOpen} />;
            })}
          </div>
        )}

        <BookingSection profile={profile} dark={theme.dark} theme={theme.accent} />

        <footer className="lp-foot">
          <a href="/" rel="noreferrer">{t(language, "powered")}</a>
        </footer>
      </div>
    </div>
  );
}