import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
export function RunningTotal({ total }: { total: number }) {
  const [visible, show] = useState(false);
  const { format } = useCurrency();
  useEffect(() => {
    const element = document.querySelector('.receipt-head');
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => show(entry.boundingClientRect.bottom <= 0));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return visible ? (
    <button
      className="running-total"
      onClick={() => document.querySelector('.receipt')?.scrollIntoView({ block: 'start' })}
    >
      <span>Trip total</span> <strong>{format(total)}</strong> <ArrowUp size={16} />
    </button>
  ) : null;
}
