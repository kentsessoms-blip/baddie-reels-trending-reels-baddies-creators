import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X } from "lucide-react";

export default function QuickLinks({ links, onChange }) {
  const [label, setLabel] = useState(""); const [url, setUrl] = useState("");
  const add = () => { if (!label.trim() || !/^https?:\/\//i.test(url.trim())) return; onChange([...links, { label: label.trim(), url: url.trim() }]); setLabel(""); setUrl(""); };
  return <div className="space-y-3"><div className="grid gap-2 sm:grid-cols-2"><Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Link title" className="border-white/10 bg-white/5" /><Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" className="border-white/10 bg-white/5" /></div><Button type="button" onClick={add} variant="outline" className="w-full border-white/15 bg-white/5 text-white hover:bg-white/10"><Plus className="mr-2 h-4 w-4" />Add link</Button>{links.map((link, index) => <div key={link.url} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-sm"><span className="truncate">{link.label}</span><button type="button" onClick={() => onChange(links.filter((_, i) => i !== index))}><X className="h-4 w-4 text-white/50" /></button></div>)}</div>;
}