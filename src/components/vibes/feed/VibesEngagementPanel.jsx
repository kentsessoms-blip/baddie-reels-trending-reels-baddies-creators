import React, { useEffect, useState } from "react";
import { Heart, Send } from "lucide-react";
import { Link } from 'react-router-dom';
import { base44 } from "@/api/base44Client";

export default function VibesEngagementPanel({ kind, vibe, user }) {
  const [data, setData] = useState({ liked: false, likes_count: 0, comments: [] });
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const load = async () => {
    const response = await base44.functions.invoke("engageVibe", { action: "get", vibe_id: vibe.id });
    setData(response.data);
  };
  useEffect(() => { if (user && vibe?.id) load(); }, [vibe?.id, user]);
  const requireUser = () => { if (!user) base44.auth.redirectToLogin(window.location.href); return !!user; };
  const toggleLike = async () => {
    if (!requireUser()) return;
    setBusy(true);
    const response = await base44.functions.invoke("engageVibe", { action: "toggle_like", vibe_id: vibe.id });
    setData((current) => ({ ...current, liked: response.data.liked, likes_count: response.data.likes_count }));
    setBusy(false);
  };
  const postComment = async (event) => {
    event.preventDefault();
    if (!comment.trim() || !requireUser()) return;
    setBusy(true);
    const response = await base44.functions.invoke("engageVibe", { action: "comment", vibe_id: vibe.id, body: comment });
    setData((current) => ({ ...current, comments: [response.data.comment, ...current.comments] }));
    setComment("");
    setBusy(false);
  };
  if (!user && kind === 'comments') return <Link className="vf-primary mt-5" to={`/login?returnTo=${encodeURIComponent(`/vibe/${encodeURIComponent(vibe.id)}?comment=1`)}`}>Sign in to comment</Link>;
  if (kind === "likes") return <div className="py-6"><button type="button" className="vf-primary" onClick={toggleLike} disabled={busy}><Heart className={data.liked ? "h-4 w-4 fill-current" : "h-4 w-4"} />{data.liked ? "Liked" : "Like"}</button><p className="mt-4 text-sm text-vibes-paper/70">{data.likes_count} {data.likes_count === 1 ? "like" : "likes"}</p></div>;
  return <div className="space-y-4 py-6">{user && <form onSubmit={postComment} className="flex gap-2"><input value={comment} onChange={(event) => setComment(event.target.value)} maxLength={500} placeholder="Add a comment" className="min-w-0 flex-1 rounded-xl border border-vibes-paper/15 bg-vibes-black px-3 text-sm text-vibes-paper" /><button type="submit" disabled={busy} className="vf-primary px-4"><Send className="h-4 w-4" /></button></form>}{data.comments.map((item) => <div key={item.id} className="rounded-xl bg-vibes-black/60 p-3 text-sm text-vibes-paper"><strong>{item.author_display_name || item.author_username || "Baddie"}</strong><p className="mt-1 text-vibes-paper/70">{item.body}</p></div>)}{!data.comments.length && <p className="text-sm text-vibes-paper/60">Be the first to comment.</p>}</div>;
}