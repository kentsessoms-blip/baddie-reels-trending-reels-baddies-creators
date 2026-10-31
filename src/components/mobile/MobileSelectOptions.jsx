import React, { useState } from "react";
import { Check } from "lucide-react";

export default function MobileSelectOptions({ select, onDone }) {
  const [, redraw] = useState(0);
  const choose = (option) => {
    if (!select.isConnected) { onDone(); return; }
    if (select.multiple) option.selected = !option.selected;
    else Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(select, option.value);
    select.dispatchEvent(new Event("input", { bubbles: true }));
    select.dispatchEvent(new Event("change", { bubbles: true }));
    if (select.multiple) redraw((value) => value + 1);
    else onDone();
  };
  return <div className="mobile-select-options" role="group" aria-label="Options">
    {Array.from(select.options).map((option, index) => {
      const group = option.parentElement?.tagName === "OPTGROUP" ? option.parentElement : null;
      return <button key={index} type="button" hidden={option.hidden || group?.hidden} disabled={option.disabled || group?.disabled} aria-pressed={option.selected} className="mobile-select-option" onClick={() => choose(option)}>
        <span>{group && <small className="block text-muted-foreground">{group.label}</small>}{option.label}</span>
        {option.selected && <Check size={20} aria-hidden="true" />}
      </button>;
    })}
  </div>;
}