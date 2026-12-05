import React, { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from "react";
import { Menu } from "lucide-react";

// One menu for the whole Baddie platform. The provider is mounted once inside
// the router, so every route opens the same drawer with the same links.
const BaddieMenuContext = createContext(null);

export function BaddieMenuProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [inlineTriggers, setInlineTriggers] = useState(0);

  const openMenu = useCallback(() => setOpen(true), []);
  const closeMenu = useCallback(() => setOpen(false), []);
  const toggleMenu = useCallback(() => setOpen((value) => !value), []);
  // Headers that already show a menu button register here, so the floating
  // button only appears on routes that have none: one hamburger everywhere.
  const registerInlineTrigger = useCallback(() => {
    setInlineTriggers((count) => count + 1);
    return () => setInlineTriggers((count) => count - 1);
  }, []);

  const value = useMemo(
    () => ({ open, openMenu, closeMenu, toggleMenu, registerInlineTrigger, hasInlineTrigger: inlineTriggers > 0 }),
    [open, openMenu, closeMenu, toggleMenu, registerInlineTrigger, inlineTriggers]
  );

  return <BaddieMenuContext.Provider value={value}>{children}</BaddieMenuContext.Provider>;
}

export function useBaddieMenu() {
  return useContext(BaddieMenuContext);
}

// A page header's own menu button. It opens the same drawer as everywhere else
// and tells the floating button to step aside while it is on screen.
export function BaddieMenuTrigger({ className = "bshell-inline-trigger", size = 19 }) {
  const menu = useBaddieMenu();
  const register = menu?.registerInlineTrigger;

  // Layout effect: the floating button is gone before the first paint, so a
  // header that has its own button never flashes two hamburgers.
  useLayoutEffect(() => (register ? register() : undefined), [register]);

  if (!menu) return null;
  return (
    <button
      type="button"
      className={className}
      onClick={menu.toggleMenu}
      aria-label={menu.open ? "Close menu" : "Open menu"}
      aria-haspopup="dialog"
      aria-expanded={menu.open}
    >
      <Menu size={size} aria-hidden="true" />
    </button>
  );
}

// The persistent hamburger: mobile and desktop, over feeds and players too, so
// the menu is never more than one tap away.
export function BaddieMenuFloatingTrigger() {
  const menu = useBaddieMenu();
  if (!menu || menu.hasInlineTrigger) return null;
  return (
    <button
      type="button"
      className="bshell-fab"
      onClick={menu.toggleMenu}
      aria-label={menu.open ? "Close menu" : "Open menu"}
      aria-haspopup="dialog"
      aria-expanded={menu.open}
    >
      <Menu size={20} aria-hidden="true" />
    </button>
  );
}