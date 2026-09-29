import React from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

export default function PhonePreviewEditor({ background, onBackgroundChange, links, onLinksChange }) {
  const change = (id, field, value) => onLinksChange(current => current.map(link => link.id === id ? { ...link, [field]: value } : link));
  const remove = id => onLinksChange(current => current.filter(link => link.id !== id));
  const move = (index, direction) => onLinksChange(current => {
    const next = [...current], target = index + direction;
    if (target < 0 || target >= next.length) return current;
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  });
  return <details className="bt-phone-editor">
    <summary>Customize links & background</summary>
    <div className="bt-phone-editor-body">
      <label className="bt-phone-background-control">Screen background <input type="color" value={background} onChange={event => onBackgroundChange(event.target.value)} aria-label="Phone screen background color" /></label>
      <div className="bt-phone-editor-heading">Preview links</div>
      {links.map((link, index) => <div key={link.id} className="bt-phone-edit-row">
        <div className="bt-phone-edit-fields">
          <input aria-label={`Link ${index + 1} label`} placeholder="Link label" maxLength={50} value={link.label} onChange={event => change(link.id, "label", event.target.value)} />
          <input aria-label={`Link ${index + 1} URL`} placeholder="https://example.com" type="url" value={link.url} onChange={event => change(link.id, "url", event.target.value)} />
        </div>
        <div className="bt-phone-edit-actions">
          <button type="button" aria-label={`Move ${link.label || "link"} up`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} /></button>
          <button type="button" aria-label={`Move ${link.label || "link"} down`} disabled={index === links.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} /></button>
          <button type="button" aria-label={`Remove ${link.label || "link"}`} onClick={() => remove(link.id)}><Trash2 size={16} /></button>
        </div>
      </div>)}
      <button type="button" className="bt-phone-add-link" onClick={() => onLinksChange(current => [...current, { id: crypto.randomUUID(), label: "", url: "" }])}><Plus size={16} /> Add link</button>
      <p>Preview only — changes stay on this device.</p>
    </div>
  </details>;
}