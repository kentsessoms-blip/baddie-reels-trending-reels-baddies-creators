import React, { useEffect, useMemo, useRef, useState } from 'react';

// Searchable, keyboard-operable combobox used for country, state/province and
// city. Options come from a curated list; when the member's answer is not in
// the list the same field accepts a typed value and reports it as a manual
// entry (never presented as verified).

const MAX_RESULTS = 8;

export default function LocationCombobox({
  id,
  label,
  value,
  options,
  placeholder,
  onChange,
  allowManual = false,
  manualPlaceholder = 'Type your answer',
  disabled = false,
  hint,
}) {
  const selectedLabel = useMemo(() => {
    const match = options.find((option) => option.value === value);
    return match ? match.label : (value || '');
  }, [options, value]);

  const [query, setQuery] = useState(selectedLabel);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const blurTimer = useRef(null);

  useEffect(() => {
    if (!open) setQuery(selectedLabel);
  }, [selectedLabel, open]);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return options.slice(0, MAX_RESULTS);
    return options.filter((option) => option.label.toLowerCase().includes(needle)).slice(0, MAX_RESULTS);
  }, [options, query]);

  const typed = query.trim();
  const exactMatch = matches.some((option) => option.label.toLowerCase() === typed.toLowerCase());
  const items = useMemo(() => {
    const rows = matches.map((option) => ({ ...option, manual: false }));
    if (allowManual && typed && !exactMatch) rows.push({ value: typed, label: `Use “${typed}” (not verified)`, manual: true });
    return rows.slice(0, MAX_RESULTS + 1);
  }, [matches, allowManual, typed, exactMatch]);

  const choose = (option) => {
    if (!option) return;
    onChange(option.value, { manual: option.manual === true });
    setQuery(option.label);
    setOpen(false);
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActive((current) => Math.min(current + 1, items.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((current) => Math.max(current - 1, 0));
    } else if (event.key === 'Enter') {
      // Never let Enter inside a location field submit the surrounding profile
      // form: it either takes the highlighted option or does nothing.
      event.preventDefault();
      if (open && items[active]) choose(items[active]);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  const listId = `${id}-list`;

  return (
    <div>
      <label htmlFor={id} className="text-[11px] uppercase tracking-wider text-white/60">{label}</label>
      <div className="relative">
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          disabled={disabled}
          value={query}
          placeholder={placeholder || manualPlaceholder}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActive(0);
            if (!event.target.value.trim()) onChange('', { manual: false });
          }}
          onFocus={() => { setOpen(true); setActive(0); }}
          onBlur={() => { blurTimer.current = setTimeout(() => setOpen(false), 140); }}
          onKeyDown={onKeyDown}
          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white placeholder:text-white/35 focus:border-fuchsia-400/60 focus:outline-none disabled:opacity-50"
        />
        {open && items.length ? (
          <ul
            id={listId}
            role="listbox"
            className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-white/15 bg-[#16121c] py-1 shadow-2xl shadow-black/50"
          >
            {items.map((option, index) => (
              <li key={`${option.value}-${option.manual ? 'manual' : 'list'}`} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={option.label === selectedLabel}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => { clearTimeout(blurTimer.current); choose(option); }}
                  className={`flex min-h-[44px] w-full items-center px-3 text-left text-sm ${index === active ? 'bg-fuchsia-500/20 text-white' : 'text-white/75 hover:bg-white/5'}`}
                >
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {hint ? <p className="mt-1.5 text-[11px] leading-snug text-white/45">{hint}</p> : null}
    </div>
  );
}