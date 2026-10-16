import { useEffect, useState } from "react";

// Returns a value that only updates after `delay` ms of no changes, so a
// rapidly-typed search string doesn't fire a server query per keystroke.
export default function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}