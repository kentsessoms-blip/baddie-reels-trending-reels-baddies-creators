import { useCallback, useContext, useLayoutEffect, useRef } from 'react';
import { UNSAFE_NavigationContext, useLocation } from 'react-router-dom';

export default function useUnsavedNavigation(dirty) {
  const { navigator } = useContext(UNSAFE_NavigationContext);
  const location = useLocation();
  const pending = useRef(dirty);
  const index = useRef(window.history.state?.idx ?? 0);
  pending.current = dirty;
  useLayoutEffect(() => { index.current = window.history.state?.idx ?? 0; }, [location]);
  const confirmLeave = useCallback(() => {
    if (!pending.current) return true;
    if (!window.confirm('You have unsaved changes. Leave and discard them? Choose Cancel to stay and save.')) return false;
    pending.current = false;
    return true;
  }, []);
  useLayoutEffect(() => {
    const push = navigator.push, replace = navigator.replace;
    navigator.push = (...args) => { if (confirmLeave()) push.apply(navigator, args); };
    navigator.replace = (...args) => { if (confirmLeave()) replace.apply(navigator, args); };
    let restoring = false;
    const pop = event => {
      if (restoring) { restoring = false; event.stopImmediatePropagation(); return; }
      const target = event.state?.idx ?? 0;
      if (!confirmLeave()) {
        event.stopImmediatePropagation();
        const delta = index.current - target;
        if (delta) { restoring = true; window.history.go(delta); }
      }
    };
    const unload = event => { if (pending.current) { event.preventDefault(); event.returnValue = ''; } };
    const click = event => {
      const anchor = event.target.closest?.('a[href]');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download') || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (anchor.href !== window.location.href && !confirmLeave()) { event.preventDefault(); event.stopPropagation(); }
    };
    window.addEventListener('popstate', pop, true);
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', click, true);
    return () => {
      navigator.push = push; navigator.replace = replace;
      window.removeEventListener('popstate', pop, true);
      window.removeEventListener('beforeunload', unload);
      document.removeEventListener('click', click, true);
    };
  }, [navigator, confirmLeave]);
  return confirmLeave;
}