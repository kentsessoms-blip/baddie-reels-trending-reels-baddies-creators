// Copy for the admin Google Wallet setup page. Readable status + the exact secure
// configuration steps an owner must complete outside the app.

export const GOOGLE_WALLET_CAPABILITY = [
  "Supported integration: a Google Wallet generic pass — a saved card in the member's own Google Wallet app.",
  "A pass QR code is only a link. Saving a pass does not make the phone emulate an NFC card, and Smart Tap is not used.",
];

export const GOOGLE_WALLET_OWNER_STEPS = [
  {
    title: "Create the issuer account",
    body: "Sign in to the Google Pay & Wallet console with the Google Account that should be the Admin, and create the issuer account from the Google Wallet API card.",
  },
  {
    title: "Copy the Issuer ID",
    body: "The Google Wallet API dashboard shows the Issuer ID (a long number). It is not a secret, but it is stored as an app setting.",
  },
  {
    title: "Add the Android tester",
    body: "New issuer accounts start in demo mode: a pass can only be saved by Admin or Developer accounts, or by Google accounts you add as test accounts in the console. Add the tester's Google account there.",
  },
  {
    title: "Authorize the service account",
    body: "In Google Cloud, enable the Google Wallet API for the project and grant the service account access to the issuer account. The service account JSON is already stored as a backend secret.",
  },
  {
    title: "Store the three safe values",
    body: "Issuer ID, pass class suffix, and allowed save origins are stored as app secrets. Never paste a private key into chat — keys stay out of the frontend, entities and logs.",
  },
  {
    title: "Verify, then test",
    body: "Run live verification on this page, then create one TEST pass and open the Save link on the tester's Android device. Publishing access is required only later, for members.",
  },
];