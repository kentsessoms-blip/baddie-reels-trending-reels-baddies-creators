import React from "react";
import { useParams } from "react-router-dom";
import FreeCardActivationForm from "@/components/cards/FreeCardActivationForm";

// /d/<code> — the address printed on a free giveaway card. It never asks for a
// PIN or a password, and there is no payment step anywhere in this path.
export default function FreeCardActivation() {
  const { code } = useParams();
  return <FreeCardActivationForm code={code} />;
}