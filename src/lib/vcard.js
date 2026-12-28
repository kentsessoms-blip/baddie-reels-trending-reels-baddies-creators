// Build a vCard 3.0 (.vcf) string from a BaddieProfile + its links.
// Pulls phone, email, and website from the profile fields and link rows.

import { profileUrl } from "@/lib/profileUrl";

const esc = (v) => String(v || "").replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

function findLink(links, predicate) {
  return (links || []).find(predicate);
}

export function buildVCard(profile, links = []) {
  const name = profile.display_name || profile.username || "BaddieLink";
  const phoneLink = findLink(links, (l) => /^tel:/i.test(l.url));
  const emailLink = findLink(links, (l) => /^mailto:/i.test(l.url));
  const phone = phoneLink?.url?.replace(/^tel:/i, "") || "";
  const email = emailLink?.url?.replace(/^mailto:/i, "") || "";
  const website = profile.website || "";

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${esc(name)}`,
    `N:${esc(name)};;;;`,
  ];
  if (profile.username) lines.push(`NICKNAME:${esc(profile.username)}`);
  if (profile.occupation) lines.push(`TITLE:${esc(profile.occupation)}`);
  lines.push(`ORG:${esc("BaddieLink")}`);
  if (profile.bio) lines.push(`NOTE:${esc(profile.bio)}`);
  if (phone) lines.push(`TEL;TYPE=CELL:${esc(phone)}`);
  if (email) lines.push(`EMAIL;TYPE=INTERNET:${esc(email)}`);
  if (profile.username) lines.push(`URL:${esc(profileUrl(profile.username))}`);
  if (website) lines.push(`URL:${esc(website)}`);
  if (profile.location) lines.push(`ADR;TYPE=HOME:;;${esc(profile.location)};;;;`);
  lines.push("END:VCARD");
  return lines.join("\r\n");
}

export function downloadVCard(profile, links) {
  const vcf = buildVCard(profile, links);
  const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(profile.username || "contact").replace(/[^a-z0-9_-]/gi, "_")}.vcf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}