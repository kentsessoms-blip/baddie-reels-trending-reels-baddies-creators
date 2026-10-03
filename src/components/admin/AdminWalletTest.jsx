import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

export default function AdminWalletTest() {
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [download, setDownload] = useState(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    base44.functions.invoke('createAdminAppleWalletTest', { action: 'status' })
      .then(({ data }) => setResult(data.ready === false ? null : data))
      .catch(() => setError('Unable to load the admin test.'))
      .finally(() => setBusy(false));
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const run = async (action) => {
    setBusy(true); setError(''); setDownload(null);
    try {
      if (action === 'generate') {
        const { data } = await base44.functions.invoke('createAdminAppleWalletTest', { action });
        setResult(data);
      } else {
        const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: result.file_uri, expires_in: 300 });
        setDownload({ url: signed_url, expires: Date.now() + 300000 });
      }
    } catch (e) { setError(e.response?.data?.error || 'The admin test could not complete.'); }
    finally { setBusy(false); }
  };
  const linkActive = download && now < download.expires;
  return <section className="rounded-xl border border-border bg-card text-card-foreground p-6 space-y-4 max-w-xl">
    <h2 className="text-xl font-heading font-semibold">BaddieLink TEST</h2>
    <p className="text-sm text-muted-foreground">Admin-only Apple Wallet test using dummy data. Member issuance is disabled; account entitlements are unchanged.</p>
    {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
    {busy && <Loader2 className="h-5 w-5 animate-spin" aria-label="Working" />}
    {result ? <><p role="status">Signing {result.signing_succeeded ? 'succeeded' : 'failed'} · {result.label}</p><p className="text-sm text-muted-foreground">{result.filename} · Same isolated test file; no new member pass is created.</p>
      <Button disabled={busy} onClick={() => run('download')}>Prepare private download</Button>
      {linkActive ? <a className="block underline font-medium" href={download.url} download={result.filename} rel="noreferrer">Download test pass · expires in {Math.ceil((download.expires - now) / 1000)} seconds</a> : download && <p className="text-sm text-muted-foreground">Download expired. Prepare a new five-minute link.</p>}
    </> : <Button disabled={busy || !!error} onClick={() => run('generate')}>Generate one dummy test pass</Button>}
  </section>;
}