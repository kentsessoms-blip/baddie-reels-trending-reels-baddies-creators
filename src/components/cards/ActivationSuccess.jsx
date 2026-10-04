import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CheckCircle2 } from 'lucide-react';

export default function ActivationSuccess({ username, alreadyActive }) {
  return (
    <div role="status" className="space-y-4 text-center">
      <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
      <div>
        <p className="text-lg font-semibold">{alreadyActive ? 'Already active' : 'Your BaddieTap is active'}</p>
        <p className="mt-1 text-sm text-white/60">Taps and scans now open <span className="text-white">@{username}</span>. We updated the destination on our servers. The chip itself was not changed.</p>
      </div>
      <div className="flex flex-col gap-2">
        <Link to="/dashboard?tab=mycards"><Button className="w-full min-h-[48px] rounded-xl">Go to My Cards</Button></Link>
        <a href={`/${username}`}><Button variant="outline" className="w-full min-h-[48px] rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">View my profile</Button></a>
      </div>
    </div>
  );
}