import React from 'react';
import { MEMBER_COUNTRIES, memberStates } from '@/lib/memberLocation';
import { Input } from '@/components/ui/input';
export default function MemberLocationFields({ value, onChange, filtering = false, disabled = false }) {
  const states = memberStates(value.country_code);
  const selectClass = 'h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground';
  return <fieldset className="space-y-3" disabled={disabled}>
    <legend className="text-sm font-semibold">{filtering ? 'Filter by creator location' : 'Location (optional)'}</legend>
    {!filtering && <p className="text-xs text-muted-foreground">Skip any field. Edit this later in your dashboard; public visibility stays under your control.</p>}
    <div className="grid gap-3 sm:grid-cols-3">
      <label className="space-y-1 text-xs">Country<select aria-label="Country" className={selectClass} value={value.country_code || ''} onChange={e => onChange({ ...value, country_code: e.target.value, state_code: '', city: '' })}><option value="">{filtering ? 'All countries' : 'Select country'}</option>{MEMBER_COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
      <label className="space-y-1 text-xs">State / province{states.length ? <select aria-label="State or province" className={selectClass} value={value.state_code || ''} onChange={e => onChange({ ...value, state_code: e.target.value, city: '' })}><option value="">{filtering ? 'All states / provinces' : 'Select state / province'}</option>{states.map(s => <option key={s.code} value={s.code}>{s.name} ({s.code})</option>)}</select> : <Input aria-label="State or province" disabled={!value.country_code} value={value.state_code || ''} maxLength={80} onChange={e => onChange({ ...value, state_code: e.target.value, city: '' })} placeholder={filtering ? 'Any state / province' : 'State / province'} />}</label>
      <label className="space-y-1 text-xs">Town / city<Input aria-label="Town or city" disabled={!value.country_code} value={value.city || ''} maxLength={80} onChange={e => onChange({ ...value, city: e.target.value })} placeholder={filtering ? 'Any town / city' : 'Town / city'} /></label>
    </div>
    {filtering ? <button type="button" onClick={() => onChange({ country_code: '', state_code: '', city: '' })} className="text-xs underline">Clear location filters</button> : <button type="button" onClick={() => onChange({ country_code: '', state_code: '', city: '', location_visibility: 'private' })} className="text-xs underline">Skip location</button>}
  </fieldset>;
}