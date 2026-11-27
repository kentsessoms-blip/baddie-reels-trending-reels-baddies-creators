import React from "react";
import { SECTIONS } from "@/components/links/linksDirectory";
import LinksDirectorySection from "@/components/links/LinksDirectorySection";

export default function LinksDirectory({ accountPath }) {
  return (
    <div className="ld-grid">
      {SECTIONS.map((section) => (
        <LinksDirectorySection key={section.key} section={section} accountPath={accountPath} />
      ))}
    </div>
  );
}