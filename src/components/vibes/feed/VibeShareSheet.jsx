import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Facebook, Flag, Link2, Mail, MessageCircle, MessageSquare, MoreHorizontal, Send, ThumbsDown } from "lucide-react";
import { SheetTitle } from "@/components/ui/sheet";
import { Image } from "@/components/ui/image";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";
import { reelShareUrl, reelThumbnailUrl, recordVibeShare } from "@/lib/reels";

// The reel share sheet: every destination one tap from the video, plus the two
// moderation actions and the comment bar, in the same sheet.
const CIRCLE = "grid h-[56px] w-[56px] shrink-0 place-items-center rounded-full";

export default function VibeShareSheet({ vibe, user, onAction, onClose }) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const url = reelShareUrl(vibe) || "";
  const creator = vibe?.creator || {};
  const name = creator.display_name || creator.username || "Baddie";
  const line = vibe?.title || (creator.username ? `@${creator.username}` : "");
  const thumbnail = reelThumbnailUrl(vibe) || creator.photo_url;
  const text = `${vibe?.title || "Watch this vibe"} ${url}`;
  const tally = () => { recordVibeShare(vibe, "action_sheet").catch(() => {}); };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      tally();
      toast({ title: "Link copied" });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast({ title: "Copy the link from the address bar", variant: "destructive" });
    }
  };

  const open = (href) => {
    tally();
    window.open(href, "_blank", "noopener,noreferrer");
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: name, text: vibe?.title || "Watch this vibe", url });
        tally();
        return;
      } catch {
        return;
      }
    }
    copy();
  };

  const notInterested = async () => {
    if (!user) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    setBusy(true);
    try {
      const res = await base44.functions.invoke("manageFeedPreferences", { action: "not_interested", vibe_id: vibe.id });
      if ((res?.data ?? res)?.error) throw new Error("failed");
      toast({ title: "Noted", description: "You'll see fewer vibes like this one." });
      await queryClient.invalidateQueries({ queryKey: ["public-vibes-feed"] });
      onClose?.();
    } catch {
      toast({ title: "That didn't work", description: "Please try again.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const destinations = [
    {
      key: "copy",
      label: copied ? "Copied" : "Copy link",
      className: "bg-[#2ee6a8] text-[#06231a]",
      icon: copied ? <Check size={24} /> : <Link2 size={24} />,
      onClick: copy,
    },
    {
      key: "facebook",
      label: "Facebook",
      className: "bg-[#1877f2] text-white",
      icon: <Facebook size={26} fill="currentColor" strokeWidth={0} />,
      onClick: () => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`),
    },
    {
      key: "x",
      label: "X",
      className: "bg-black text-white",
      icon: <span className="text-[22px] font-semibold leading-none">𝕏</span>,
      onClick: () => open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`),
    },
    {
      key: "messenger",
      label: "Messenger",
      className: "bg-gradient-to-br from-[#00c6ff] to-[#7b2ff7] text-white",
      icon: <Send size={24} fill="currentColor" strokeWidth={0} />,
      onClick: () => open(`fb-messenger://share/?link=${encodeURIComponent(url)}`),
    },
    {
      key: "whatsapp",
      label: "WhatsApp",
      className: "bg-[#25d366] text-white",
      icon: <MessageCircle size={26} fill="currentColor" strokeWidth={0} />,
      onClick: () => open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`),
    },
    {
      key: "sms",
      label: "SMS",
      className: "bg-[#34c759] text-white",
      icon: <MessageSquare size={24} fill="currentColor" strokeWidth={0} />,
      onClick: () => open(`sms:?&body=${encodeURIComponent(text)}`),
    },
    {
      key: "email",
      label: "Email",
      className: "bg-white text-[#1b1e24]",
      icon: <Mail size={24} />,
      onClick: () => open(`mailto:?subject=${encodeURIComponent(vibe?.title || "Watch this vibe")}&body=${encodeURIComponent(text)}`),
    },
    {
      key: "more",
      label: "More",
      className: "bg-[#3a3f4a] text-white",
      icon: <MoreHorizontal size={26} />,
      onClick: nativeShare,
    },
  ];

  return (
    <div className="text-white">
      <SheetTitle className="sr-only">Share to</SheetTitle>

      <p className="pb-4 pt-3 text-center text-[19px] font-bold">Share to</p>

      <div className="flex items-center gap-3 px-5 pb-5">
        <span className="h-11 w-11 shrink-0 overflow-hidden rounded-md bg-white/10">
          {thumbnail ? <Image src={thumbnail} alt="" className="h-full w-full object-cover" fittingType="fill" /> : null}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-medium text-white/90">{name}</span>
          {line && <span className="mt-1 block truncate text-[15px] font-semibold">{line}</span>}
        </span>
      </div>

      <div className="flex gap-[14px] overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {destinations.map((item) => (
          <button key={item.key} type="button" onClick={item.onClick} className="flex w-[62px] shrink-0 flex-col items-center gap-2">
            <span className={`${CIRCLE} ${item.className}`}>{item.icon}</span>
            <span className="text-center text-[12px] leading-tight text-white/90">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="flex gap-[26px] px-5 pb-4 pt-4">
        <button type="button" onClick={() => onAction?.("report", vibe)} className="flex w-[62px] shrink-0 flex-col items-center gap-2">
          <span className={`${CIRCLE} bg-[#3a3f4a] text-white`}><Flag size={24} /></span>
          <span className="text-center text-[12px] leading-tight text-white/90">Report</span>
        </button>
        <button type="button" onClick={notInterested} disabled={busy} className="flex w-[62px] shrink-0 flex-col items-center gap-2 disabled:opacity-60">
          <span className={`${CIRCLE} bg-[#3a3f4a] text-white`}><ThumbsDown size={24} /></span>
          <span className="text-center text-[12px] leading-tight text-white/90">Not interested</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => onAction?.("comments", vibe)}
        className="mt-1 w-full border-t border-white/10 bg-[#12141a] px-5 py-4 text-left text-[15px] text-white/45"
      >
        Write a comment…
      </button>
    </div>
  );
}