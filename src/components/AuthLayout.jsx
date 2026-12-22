import React from "react";
import { Link } from "react-router-dom";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";
import BaddieBrand from "@/components/brand/BaddieBrand";

// Shared shell for every app-controlled auth screen (log in, register,
// password reset, MCP consent). BaddieLink-branded: dark brand backdrop,
// BaddieLink wordmark linking home, light card so the shared form controls
// keep their tuned contrast. No Base44 branding is rendered here.
export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="auth-page">
      <div className="auth-mobile-nav"><BaddieMenuTrigger className="mn-trigger" /></div>
      <div className="auth-shell">
        <div className="mb-5 flex justify-center"><BaddieBrand to="/" suffix="Link" trademark /></div>
        <section className="auth-card">
          {Icon && <span className="auth-badge"><Icon aria-hidden="true" /></span>}
          <h1 className="auth-title">{title}</h1>
          {subtitle && <p className="auth-subtitle">{subtitle}</p>}
          <div className="auth-body">{children}</div>
        </section>
        {footer && <p className="auth-footer">{footer}</p>}
      </div>
    </div>
  );
}