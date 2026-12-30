import React from "react";
import { useParams } from "react-router-dom";
import CardActivationFlow from "@/components/cards/CardActivationFlow";

// /t/<code> — the address written to a card's chip and printed as its QR. The
// activation page resolves the card server-side and runs the Account → Profile →
// Activate steps.
export default function CardRedirect() {
  const { code } = useParams();
  return <CardActivationFlow code={code} path="t" />;
}