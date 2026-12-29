import React from "react";
import AdminUsers from "@/components/admin/AdminUsers";
import AdminVerification from "@/components/admin/AdminVerification";
import AdminDirectVerify from "@/components/admin/AdminDirectVerify";
import AdminShowcase from "@/components/admin/AdminShowcase";
import AdminSupport from "@/components/admin/AdminSupport";
import AdminModeration from "@/components/admin/AdminModeration";
import AdminNfcRegistry from "@/components/admin/AdminNfcRegistry";
import AdminAuditLog from "@/components/admin/AdminAuditLog";
import AdminMemberships from "@/components/AdminMemberships";
import AdminProfiles from "@/components/AdminProfiles";
import AdminBaddieLinks from "@/components/AdminBaddieLinks";
import DigitalTapAdmin from "@/components/DigitalTapAdmin";
import AdminFulfillmentSection from "@/components/admin/AdminFulfillmentSection";
import AdminWalletSection from "@/components/admin/AdminWalletSection";
import { LazyAdminAnalytics, ChartSuspense } from "@/components/charts/lazyCharts";

// Every admin section that already had a working panel keeps that exact panel.
// This registry only gives each one its own route and heading.
const SECTIONS = {
  users: { title: "Users", subtitle: "Accounts, roles, suspension and member messages.", Component: AdminUsers },
  verification: { title: "Verification", subtitle: "Review identity requests before granting a badge.", Component: AdminVerification },
  badges: { title: "Verification Badges", subtitle: "Grant or remove a badge directly for a creator you have checked.", Component: AdminDirectVerify },
  discovery: { title: "Discovery", subtitle: "Control what the showcase surfaces.", Component: AdminShowcase },
  support: { title: "Support", subtitle: "Member support tickets.", Component: AdminSupport },
  moderation: { title: "Moderation", subtitle: "Reported content and the review queue.", Component: AdminModeration },
  nfc: { title: "NFC Registry", subtitle: "Every physical product, its owner and its programming state.", Component: AdminNfcRegistry },
  fulfillment: { title: "Fulfillment Queue", subtitle: "Orders waiting to be produced and shipped.", Component: AdminFulfillmentSection },
  "digital-tap": { title: "Digital Tap", subtitle: "Digital tap devices and their events.", Component: DigitalTapAdmin },
  memberships: { title: "Memberships", subtitle: "Plans, entitlements and comped memberships.", Component: AdminMemberships },
  profiles: { title: "Profiles", subtitle: "Every creator profile on the network.", Component: AdminProfiles },
  "card-links": { title: "Card Links", subtitle: "Links attached to member cards.", Component: AdminBaddieLinks },
  wallet: { title: "Wallet", subtitle: "Apple and Google Wallet passes.", Component: AdminWalletSection },
  analytics: { title: "Analytics", subtitle: "Traffic, taps and link performance.", Component: () => <ChartSuspense><LazyAdminAnalytics /></ChartSuspense> },
  audit: { title: "Audit Log", subtitle: "Every admin action, recorded server-side.", Component: AdminAuditLog },
};

export default function AdminSectionPage({ section }) {
  const config = SECTIONS[section];
  if (!config) return <p className="text-sm text-white/50">Unknown admin section.</p>;
  const { title, subtitle, Component } = config;
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm text-white/50 mt-1">{subtitle}</p>
      </div>
      <Component />
    </div>
  );
}