import { isBaddieIdHost } from "./baddielinkHost.js";

export function baddieIdPageSeo(hostname, pathname) {
  const path = String(pathname || "/").toLowerCase().replace(/\/+$/, "") || "/";
  if (path !== "/baddie-id" && !(isBaddieIdHost(hostname) && ["/", "/home"].includes(path))) return null;
  return {
    title: "Baddie.id | Get That Baddie ID",
    description: "Create your free Baddie ID digital profile and personalize an optional NFC creator card with QR sharing. Your identity. Your brand. Your vibe.",
    canonical: "https://baddie.id/",
    site: "Baddie.id",
    image: "https://baddie.id/images/baddie-id-vip.webp",
    imageAlt: "Baddie ID creator portrait in black and hot pink",
  };
}
