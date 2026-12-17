'use client';

import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

type Settings = { enabled: boolean; minimum_match_score: number; daily_limit: number; require_approval: boolean };

function normalizeSettings(value: any): Settings {
  return {
    enabled: Boolean(value.enabled),
    minimum_match_score: Number(value.minimum_match_score ?? value.minimumMatchScore ?? 70),
    daily_limit: Number(value.daily_limit ?? value.dailyLimit ?? 5),
    require_approval: value.require_approval ?? value.requireApproval ?? true,
  };
}

export function AutoApplyCard() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/auto-apply').then((response) => response.ok ? response.json() : null).then((result) => result && setSettings(normalizeSettings(result.settings))).catch(() => {});
  }, []);

  async function update(changes: Partial<Settings> & { run?: boolean }) {
    if (!settings) return;
    setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/auto-apply', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...settings, minimumMatchScore: settings.minimum_match_score, dailyLimit: settings.daily_limit, requireApproval: settings.require_approval, ...changes }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not update auto-apply.');
      if (result.settings) setSettings(normalizeSettings(result.settings));
      if (changes.run) setMessage(`${result.results?.length || 0} matching job(s) reviewed.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not update auto-apply.'); }
    finally { setBusy(false); }
  }

  if (!settings) return null;
  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /><h2 className="font-semibold">AI job matching</h2></div>
          <p className="mt-1 text-sm text-muted-foreground">Review relevant jobs automatically. Approval is required before any application is sent.</p>
        </div>
        <Switch checked={settings.enabled} onCheckedChange={(enabled) => update({ enabled })} disabled={busy} aria-label="Enable AI job matching" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button size="sm" onClick={() => update({ run: true })} disabled={busy || !settings.enabled}>{busy ? 'Checking…' : 'Find matches'}</Button>
        <span className="text-xs text-muted-foreground">Minimum score: {settings.minimum_match_score}% · Daily limit: {settings.daily_limit}</span>
      </div>
      {message && <p className="mt-3 text-xs text-muted-foreground">{message}</p>}
    </section>
  );
}
