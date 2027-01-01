import React, { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";

// One menu for the whole Baddie platform. The provider is mounted once inside
// the router, so every route opens the same drawer with the same links.
const BaddieMenuContext = createContext(null);

export function BaddieMenuProvider({ children }) {
  const { key } = useLocation();
  const [openAt, setOpenAt] = useState(null);
  const [visibleCount, setVisibleCount] = useState(0);
  const returnFocus = useRef(null);
  const open = openAt === key;
  const openMenu = useCallback((event) => {
    returnFocus.current = event.currentTarget;
    setOpenAt(key);
  }, [key]);
  const closeMenu = useCallback(() => setOpenAt(null), []);
  useLayoutEffect(() => { closeMenu(); }, [key, closeMenu]);

  const registerInlineTrigger = useCallback((node) => {
    let wasVisible = false;
    const update = () => {
      const visible = !!(node.offsetWidth && node.offsetHeight) && window.getComputedStyle(node).visibility === 'visible';
      if (visible === wasVisible) return;
      wasVisible = visible;
      setVisibleCount((count) => count + (visible ? 1 : -1));
    };
    const observer = new ResizeObserver(update);
    observer.observe(node);
    window.addEventListener('resize', update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
      if (wasVisible) setVisibleCount((count) => count - 1);
    };
  }, []);

  const value = useMemo(() => ({ open, openMenu, closeMenu, returnFocus, registerInlineTrigger, hasInlineTrigger: visibleCount > 0 }),
    [open, openMenu, closeMenu, registerInlineTrigger, visibleCount]);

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
  const button = useRef(null);
  useLayoutEffect(() => register?.(button.current), [register]);

  if (!menu) return null;
  return (
    <button
      ref={button}
      type="button"
      className={className}
      onClick={menu.openMenu}
      aria-label="Open Baddie.id navigation"
      data-baddie-menu-trigger=""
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
      onClick={menu.openMenu}
      aria-label="Open Baddie.id navigation"
      data-baddie-menu-trigger=""
      aria-haspopup="dialog"
      aria-expanded={menu.open}
    >
      <Menu size={20} aria-hidden="true" />
    </button>
  );
}