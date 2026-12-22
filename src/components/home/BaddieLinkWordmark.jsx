import React from "react";
import BaddieBrand from "@/components/brand/BaddieBrand";
import "@/components/home/bl-nav.css";

// The homepage uses the same network logo lockup as every other header.
export default function BaddieLinkWordmark() {
  return <BaddieBrand to="/" suffix="Link" />;
}