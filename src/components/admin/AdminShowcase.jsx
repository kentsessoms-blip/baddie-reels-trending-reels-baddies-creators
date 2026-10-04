import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/use-toast';
import { BadgeCheck, Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { flagFor } from '@/lib/showcaseOptions';

// Admin control surface for discovery. Eligibility approval is separate from
// member opt-in: nothing goes live without both. Every mutation is role- and
// organization-checked server-side and written to the audit log with the reason.
const STATUS_FILTERS = [
  { id: '', label: 'All' },
  { id: 'pending_review', label: 'Pending review' },
  { id: 'approved', label: 'Approved' },
  { id: 'hidden', label: 'Hidden' },
  { id: 'suspended', label: 'Suspended' },
];

export default function AdminShowcase() {
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('pending_review');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [config, setConfig] = useState(null);

  const call = async (payload) => {
    const res = await base44.functions.invoke('adminShowcaseControl', payload);
    if (res.data?.error) throw new Error(res.data.error);
    return res.data || {};
  };

  const load = async (nextStatus = status) => {
    setLoading(true);
    try {
      const [list, counts] = await Promise.all([
        call({ action: 'list', status: nextStatus || undefined, limit: 50 }),
        call({ action: 'stats' }),
      ]);
      setRows(list.rows || []);
      setStats(counts);
    } catch (error) {
      toast({ title: error?.response?.data?.error || error.message || 'Could not load discovery queue', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const mutate = async (row, action, extra = {}) => {
    setBusy(`${row.id}:${action}`);
    try {
      await call({ action, id: row.id, ...extra });
      await load();
      toast({ title: `Discovery updated: ${action.replace('_', ' ')}` });
    } catch (error) {
      toast({ title: error?.response?.data?.error || error.message || 'Update failed', variant: 'destructive' });
    } finally {
      setBusy('');
    }
  };

  const withReason = (row, action) => {
    const reason = window.prompt(`Reason for "${action}" (stored in the audit log):`, '') || '';
    mutate(row, action, { reason });
  };

  const setVerified = (row) => {
    const evidence = window.prompt('Evidence for identity verification (required, stored in the audit log):', '') || '';
    if (evidence.trim().length < 8) {
      toast({ title: 'Verification needs a substantiated evidence note.', variant: 'destructive' });
      return;
    }
    mutate(row, 'sync_verified', { verified: !row.verified, evidence });
  };

  const saveConfig = async () => {
    if (!config) return;
    setBusy('config');
    try {
      const patch = {
        showcase_enabled: config.showcase_enabled,
        trending_enabled: config.trending_enabled,
        audience_metrics_enabled: config.audience_metrics_enabled,
        college_collections_enabled: config.college_collections_enabled,
        competition_state: config.competition_state,
        voting_open: config.competition_state === 'open' ? config.voting_open : false,
        public_leaderboard_enabled: config.public_leaderboard_enabled,
        competition_key: config.competition_key,
        competition_starts_at: config.competition_starts_at || null,
        competition_ends_at: config.competition_ends_at || null,
        competition_terms_url: config.competition_terms_url,
        baddestbaddie_url: config.baddestbaddie_url,
        competition_entry_enabled: config.competition_entry_enabled,
        min_trending_signals: Number(config.min_trending_signals) || 5,
        trending_window_days: Number(config.trending_window_days) || 7,
      };
      await call({ action: 'save_config', config: patch, reason: 'Admin discovery settings' });
      toast({ title: 'Discovery settings saved' });
    } catch (error) {
      toast({ title: error?.response?.data?.error || error.message || 'Could not save settings', variant: 'destructive' });
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Pending review', value: stats?.pending },
          { label: 'Live in discovery', value: stats?.live },
          { label: 'Hidden', value: stats?.hidden },
          { label: 'Suspended', value: stats?.suspended },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-2xl font-black">{card.value ?? '—'}</p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-white/50">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <ShieldCheck className="h-4 w-4 text-fuchsia-400" /> Discovery queue
          </h2>
          <Button onClick={() => load()} variant="ghost" size="sm" className="text-white/60">
            <RefreshCw className="mr-2 h-3.5 w-3.5" /> Refresh
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.id || 'all'}
              type="button"
              onClick={() => setStatus(filter.id)}
              aria-pressed={status === filter.id}
              className={`min-h-[36px] rounded-full border px-3.5 text-xs font-semibold transition-colors ${status === filter.id ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white' : 'border-white/15 text-white/60 hover:text-white'}`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid place-items-center py-12"><Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" /></div>
        ) : !rows.length ? (
          <p className="py-10 text-center text-sm text-white/45">Nothing in this queue.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {rows.map((row) => (
              <li key={row.id} className="rounded-xl border border-white/10 bg-black/20 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-semibold">
                      <span className="truncate">{row.display_name || row.username}</span>
                      {row.verified ? <BadgeCheck className="h-4 w-4 text-fuchsia-400" /> : null}
                      {row.featured ? <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[9px] font-bold uppercase text-fuchsia-300">Featured</span> : null}
                      {row.pinned ? <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase text-white/70">Pinned</span> : null}
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      @{row.username} · {flagFor(row.country_code)} {row.country || 'No country'} {row.city ? `· ${row.city}` : ''}
                    </p>
                    <p className="mt-1 text-[11px] text-white/40">
                      {row.showcase_status} · opted in: {row.discovery_opt_in ? 'yes' : 'no'} · order {row.display_order || 0}
                      {row.suspended_reason ? ` · ${row.suspended_reason}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => mutate(row, 'approve')} disabled={busy.startsWith(row.id) || row.discovery_opt_in !== true} className="rounded-full bg-emerald-500 text-white hover:bg-emerald-400">Approve</Button>
                    <Button size="sm" variant="outline" onClick={() => withReason(row, 'hide')} disabled={busy.startsWith(row.id)} className="rounded-full border-white/20 bg-transparent text-white">Hide</Button>
                    <Button size="sm" variant="outline" onClick={() => withReason(row, 'suspend')} disabled={busy.startsWith(row.id)} className="rounded-full border-white/20 bg-transparent text-white">Suspend</Button>
                    <Button size="sm" variant="outline" onClick={() => mutate(row, 'restore')} disabled={busy.startsWith(row.id)} className="rounded-full border-white/20 bg-transparent text-white">Restore</Button>
                    <Button size="sm" variant="outline" onClick={() => mutate(row, row.featured ? 'unfeature' : 'feature')} disabled={busy.startsWith(row.id)} className="rounded-full border-white/20 bg-transparent text-white">
                      {row.featured ? 'Unfeature' : 'Feature'}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => mutate(row, row.pinned ? 'unpin' : 'pin')} disabled={busy.startsWith(row.id)} className="rounded-full border-white/20 bg-transparent text-white">
                      {row.pinned ? 'Unpin' : 'Pin'}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => {
                      const value = window.prompt('Display order (higher shows first):', String(row.display_order || 0));
                      if (value === null) return;
                      mutate(row, 'set_order', { display_order: Number(value) });
                    }} disabled={busy.startsWith(row.id)} className="rounded-full border-white/20 bg-transparent text-white">Order</Button>
                    <Button size="sm" variant="outline" onClick={() => setVerified(row)} disabled={busy.startsWith(row.id)} className="rounded-full border-white/20 bg-transparent text-white">
                      {row.verified ? 'Remove verified' : 'Verify (evidence)'}
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h2 className="text-lg font-bold">Showcase and competition settings</h2>
        <p className="mt-1 text-xs text-white/50">
          Voting stays closed, and no ranking or winner is published, until terms, eligibility, dates, verification and
          moderation are finalised. The external entry link only appears on the site when “Entry link enabled” is on.
        </p>

        {!config ? (
          <Button onClick={async () => {
            try {
              const res = await base44.functions.invoke('getShowcaseCreators', { scope: 'featured', limit: 1 });
              const competition = res.data?.competition || {};
              setConfig({
                showcase_enabled: true,
                trending_enabled: true,
                audience_metrics_enabled: true,
                college_collections_enabled: false,
                competition_state: competition.competition_state || 'closed',
                voting_open: competition.voting_open === true,
                public_leaderboard_enabled: competition.public_leaderboard_enabled === true,
                competition_key: competition.competition_key || 'baddest_baddie',
                competition_starts_at: competition.competition_starts_at || '',
                competition_ends_at: competition.competition_ends_at || '',
                competition_terms_url: competition.competition_terms_url || '',
                baddestbaddie_url: competition.baddestbaddie_url || 'https://baddestbaddie.com',
                competition_entry_enabled: competition.competition_entry_enabled === true,
                min_trending_signals: 5,
                trending_window_days: 7,
              });
            } catch (error) {
              toast({ title: 'Could not load settings', variant: 'destructive' });
            }
          }} variant="outline" className="mt-4 rounded-full border-white/20 bg-transparent text-white">
            Load current settings
          </Button>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-5">
              {[
                ['showcase_enabled', 'Showcase enabled'],
                ['trending_enabled', 'Trending enabled'],
                ['audience_metrics_enabled', 'Publish audience metrics'],
                ['college_collections_enabled', 'College collections'],
                ['public_leaderboard_enabled', 'Publish ranking'],
                ['competition_entry_enabled', 'Entry link enabled'],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm text-white/75">
                  <Switch checked={config[key] === true} onCheckedChange={(value) => setConfig({ ...config, [key]: value })} />
                  {label}
                </label>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <Label className="text-[11px] uppercase tracking-wider text-white/60">Competition state</Label>
                <select
                  value={config.competition_state}
                  onChange={(event) => setConfig({ ...config, competition_state: event.target.value, voting_open: event.target.value === 'open' ? config.voting_open : false })}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                >
                  <option value="closed">Closed</option>
                  <option value="coming_soon">Coming soon</option>
                  <option value="open">Open</option>
                </select>
              </div>
              <div>
                <Label className="text-[11px] uppercase tracking-wider text-white/60">Voting open</Label>
                <div className="mt-2 flex items-center gap-2 text-sm text-white/70">
                  <Switch
                    checked={config.voting_open === true}
                    disabled={config.competition_state !== 'open'}
                    onCheckedChange={(value) => setConfig({ ...config, voting_open: value })}
                  />
                  {config.competition_state === 'open' ? 'Voting can be switched on' : 'Only available when state is open'}
                </div>
              </div>
              <div>
                <Label className="text-[11px] uppercase tracking-wider text-white/60">Competition key</Label>
                <Input value={config.competition_key} onChange={(event) => setConfig({ ...config, competition_key: event.target.value })} className="mt-1.5 min-h-[44px] border-white/15 bg-white/[0.04] text-white" />
              </div>
              <div>
                <Label className="text-[11px] uppercase tracking-wider text-white/60">Starts at (ISO)</Label>
                <Input value={config.competition_starts_at || ''} onChange={(event) => setConfig({ ...config, competition_starts_at: event.target.value })} className="mt-1.5 min-h-[44px] border-white/15 bg-white/[0.04] text-white" />
              </div>
              <div>
                <Label className="text-[11px] uppercase tracking-wider text-white/60">Ends at (ISO)</Label>
                <Input value={config.competition_ends_at || ''} onChange={(event) => setConfig({ ...config, competition_ends_at: event.target.value })} className="mt-1.5 min-h-[44px] border-white/15 bg-white/[0.04] text-white" />
              </div>
              <div>
                <Label className="text-[11px] uppercase tracking-wider text-white/60">Terms URL</Label>
                <Input value={config.competition_terms_url} onChange={(event) => setConfig({ ...config, competition_terms_url: event.target.value })} className="mt-1.5 min-h-[44px] border-white/15 bg-white/[0.04] text-white" />
              </div>
              <div>
                <Label className="text-[11px] uppercase tracking-wider text-white/60">External entry URL</Label>
                <Input value={config.baddestbaddie_url} onChange={(event) => setConfig({ ...config, baddestbaddie_url: event.target.value })} className="mt-1.5 min-h-[44px] border-white/15 bg-white/[0.04] text-white" />
              </div>
              <div>
                <Label className="text-[11px] uppercase tracking-wider text-white/60">Min trending signals</Label>
                <Input value={config.min_trending_signals} onChange={(event) => setConfig({ ...config, min_trending_signals: event.target.value })} className="mt-1.5 min-h-[44px] border-white/15 bg-white/[0.04] text-white" />
              </div>
              <div>
                <Label className="text-[11px] uppercase tracking-wider text-white/60">Trending window (days)</Label>
                <Input value={config.trending_window_days} onChange={(event) => setConfig({ ...config, trending_window_days: event.target.value })} className="mt-1.5 min-h-[44px] border-white/15 bg-white/[0.04] text-white" />
              </div>
            </div>

            <Button onClick={saveConfig} disabled={busy === 'config'} className="rounded-full bg-fuchsia-500 font-bold hover:bg-fuchsia-400">
              {busy === 'config' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save discovery settings
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}