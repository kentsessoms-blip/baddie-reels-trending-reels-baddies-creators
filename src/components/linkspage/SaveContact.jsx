import React, { useState, useEffect, useRef } from "react";
import { Bookmark, Check, Download, MessageCircle, Share2, UserPlus } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { base44 } from "@/api/base44Client";
import { downloadVCard } from "@/lib/vcard";
import { t } from "@/lib/linksPage/i18n";
import FollowButton from "@/components/FollowButton";
import VisitorContactForm from "@/components/VisitorContactForm";

export function ProfileCode({ pageUrl, name, username, lang, close }) {
  const [qr, setQr] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    import("@/lib/qrCode")
      .then((m) => m.toPngDataUrl(pageUrl, { width: 1024, margin: 4 }))
      .then((src) => {
        if (active) setQr(src);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [pageUrl]);
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="bc-modal bc-code">
        <DialogTitle>{name}</DialogTitle>
        <DialogDescription>@{username}</DialogDescription>
        {qr ? <img alt={"QR • " + pageUrl} src={qr} /> : <p role="status">{failed ? pageUrl : "…"}</p>}
        {qr && (
          <a download={username + "-BaddieLink.png"} href={qr}>
            <Download size={18} />
            {t(lang, "download_qr")}
          </a>
        )}
        <button type="button" onClick={close}>
          {t(lang, "close")}
        </button>
      </DialogContent>
    </Dialog>
  );
}

function Message({ profile, links, viewer, close, lang }) {
  const [body, setBody] = useState("");
  const [status, setStatus] = useState("");
  const token = useRef("");
  async function send(event) {
    event.preventDefault();
    if (!body.trim() || status === "sending") return;
    setStatus("sending");
    try {
      token.current ||= crypto.randomUUID();
      const { data } = await base44.functions.invoke("sendDirectMessage", {
        target_profile_id: profile.id,
        body: body.trim(),
        client_token: token.current,
      });
      setStatus(data?.message?.id || data?.ok ? "sent" : data?.error || "error");
    } catch (error) {
      setStatus(error.response?.data?.error || "error");
    }
  }
  const guestAllowed =
    profile.show_contact_form !== false &&
    !profile.adults_only &&
    !profile.is_age_restricted &&
    !profile.requires_verified_age;
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="bc-modal">
        <DialogTitle>
          {t(lang, "message")} @{profile.username}
        </DialogTitle>
        <DialogDescription>
          {viewer ? "Direct messages are available between followers." : "Sign in for a direct message."}
        </DialogDescription>
        {!viewer ? (
          <>
            <button className="bc-send" onClick={() => base44.auth.redirectToLogin(window.location.href)}>
              Sign in
            </button>
            {guestAllowed && <VisitorContactForm profile={profile} links={links} theme="#ff5db1" dark />}
          </>
        ) : status === "sent" ? (
          <p role="status">Message sent</p>
        ) : (
          <form className="bc-form" onSubmit={send}>
            <textarea
              required
              maxLength={1000}
              rows={5}
              disabled={status === "sending"}
              aria-label={t(lang, "message")}
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                setStatus("");
                token.current = "";
              }}
            />
            {status && status !== "sending" && (
              <p role="alert">
                {status === "not_following"
                  ? "Follow this creator before messaging."
                  : status === "messaging_closed"
                    ? "Messaging is unavailable."
                    : "Message could not be sent. Try again."}
              </p>
            )}
            <button className="bc-send" disabled={!body.trim() || status === "sending"}>
              {status === "sending" ? "Sending…" : "Send message"}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function SaveContact({ profile, links, pageUrl, language: lang, onSave, viewer, preview }) {
  const [compose, setCompose] = useState(false);
  const [feedback, setFeedback] = useState("");
  const self = !preview && viewer?.id && viewer.id === profile.created_by_id;
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  function notify(value) {
    clearTimeout(timer.current);
    setFeedback(value);
    timer.current = setTimeout(() => setFeedback(""), 2500);
  }
  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: profile.display_name, url: pageUrl });
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(pageUrl);
      notify("copied");
    } catch {
      window.prompt("Copy profile link", pageUrl);
    }
  }
  return (
    <>
      <div className="bc-actions">
        {preview ? (
          <button disabled>
            <UserPlus />
            Follow
          </button>
        ) : (
          <FollowButton
            profile={profile}
            viewer={viewer}
            variant="card"
            labels={{ follow: t(lang, "follow"), following: t(lang, "following") }}
          />
        )}
        {!self && (
          <button type="button" disabled={preview} onClick={() => setCompose(true)}>
            <MessageCircle />
            {t(lang, "message")}
          </button>
        )}
        <button type="button" onClick={share}>
          {feedback === "copied" ? <Check /> : <Share2 />}
          {t(lang, feedback === "copied" ? "copied" : "share")}
        </button>
        <button
          type="button"
          aria-label={t(lang, "save_contact")}
          onClick={() => {
            downloadVCard(profile, links);
            onSave?.();
            notify("saved");
          }}
        >
          {feedback === "saved" ? <Check /> : <Bookmark />}
          {t(lang, feedback === "saved" ? "saved" : "save")}
        </button>
      </div>
      {compose && <Message {...{ profile, links, viewer, lang }} close={() => setCompose(false)} />}
    </>
  );
}
