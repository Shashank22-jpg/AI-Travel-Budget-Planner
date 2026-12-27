import { Bookmark, ChevronDown, Globe2, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useCurrency } from '../../context/CurrencyContext';
import type { CurrencyCode } from '../../types';

export function Brand() {
  return (
    <a href="#/home" className="brand">
      <img src="/favicon.svg" width={43} height={43} alt="" />
      Travel Budget Planner
    </a>
  );
}

export function Navbar({ page }: { page: string }) {
  const [open, toggle] = useState(false);
  const { availableCurrencies, currency, setCurrency } = useCurrency();
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === 'Escape') toggle(false);
      }}
    >
      <div
        className="wrap bar"
        onClick={(e) => {
          if ((e.target as Element).closest('a')) toggle(false);
        }}
      >
        <Brand />
        <nav aria-label="Main" className={open ? 'open' : ''}>
          {[
            ['home', 'Trip planner'],
            ['destinations', 'Destinations'],
            ['trains', 'Train fares'],
          ].map(([p, n]) => (
            <a
              href={'#/' + p}
              key={p}
              aria-current={
                page === p || (p === 'home' && (page === 'budget' || !page)) ? 'page' : undefined
              }
            >
              {n}
            </a>
          ))}
        </nav>
        <div className="actions">
          <label className="currency">
            <Globe2 size={18} />
            {currency}
            <ChevronDown size={14} />
            <select
              aria-label="Display currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            >
              {availableCurrencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} · {c.name}
                </option>
              ))}
            </select>
          </label>
          <a className="dark-btn" aria-label="My trips" href="#/trips">
            <Bookmark size={17} fill={page === 'trips' ? 'currentColor' : 'none'} />
            <span>My trips</span>
          </a>
          <button className="menu" aria-label="Menu" aria-expanded={open} onClick={() => toggle(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && <button aria-label="Close menu" className="backdrop" onClick={() => toggle(false)} />}
    </header>
  );
}
