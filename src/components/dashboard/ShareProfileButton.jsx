import React, { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { profileUrl } from "@/lib/profileUrl";

// One-tap sharing for a creator: a link to their own page that carries their
// handle as the referral tag, ready to post anywhere.
export default function ShareProfileButton({ profile }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const username = profile?.username || "";
  if (!username) return null;

  const link = `${profileUrl(username)}?ref=${encodeURIComponent(username)}`;
  const text = `Follow ${profile.display_name || `@${username}`} on BaddieLink`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      toast({ title: "Referral link copied" });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "Couldn't copy the link",
        description: "Select the link and copy it by hand.",
        variant: "destructive",
      });
    }
  };

  const share = async () => {
    if (!navigator.share) {
      copy();
      return;
    }
    try {
      await navigator.share({ title: text, url: link });
    } catch (error) {
      if (error?.name !== "AbortError") copy();
    }
  };

  const networks = [
    { label: "X", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}` },
  ];

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="rounded-full bg-transparent border-white/15 text-white hover:bg-white/10"
        onClick={() => setOpen(true)}
      >
        <Share2 className="w-3.5 h-3.5 mr-1" /> Share Profile
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-[#12121a] border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Share your profile</DialogTitle>
            <DialogDescription className="text-white/50">
              Post this link on your socials so new fans land straight on your page.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
            <span className="min-w-0 flex-1 truncate text-xs text-white/70">{link}</span>
            <Button
              type="button"
              size="sm"
              onClick={copy}
              className="rounded-full bg-fuchsia-500 text-white hover:bg-fuchsia-400"
            >
              {copied ? <Check className="w-3.5 h-3.5 mr-1" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={share}
              className="rounded-full border-white/15 bg-transparent text-white hover:bg-white/10"
            >
              <Share2 className="w-3.5 h-3.5 mr-1" /> Share
            </Button>
            {networks.map((network) => (
              <a
                key={network.label}
                href={network.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/10"
              >
                {network.label}
              </a>
            ))}
          </div>

          <p className="mt-1 text-[11px] leading-relaxed text-white/40">
            This link is unique to your handle. Anyone who opens it lands on your profile.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}