// BaddieLink social sign-in — staged but NOT enabled.
//
// Google is the only provider staged, and it must run on the owner's OWN
// custom Google OAuth credentials (a Google Cloud project owned by BaddieLink,
// authorised for baddielink.me). Base44's default Google OAuth must never be
// used for BaddieLink: Google's consent window shows "base44.com".
//
// Keep this false until BOTH are true:
//   1) the custom Google OAuth credentials are configured (Google Cloud + the
//      app's Authentication settings), and
//   2) the full sign-in round-trip has been tested end to end on baddielink.me.
// While false, no social sign-in button renders anywhere in the app.
//
// Facebook is deliberately NOT staged: its consent-screen branding is
// unconfirmed, so it must not be displayed until tested. Instagram and TikTok
// are not auth providers here and must never be rendered as sign-in buttons.
export const GOOGLE_SIGNIN_ENABLED = false;