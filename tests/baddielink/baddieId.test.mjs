import test from "node:test";
import assert from "node:assert/strict";
import { isBaddieIdHost, isBaddieHomeHost, isBaddieLinkHost } from "../../src/lib/baddielinkHost.js";
import { baddieIdPageSeo } from "../../src/lib/baddieIdSeo.js";
import { baddieLinkPageSeo } from "../../src/lib/baddielinkSeo.js";
import { CARD_TEMPLATES } from "../../src/lib/cardCatalog.js";

test("Baddie ID root only matches the exact dedicated host and www", () => {
  for (const host of ["baddie.id", "WWW.BADDIE.ID"]) assert.equal(isBaddieIdHost(host), true);
  for (const host of ["baddielink.me", "baddielink.base44.app", "baddie.id.example.com", "baddiereels.tv", "baddiereels.com", "baddievibes.tv", "baddietrucker.com", "localhost"]) {
    assert.equal(isBaddieIdHost(host), false);
  }
  assert.equal(isBaddieHomeHost("baddielink.me"), true);
  assert.equal(isBaddieHomeHost("baddiereels.tv"), false);
  assert.equal(isBaddieLinkHost("baddie.id"), false); // keep existing handle routing
});
test("ID metadata uses its own root canonical; only the landing and explicit alias are affected", () => {
  for (const path of ["/", "/Home", "/baddie-id/"]) assert.equal(baddieIdPageSeo("baddie.id", path)?.canonical, "https://baddie.id/");
  assert.equal(baddieIdPageSeo("localhost", "/baddie-id")?.site, "Baddie.id");
  for (const path of ["/reels", "/order", "/t/abc", "/profile/creator", "/creator", "/register", "/baddielink"]) assert.equal(baddieIdPageSeo("baddie.id", path), null);
  for (const host of ["baddielink.me", "baddiereels.tv", "baddietrucker.com"]) assert.equal(baddieIdPageSeo(host, "/"), null);
  assert.equal(baddieLinkPageSeo("baddie.id", "/baddielink")?.canonical, "https://baddielink.me/");
  assert.equal(baddieLinkPageSeo("baddielink.me", "/")?.canonical, "https://baddielink.me/");
});
test("landing uses an existing black and pink artwork, not a new price or hardware SKU", () => {
  assert.ok(CARD_TEMPLATES.some((template) => template.id === "signature-baddie" && template.supportsPhoto));
});
