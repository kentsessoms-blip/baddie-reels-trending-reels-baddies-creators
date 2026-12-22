import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Crown, Menu, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { NAV_LINKS, getAccountLink } from "@/lib/navLinks";
import { useBaddieMenu } from "@/components/reelstv/shell/BaddieMenuContext";
import "@/components/nav/mobile-nav.css";
import "@/components/brand/brand.css";
import BaddieBrand from "@/components/brand/BaddieBrand";

// Reusable mobile hamburger menu. Renders a compact trigger (mobile only) plus
// a fixed full-screen sheet holding the canonical link list (Home first) and
// an auth-aware account link. Drop into any existing header's action area.
// `triggerClassName` lets a page reuse its own styled trigger button class
// (with its own mobile breakpoint); omit it for the default mn-trigger style.
// `links`, `brand` and `showAccount` let a sub-brand show its own destinations
// and wordmark in place of the BaddieLink defaults.
export default function MobileNav({
  tone = "dark",
  triggerClassName = "",
  links = NAV_LINKS,
  brand = null,
  showAccount = true,
}) {
  const { isAuthenticated, logout } = useAuth();
  // A header that already shows a menu button keeps the floating Baddie
  // hamburger out of its corner.
  const registerInlineTrigger = useBaddieMenu()?.registerInlineTrigger;
  useEffect(() => (registerInlineTrigger ? registerInlineTrigger() : undefined), [registerInlineTrigger]);
  const [open, setOpen] = useState(false);
  const [accountLabel, accountTo] = getAccountLink(isAuthenticated);
  const close = () => setOpen(false);

  useEffect(() => {
    if (open) document.body.classList.add("bl-nav-menu-open");
    else document.body.classList.remove("bl-nav-menu-open");
    return () => document.body.classList.remove("bl-nav-menu-open");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const trigger = triggerClassName || `mn-trigger mn-tone-${tone}`;
  return (
    <>
      <button type="button" className={trigger} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mn-sheet" onClick={() => setOpen((v) => !v)}>
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      {open && createPortal(
        <div className="mn-sheet" id="mn-sheet" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="mn-topbar">
            {brand ? (
              <Link to="/" onClick={close} className="mn-brand">
                <span className="baddie-brand-mark" aria-hidden="true"><Crown size={14} strokeWidth={2.4} aria-hidden="true" /></span>
                {brand}
              </Link>
            ) : (
              <BaddieBrand to="/" size="sm" onClick={close} />
            )}
            <button type="button" className="mn-close" aria-label="Close menu" onClick={close}><X size={20} /></button>
          </div>
          <nav className="mn-list" aria-label="Mobile navigation">
            {links.map(([label, to]) => <Link key={label} to={to} onClick={close} className="mn-link">{label}</Link>)}
            {showAccount && <>
              <span className="mn-divider" />
              <Link to={accountTo} onClick={close} className="mn-link mn-account">{accountLabel}</Link>
              {isAuthenticated && <button type="button" onClick={logout} className="mn-link mn-logout">Log out</button>}
            </>}
          </nav>
        </div>,
        document.body
      )}
    </>
  );
}