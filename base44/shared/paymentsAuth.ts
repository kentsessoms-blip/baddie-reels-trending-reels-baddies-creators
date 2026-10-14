// Who may post a payments event to the app.
//
// A webhook URL is public by nature — anyone who finds it can POST to it — so
// the caller has to prove it is the payment provider before anything is
// granted. The provider's shared secret is configuration, not a hard
// requirement: while it is unset (before the provider is pointed at the
// endpoint) only a signed-in admin may post, which keeps the URL from working
// as an open "make me Premium" button. With it set, provider calls are the only
// accepted ones.
import { secrets } from "base44:runtime";

const SECRET_NAME = "PAYMENTS_WEBHOOK_SECRET";

export function providerSecretConfigured(): boolean {
  return !!secrets.get(SECRET_NAME);
}

function providedSecret(req: Request, body: any): string {
  const header = req.headers.get("x-webhook-secret") || req.headers.get("x-baddielink-signature");
  if (header) return String(header);
  const params = new URL(req.url).searchParams;
  const query = params.get("secret") || params.get("signature");
  if (query) return String(query);
  return typeof body?.secret === "string" ? body.secret : "";
}

function constantTimeEqual(a: string, b: string): boolean {
  const left = String(a || "");
  const right = String(b || "");
  if (!left || left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

export function authorizedByProvider(req: Request, body: any): boolean {
  const configured = secrets.get(SECRET_NAME);
  if (!configured) return false;
  return constantTimeEqual(providedSecret(req, body), String(configured));
}