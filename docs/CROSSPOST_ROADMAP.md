# Creator Studio — publishing rollout
The cross-post workspace is manual only until provider-specific permissions and backend integrations are enabled. It saves private device drafts using IndexedDB scoped by brand, user and profile; it intentionally does not send files or captions to any provider. Local draft storage is not encrypted or synchronized. Creators should clear local drafts on shared devices. Actual cloud drafts and uploads must use private signed storage, owner checks, quotas and deletion/retention policies.

## Activation checklist
1. Decide direct provider OAuth vs approved unified social publishing provider. Each creator must explicitly authorize each destination; never ask creators to paste passwords.
2. Register developer apps and configure secure server-side OAuth callback/state, token encryption, token refresh, revoke/disconnect and per-brand/account isolation. Never expose secrets in client-side code.
3. Verify and implement the Instagram professional-account and Facebook Page publishing workflows, TikTok Content Posting audit, YouTube video-upload quota and authorization, X usage costs, and LinkedIn posting permissions. Only list a channel as connected after verified account access. Check requirements for other destinations individually.
4. Add authenticated owner-scoped cloud draft publishing records, signed upload URLs, a durable job queue, provider-specific limits and explicit approval of video/caption/privacy/date/destination. Use stable idempotency keys and retries for transient failures; never retry an ambiguous publish without checking remote status.
5. Add provider responses and webhook/polling verification per destination, publishing status/error/remote post reference, cancel job and account disconnect. Never label a scheduled or submitted job published until provider confirms.
6. Enforce server-side entitlement and metered destination usage; current proposed Pro 30/Elite 100 reels per month is only a preview. Verify expected API, storage, processing, delivery and fees before billing or launch.
7. Test private/nonpublic uploads and approved test accounts per platform; follow platform policy, original content and audio rights; do not add automatic promotional watermarks. Test abort, expired access, duplicate and quota failure, independent destination statuses, privacy, mobile upload, and accessibility. Publish only after real integration and QA.

## Provider docs
- TikTok Content Posting: https://developers.tiktok.com/docs/en/content-posting-api-overview
- Meta: https://developers.facebook.com/docs/instagram-platform/ and https://developers.facebook.com/docs/graph-api/reference/page/video_reels
- YouTube Data API: https://developers.google.com/youtube/data/reference/rest/v3/videos
- X API pricing: https://docs.x.com/x-api/getting-started/pricing
- LinkedIn Posts: https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api
- Mux live distribution is separate: https://www.mux.com/docs/guides/stream-live-to-3rd-party-platforms
