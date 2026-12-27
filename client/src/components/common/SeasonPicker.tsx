import { useTrip } from '../../context/TripContext';
import { useCurrency } from '../../context/CurrencyContext';
import { calculateTripBudget } from '../../services/calculationEngine';

export function SeasonPicker() {
  const { wizardState: s, updateWizardState: set } = useTrip();
  const { format } = useCurrency();
  if (
    s.travelTotal != null ||
    s.stayTotal != null ||
    s.days === 1 ||
    s.exactRoomRate ||
    s.destination?.isCustomLocation
  )
    return null;
  const months = s.destination!.monthlyCalendar.map(({ month, short }) => ({
    month,
    short,
    total: calculateTripBudget({ ...s, selectedMonth: month }).total,
  }));
  if (months.every((m) => m.total === months[0].total)) return null;
  return (
    <>
      <h2>Compare months</h2>
      <div className="panel month-panel">
        <p className="note">
          Each price covers the whole trip. Only the room rate changes with the season.
        </p>
        <div className="month-prices">
          {months.map((m) => (
            <button
              key={m.month}
              aria-pressed={m.month === s.selectedMonth}
              onClick={() => set({ selectedMonth: m.month })}
            >
              <span>{m.short}</span>
              <strong>{format(m.total)}</strong>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
