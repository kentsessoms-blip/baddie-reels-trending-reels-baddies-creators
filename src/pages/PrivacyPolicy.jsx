import React from "react";
import LegalPage from "@/components/legal/LegalPage";

const sections = [
  { title: "Information we collect", copy: ["We collect information you provide when you create or manage a BaddieLink profile, place an order, contact us, or use our services. This can include your name, email address, profile details, links, uploaded images, and shipping information.", "When someone submits your profile contact form, we collect the name, email address, phone number, and message they choose to share. That information is made available to the profile owner."] },
  { title: "How we use information", copy: ["We use information to provide and improve BaddieLink, create and display creator profiles, process card orders, provide support, prevent fraud or misuse, and communicate important service updates.", "We may use aggregated, non-identifying information to understand how the service is used and improve it."] },
  { title: "Payments and orders", copy: ["Payments are processed by Stripe. BaddieLink does not store full payment card numbers. Stripe handles payment information under its own privacy policy.", "We use order and shipping information to fulfill NFC card purchases and communicate about those orders."] },
  { title: "Sharing information", copy: ["Your public profile content is visible to anyone who visits your profile. Profile owners are responsible for the content and links they choose to publish.", "We may share information with service providers that help us operate BaddieLink, including payment processing, hosting, storage, and order fulfillment. We may also disclose information when required by law or to protect rights, safety, and security."] },
  { title: "Your choices", copy: ["You can update or remove profile information from your account. You can also pause a profile or set it to private when those settings are available.", "If you have questions about your information or wish to request access, correction, or deletion, please contact BaddieLink support."] },
  { title: "Changes to this policy", copy: ["We may update this Privacy Policy from time to time. We will post the updated version here and revise the effective date below."] },
];

export default function PrivacyPolicy() {
  return <LegalPage eyebrow="Effective September 25, 2026" title="Privacy Policy" intro="This Privacy Policy explains how BaddieLink collects, uses, and shares information when you use our digital profile, NFC card, and creator tools." sections={sections} />;
}