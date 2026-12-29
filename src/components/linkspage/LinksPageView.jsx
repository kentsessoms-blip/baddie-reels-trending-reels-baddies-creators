import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import {
  BadgeCheck,
  CalendarDays,
  Crown,
  Heart,
  Lock,
  MapPin,
  Pause,
  Play,
  QrCode,
  ShoppingBag,
} from "lucide-react";
import { Image } from "@/components/ui/image";
import { resolveTheme, backgroundStyle } from "@/lib/linksPage/themes";
import { parseEmbed, socialKey } from "@/lib/linksPage/embeds";
import { t } from "@/lib/linksPage/i18n";
import { getAnimationClass, getBackgroundStyle, FONTS } from "@/lib/profileTheme";
import { linkPageUrl } from "@/lib/linksPage/url";
import { findBookingLink } from "@/lib/bookingLink";
import LinkBlock from "./LinkBlock";
import EmbedFrame from "./EmbedFrame";
import SocialRow from "./SocialRow";
import SaveContact, { ProfileCode } from "./SaveContact";
import MediaStrip from "./MediaStrip";
import TipButton from "@/components/reelstv/tips/TipButton";
import BookingSection from "@/components/booking/BookingSection";
import "./linkspage.css";
import "./creator-card.css";

export function usePageDesign(profile) {
  return useQuery({
    queryKey: ["link-page-style", profile?.id, profile?.created_by_id],
    enabled: Boolean(profile?.id && profile.created_by_id),
    queryFn: async () => {
      const response = await base44.entities.LinksPageSettings.filter({
        profile_id: profile.id,
        created_by_id: profile.created_by_id,
      });
      const rows = response?.items || response;
      return Array.isArray(rows)
        ? rows.find((row) => row.created_by_id === profile.created_by_id) || null
        : null;
    },
    retry: false,
    staleTime: 60000,
  }).data;
}

function Cover({ src, video }) {
  const ref = React.useRef(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (motion.matches) el.pause();
      else el.play().catch(() => {});
    };
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, [src, video]);
  return (
    <div className="bc-cover">
      {src &&
        !failed &&
        (video ? (
          <video
            ref={ref}
            muted
            playsInline
            loop
            preload="metadata"
            src={src}
            onError={() => setFailed(true)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
        ) : (
          <Image
            src={src}
            alt=""
            fittingType="fill"
            focalPointY={0.38}
            fetchPriority="high"
            onError={() => setFailed(true)}
          />
        ))}
      <a href="/" className="bc-brand" aria-label="BaddieLink home">
        <Crown size={17} />
        Baddie<span>Link</span>
      </a>
      {src && video && !failed && (
        <button
          type="button"
          className="bc-play"
          aria-label={playing ? "Pause cover" : "Play cover"}
          onClick={() => (playing ? ref.current.pause() : ref.current.play().catch(() => setFailed(true)))}
        >
          {playing ? <Pause size={17} /> : <Play size={17} />}
        </button>
      )}
    </div>
  );
}

const web = (url) => typeof url === "string" && /^https?:\/\//i.test(url);
const openLink = (link) =>
  link.enabled !== false &&
  !link.locked &&
  !link.is_18_plus &&
  (!link.access_level || link.access_level === "public");

export default function LinksPageView({
  profile,
  links = [],
  settings,
  portfolio = [],
  onOpen,
  onContactSave,
  preview = false,
  hub = false,
  shareUrl,
  onShop,
}) {
  const { user } = useAuth();
  const theme = resolveTheme(settings, profile);
  const lang = settings?.language || "en";
  const layout = settings?.layout || "stack";
  const pageUrl = shareUrl || linkPageUrl(profile.username);
  const [qr, setQr] = useState(() => !preview && new URLSearchParams(location.search).get("qr") === "1");
  const [booking, setBooking] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const name = profile.display_name || profile.username;
  const rows = links
    .filter((l) => l.enabled !== false && !["reel", "promo"].includes(l.category))
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  const visible = rows.filter((l) => openLink(l) && (web(l.url) || /^(tel:|sms:|mailto:)/i.test(l.url)));
  const socials = visible.map((l) => ({ ...l, key: socialKey(l.url) })).filter((l) => l.key);
  const store = web(profile.store_url) ? profile.store_url : "";
  const offers = links.some((l) => openLink(l) && l.category === "promo" && web(l.promo_button_url));
  const appointment = findBookingLink(visible);
  const hero = settings?.hero_url || profile.cover_url || "";
  const video =
    (settings?.hero_url && settings.hero_type === "video") || /\.(mp4|webm|mov)(\?|$)/i.test(hero);
  const locationText = settings?.chip_text || profile.location;
  const image =
    settings?.background_type === "photo"
      ? settings.background_url
      : !settings && profile.background_type === "image"
        ? profile.background_url
        : null;
  const bg = !settings && ["color","gradient"].includes(profile.background_type) ? getBackgroundStyle(profile).style || backgroundStyle(settings, theme) : backgroundStyle(settings, theme);
  const solid = /^#[0-9a-f]{6}$/i.test(bg.background) ? bg.background.slice(1) : "";
  if(solid){
    const [r,g,b] = solid.match(/../g).map(x=>parseInt(x,16));
    const dark=(r*299+g*587+b*114)/1000<145;
    if(dark!==theme.dark) Object.assign(theme,{dark,text:dark?"#fff":"#17121b",card:dark?"#ffffff12":"#ffffffb0",border:dark?"#ffffff30":"#0000001f"});
  }
  const fg = image ? "#fff" : theme.text;
  const font = !settings && FONTS[profile.font]?.stack;
  const ink = image
    ? { ...theme, text: fg, dark: true, card: "rgba(0,0,0,.48)", border: "#ffffff38" }
    : theme;
  const style = {
    ...bg,
    color: fg,
    fontFamily: font || theme.fonts.body,
    "--bc-accent": theme.accent,
    "--bc-line": ink.border,
    "--bc-tile": ink.card,
    "--bc-radius": theme.radius.radius + "px",
  };
  return (
    <div
      className={"lp bc-page" + (hub ? " bc-hub" : "") + (preview ? " bc-preview" : "")}
      style={style}
      lang={lang}
    >
      {image && (
        <>
          <img src={image} className="lp-bg-photo" alt="" />
          <div className="lp-bg-scrim" />
        </>
      )}
      <div className="lp-shell">
        <Cover key={hero} src={hero} video={video} />
        <div className="bc-body">
          <header className={"bc-id " + getAnimationClass(profile)}>
            <div className="bc-portrait-row">
              <div className="bc-portrait">
                {profile.photo_url && !photoFailed ? (
                  <Image
                    src={profile.photo_url}
                    alt={name}
                    onError={() => setPhotoFailed(true)}
                    fittingType="fill"
                  />
                ) : (
                  name?.slice(0, 1).toUpperCase()
                )}
              </div>
              <button type="button" className="bc-show" onClick={() => setQr(true)}>
                <QrCode size={17} />
                {t(lang, "show_qr")}
              </button>
            </div>
            <h1 style={{ fontFamily: font || theme.fonts.heading }}>
              {name}
              {profile.verified === true && (
                <BadgeCheck aria-label="Verified" size={23} fill="var(--bc-accent)" color="white" />
              )}
            </h1>
            <div className="bc-byline">
              <b>@{profile.username}</b>
              {profile.occupation && <span>{profile.occupation}</span>}
              {locationText && (
                <span>
                  <MapPin size={13} />
                  {locationText}
                </span>
              )}
            </div>
            {profile.bio && <p>{profile.bio}</p>}
          </header>
          <SaveContact
            {...{
              profile,
              viewer: user,
              links: visible,
              pageUrl,
              language: lang,
              onSave: onContactSave,
              preview,
            }}
          />
          <SocialRow items={socials} theme={ink} onOpen={onOpen} />
          <div className="bc-commerce">
            {store ? (
              <a href={store} target="_blank" rel="noopener noreferrer">
                <ShoppingBag />
                {t(lang, "shop")}
              </a>
            ) : offers ? (
              hub ? (
                <button type="button" onClick={onShop}>
                  <ShoppingBag />
                  {t(lang, "shop")}
                </button>
              ) : (
                <a href={"/profile/" + encodeURIComponent(profile.username) + "?tab=shop"}>
                  <ShoppingBag />
                  {t(lang, "shop")}
                </a>
              )
            ) : null}
            {appointment ? (
              <a
                href={appointment.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onOpen?.(appointment)}
              >
                <CalendarDays />
                {t(lang, "book_me")}
              </a>
            ) : (
              booking && (
                <button type="button" aria-expanded={bookOpen} onClick={() => setBookOpen(!bookOpen)}>
                  <CalendarDays />
                  {t(lang, "book_me")}
                </button>
              )
            )}
            {web(profile.tip_url) ? (
              <a href={profile.tip_url} target="_blank" rel="noopener noreferrer">
                <Heart />
                {t(lang, "send_tip")}
              </a>
            ) : (
              !preview && (
                <TipButton
                  username={profile.username}
                  displayName={name}
                  viewer={user}
                  label={t(lang, "send_tip")}
                />
              )
            )}
          </div>
          {!preview && (
            <div hidden={!bookOpen && !appointment}>
              <BookingSection
                profile={profile}
                dark={ink.dark}
                theme={theme.accent}
                onAvailability={setBooking}
              />
            </div>
          )}
          <MediaStrip {...{ profile, portfolio, hub, lang, preview, viewer: user }} />
          {!hub && (
            <>
              {rows.length > 0 && (
                <>
                  <h2 className="bc-label">{t(lang, "links")}</h2>
                  <div className={"lp-links " + (layout === "grid" ? "lp-links-grid" : "")}>
                    {rows.map((link) => {
                      if (!visible.includes(link))
                        return (
                          <a
                            key={link.id}
                            className="lp-link bc-locked"
                            href={"/link/" + encodeURIComponent(profile.username)}
                          >
                            <Lock size={16} />
                            {link.label}
                          </a>
                        );
                      const embed = parseEmbed(link.url);
                      return embed ? (
                        <EmbedFrame key={link.id} embed={embed} />
                      ) : (
                        <LinkBlock key={link.id} {...{ link, theme: ink, layout, onOpen }} />
                      );
                    })}
                  </div>
                </>
              )}
              <footer className="lp-foot">
                <a href="/">{t(lang, "powered")}</a>
              </footer>
            </>
          )}
        </div>
      </div>
      {qr && (
        <ProfileCode
          pageUrl={pageUrl}
          name={name}
          username={profile.username}
          lang={lang}
          close={() => setQr(false)}
        />
      )}
    </div>
  );
}
