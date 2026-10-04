import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

// The username only selects which of the member's own profiles the card opens.
export default function UsernameField({ id, value, onChange, profiles }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Your BaddieLink username</Label>
      <div className="flex items-center rounded-xl border border-white/10 bg-white/5 focus-within:ring-1 focus-within:ring-fuchsia-400">
        <span className="pl-3 text-white/40">@</span>
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/^@/, '').toLowerCase())}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="yourname"
          className="h-12 border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
        />
      </div>
      {profiles.length > 1 && (
        <div className="flex flex-wrap gap-2" aria-label="Your usernames">
          {profiles.map((p) => (
            <button
              type="button"
              key={p.id}
              onClick={() => onChange(p.username)}
              className={`min-h-[40px] rounded-full border px-3 text-sm ${value === p.username ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white' : 'border-white/15 text-white/70 hover:text-white'}`}
            >
              @{p.username}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}