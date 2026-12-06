import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";

// Accepts a handle, an @handle or a pasted profile link and returns the handle.
export function normalizeHandle(raw) {
  const value = String(raw || "").trim();
  if (!value) return "";
  const withoutProtocol = value.replace(/^https?:\/\//i, "");
  const lastSegment = withoutProtocol.split("/").filter(Boolean).pop() || "";
  return lastSegment.replace(/^@/, "").replace(/[^A-Za-z0-9_.]/g, "").slice(0, 40);
}

// Header search: opens the canonical creator profile for a handle. The profile
// page is the authority on whether that BaddieLink exists, is paused or is
// private, so the search never guesses at a result.
export default function BaddieLinkSearch() {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const onSubmit = (event) => {
    event.preventDefault();
    const handle = normalizeHandle(value);
    if (handle.length < 2) {
      setError("Enter a BaddieLink handle, like @yourname.");
      return;
    }
    setError("");
    setOpen(false);
    navigate(`/profile/${encodeURIComponent(handle.toLowerCase())}`);
  };

  return (
    <div className="blh-search">
      <button
        type="button"
        className="blh-search-toggle"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label={open ? "Close search" : "Search a BaddieLink"}
      >
        <Search size={18} aria-hidden="true" />
      </button>
      <div className={`blh-search-panel${open ? " is-open" : ""}`}>
        <form className="blh-search-form" onSubmit={onSubmit} role="search">
          <Search className="blh-search-icon" size={16} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(event) => { setValue(event.target.value); setError(""); }}
            placeholder="Search a BaddieLink by @handle"
            aria-label="Search a BaddieLink by handle"
            autoComplete="off"
            spellCheck="false"
          />
          {value && (
            <button type="button" className="blh-search-clear" onClick={() => setValue("")} aria-label="Clear search">
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </form>
        {error && <p className="blh-search-error" role="alert">{error}</p>}
      </div>
    </div>
  );
}