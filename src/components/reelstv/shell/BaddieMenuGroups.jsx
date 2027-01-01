import React from 'react';
import { Link } from 'react-router-dom';
import { getBaddieNavigation } from '@/lib/navLinks';

const matches = (path, to) => !to.includes('?') && (path === to || (to !== '/' && path.startsWith(`${to}/`)));

export default function BaddieMenuGroups({ user, handle, pathname, onSelect }) {
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const groups = getBaddieNavigation(user, handle);
  const rows = groups.flatMap(({ items }) => items);
  const current = rows.find(({ to, label }) => path === to && (label !== 'My public profile' || handle))
    || rows.find(({ to, aliases, label }) => (label !== 'My public profile' || handle) && [to, ...aliases].some((target) => matches(path, target)));
  return (
    <nav aria-label="Baddie.id destinations">
      {groups.map(({ label, items }) => (
        <section key={label} aria-label={label}>
          <h2 className="bshell-label">{label}</h2>
          {items.map((item) => {
            const { label: name, to, icon: Icon, note } = item;
            return <Link key={name} to={to} onClick={onSelect} className={item === current ? 'bshell-row is-on' : 'bshell-row'} aria-current={item === current ? 'page' : undefined}>
              <span className="bshell-row-mark"><Icon size={16} aria-hidden="true" /></span>
              <span className="bshell-row-copy"><strong>{name}</strong>{note && <small>{note}</small>}</span>
            </Link>;
          })}
        </section>
      ))}
    </nav>
  );
}