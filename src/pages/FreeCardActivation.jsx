import React from "react";
import { useParams } from "react-router-dom";
import CardActivationFlow from "@/components/cards/CardActivationFlow";

// /d/<code> — the address printed on a free giveaway card, and a second door to
// the same activation page for paid cards. A free card still activates by the
// emailed 6-digit code; there is no PIN and no payment step in that path.
export default function FreeCardActivation() {
  const { code } = useParams();
  return <CardActivationFlow code={code} path="d" />;
}