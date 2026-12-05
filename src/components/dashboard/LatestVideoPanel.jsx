import React, { useEffect, useState } from "react";
import { Loader2, Play, RefreshCw, Trash2, Youtube } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";

// Connects a creator's YouTube channel so their newest upload is pulled
// automatically and shown on their public profile.
export default function LatestVideoPanel({ profile }) {
  const [video, setVideo] = useState(null);
  const [channel, setChannel] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const call = async (action, extra = {}) => {
    const res = await base44.functions.invoke("manageProfileVideo", {
      action,
      username: profile?.username,
      ...extra,
    });
    return res.data || {};
  };

  useEffect(() => {
    let cancelled = false;
    if (!profile?.username) return;
    call("view")
      .then((data) => {
        if (!cancelled) setVideo(data.video || null);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [profile?.username]);

  const connect = async (event) => {
    event.preventDefault();
    setBusy("save");
    setError("");
    try {
      const data = await call("save", { channel });
      if (data.error) throw new Error(data.error);
      setVideo(data.video || null);
      setChannel("");
      toast({ title: "Channel connected", description: "Your newest video now shows on your profile." });
    } catch (e) {
      setError(e.message || "That channel could not be read.");
    } finally {
      setBusy("");
    }
  };

  const refresh = async () => {
    setBusy("refresh");
    setError("");
    try {
      const data = await call("refresh");
      if (data.error) throw new Error(data.error);
      setVideo(data.video || null);
      toast({ title: "Checked for a newer video" });
    } catch (e) {
      setError(e.message || "Could not reach YouTube.");
    } finally {
      setBusy("");
    }
  };

  const remove = async () => {
    setBusy("remove");
    setError("");
    try {
      await call("remove");
      setVideo(null);
      toast({ title: "Channel disconnected" });
    } catch (e) {
      setError(e.message || "Could not disconnect the channel.");
    } finally {
      setBusy("");
    }
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <div className="flex items-center gap-2">
        <Youtube className="h-5 w-5 text-rose-400" />
        <h2 className="text-lg font-semibold">Latest video</h2>
      </div>
      <p className="mt-1 text-sm text-white/50">
        Connect your YouTube channel and your newest upload is pulled automatically and shown on your Baddie
        profile. Instagram and TikTok need their own app authorization, so they cannot be connected yet.
      </p>

      {loading ? (
        <div className="mt-5 flex items-center gap-2 text-sm text-white/40">
          <Loader2 className="h-4 w-4 animate-spin" /> Checking your channel…
        </div>
      ) : (
        <>
          {video?.video_id && (
            <div className="mt-5 flex flex-col gap-4 sm:flex-row">
              <img
                src={video.thumbnail_url}
                alt=""
                className="w-full rounded-xl object-cover sm:w-48"
                style={{ aspectRatio: "16 / 9" }}
              />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-semibold text-white">{video.title}</p>
                <p className="mt-1 text-xs text-white/40">
                  {video.channel_name || "YouTube"}
                  {video.published_at ? ` · ${new Date(video.published_at).toLocaleDateString()}` : ""}
                </p>
                <a
                  href={video.video_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-fuchsia-400 hover:underline"
                >
                  <Play className="h-3 w-3" /> Watch on YouTube
                </a>
              </div>
            </div>
          )}

          <form onSubmit={connect} className="mt-5 space-y-2">
            <label htmlFor="latest-video-channel" className="block text-xs font-semibold uppercase tracking-wide text-white/50">
              {video ? "Change channel" : "Your YouTube channel"}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="latest-video-channel"
                value={channel}
                onChange={(event) => setChannel(event.target.value)}
                placeholder="@yourhandle or youtube.com/@yourhandle"
                className="bg-white/5 border-white/15 text-white placeholder:text-white/30"
              />
              <Button
                type="submit"
                disabled={!!busy || !channel.trim()}
                className="rounded-full bg-fuchsia-500 text-white hover:bg-fuchsia-400"
              >
                {busy === "save" ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
                {video ? "Save channel" : "Connect channel"}
              </Button>
            </div>
          </form>

          {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}

          {video?.video_id && (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={refresh}
                disabled={!!busy}
                className="rounded-full border-white/15 bg-transparent text-white hover:bg-white/10"
              >
                {busy === "refresh" ? (
                  <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="mr-1 h-3.5 w-3.5" />
                )}
                Check for a newer video
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={remove}
                disabled={!!busy}
                className="rounded-full text-white/50 hover:text-white"
              >
                {busy === "remove" ? (
                  <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="mr-1 h-3.5 w-3.5" />
                )}
                Disconnect
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}